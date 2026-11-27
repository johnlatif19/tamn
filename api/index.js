"use strict";

const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");
const bcrypt = require("bcryptjs");
const admin = require("firebase-admin");

const app = express();

const PUBLIC_DIR = path.join(__dirname, "..", "public");
const SESSION_COOKIE = "tamn_admin";
const SESSION_TTL_MS = 1000 * 60 * 60 * 4;

const INVITE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const CODE_LENGTH = 6;

let firebaseReady = false;
function initFirebase() {
  if (firebaseReady) return admin;
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKeyRaw = process.env.FIREBASE_PRIVATE_KEY;

  if (projectId && clientEmail && privateKeyRaw) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: projectId,
        clientEmail: clientEmail,
        privateKey: privateKeyRaw.replace(/\\n/g, "\n")
      })
    });
    firebaseReady = true;
    return admin;
  }

  try {
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
      projectId: projectId || undefined
    });
    firebaseReady = true;
  } catch (e) {
    firebaseReady = false;
  }
  return admin;
}

const db = () => initFirebase().firestore();

app.set("trust proxy", 1);
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "geolocation=(), microphone=(), camera=()");
  res.setHeader(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "script-src 'self' https://www.gstatic.com https://apis.google.com https://www.google.com",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https://res.cloudinary.com https://www.gstatic.com",
      "connect-src 'self' https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://firestore.googleapis.com https://www.googleapis.com https://*.googleapis.com wss://*.firebaseio.com",
      "frame-src 'self' https://accounts.google.com https://appleid.apple.com https://*.firebaseapp.com",
      "font-src 'self' data:",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'"
    ].join("; ")
  );
  next();
});

const generalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false
});
app.use("/api/", generalLimiter);

const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many login attempts. Try again later." }
});

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false
});

function signSession(payload, secret) {
  const crypto = require("crypto");
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(body).digest("base64url");
  return body + "." + sig;
}

function verifySession(token, secret) {
  if (!token || typeof token !== "string" || token.indexOf(".") === -1) return null;
  const crypto = require("crypto");
  const [body, sig] = token.split(".");
  const expected = crypto.createHmac("sha256", secret).update(body).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  let payload;
  try {
    payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
  } catch (e) {
    return null;
  }
  if (!payload || !payload.exp || Date.now() > payload.exp) return null;
  return payload;
}

function setSessionCookie(res, username) {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET not configured");
  const payload = { role: "admin", username: username, exp: Date.now() + SESSION_TTL_MS };
  const token = signSession(payload, secret);
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_TTL_MS,
    path: "/"
  });
}

function clearSessionCookie(res) {
  res.clearCookie(SESSION_COOKIE, { path: "/" });
}

function requireAdmin(req, res, next) {
  const secret = process.env.SESSION_SECRET;
  if (!secret) return res.status(500).json({ error: "Server not configured" });
  const token = req.cookies[SESSION_COOKIE];
  const payload = verifySession(token, secret);
  if (!payload || payload.role !== "admin") {
    return res.status(401).json({ error: "Unauthorized" });
  }
  req.admin = payload;
  next();
}

async function requireUser(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const m = /^Bearer (.+)$/.exec(header);
    if (!m) return res.status(401).json({ error: "Missing token" });
    const decoded = await initFirebase().auth().verifyIdToken(m[1]);
    req.user = { uid: decoded.uid, email: decoded.email || "", name: decoded.name || "" };
    next();
  } catch (e) {
    return res.status(401).json({ error: "Invalid token" });
  }
}

function sanitizeString(value, max) {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  return max ? trimmed.slice(0, max) : trimmed;
}

function toInt(value, min, max) {
  const n = parseInt(value, 10);
  if (isNaN(n)) return null;
  if (n < min || n > max) return null;
  return n;
}

function generateCode() {
  const crypto = require("crypto");
  let out = "";
  const bytes = crypto.randomBytes(CODE_LENGTH);
  for (let i = 0; i < CODE_LENGTH; i++) {
    out += INVITE_ALPHABET[bytes[i] % INVITE_ALPHABET.length];
  }
  return out;
}

async function ensureUniqueCode(firestore) {
  for (let i = 0; i < 10; i++) {
    const code = generateCode();
    const snap = await firestore.collection("groups").where("inviteCode", "==", code).limit(1).get();
    if (snap.empty) return code;
  }
  throw new Error("Could not generate a unique code");
}

async function getGroupByCode(firestore, code) {
  const snap = await firestore.collection("groups").where("inviteCode", "==", code).limit(1).get();
  if (snap.empty) return null;
  const doc = snap.docs[0];
  return { id: doc.id, data: doc.data() };
}

async function getMembership(firestore, groupId, uid) {
  const doc = await firestore.collection("groups").doc(groupId).collection("members").doc(uid).get();
  if (!doc.exists) return null;
  return doc.data();
}

async function buildGroupPayload(firestore, groupId, uid) {
  const groupRef = firestore.collection("groups").doc(groupId);
  const [groupDoc, membersSnap] = await Promise.all([
    groupRef.get(),
    groupRef.collection("members").get()
  ]);
  if (!groupDoc.exists) return null;
  const g = groupDoc.data();
  const members = [];
  membersSnap.forEach((m) => members.push(Object.assign({ uid: m.id }, m.data())));
  const my = members.find((m) => m.uid === uid);
  if (!my) return null;
  const safeCount = members.filter((m) => m.status === "safe").length;
  return {
    group: {
      id: groupId,
      name: g.name,
      inviteCode: g.inviteCode,
      expectedMembers: g.expectedMembers || null,
      ownerUid: g.ownerUid,
      isOwner: g.ownerUid === uid,
      memberCount: members.length,
      safeCount: safeCount,
      myStatus: my.status || "pending",
      mySafeAt: my.safeAt || null,
      createdAt: g.createdAt || null
    },
    profile: my.profile || null,
    members: members.map((m) => ({
      uid: m.uid,
      name: m.name,
      status: m.status || "pending",
      safeAt: m.safeAt || null,
      profile: m.profile || null
    }))
  };
}

app.get("/api/config", apiLimiter, (req, res) => {
  res.json({
    apiKey: process.env.FIREBASE_API_KEY || "",
    authDomain: process.env.FIREBASE_AUTH_DOMAIN || "",
    projectId: process.env.FIREBASE_PROJECT_ID || "",
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET || "",
    messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || "",
    appId: process.env.FIREBASE_APP_ID || ""
  });
});

app.post("/api/users/me", apiLimiter, requireUser, async (req, res) => {
  try {
    const fullName = sanitizeString(req.body && req.body.fullName, 80);
    const email = sanitizeString(req.body && req.body.email, 200) || req.user.email;
    const ref = db().collection("users").doc(req.user.uid);
    const snap = await ref.get();
    if (!snap.exists) {
      await ref.set({
        uid: req.user.uid,
        fullName: fullName,
        email: email,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });
    } else {
      const updates = { email: email };
      if (fullName) updates.fullName = fullName;
      await ref.update(updates);
    }
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: "Failed to save user" });
  }
});

app.get("/api/groups/mine", apiLimiter, requireUser, async (req, res) => {
  try {
    const firestore = db();
    const snap = await firestore.collectionGroup("members").where("uid", "==", req.user.uid).get();
    const groupIds = [];
    snap.forEach((doc) => {
      const parent = doc.ref.parent.parent;
      if (parent) groupIds.push(parent.id);
    });
    if (groupIds.length === 0) return res.json({ groups: [] });

    const results = [];
    for (const gid of groupIds) {
      const payload = await buildGroupPayload(firestore, gid, req.user.uid);
      if (payload) {
        results.push({
          id: payload.group.id,
          name: payload.group.name,
          memberCount: payload.group.memberCount,
          safeCount: payload.group.safeCount,
          expectedMembers: payload.group.expectedMembers,
          myStatus: payload.group.myStatus,
          mySafeAt: payload.group.mySafeAt,
          isOwner: payload.group.isOwner
        });
      }
    }
    res.json({ groups: results });
  } catch (e) {
    res.status(500).json({ error: "Failed to load groups" });
  }
});

app.post("/api/groups", apiLimiter, requireUser, async (req, res) => {
  try {
    const name = sanitizeString(req.body && req.body.name, 60);
    const expected = toInt(req.body && req.body.expectedMembers, 1, 500);
    if (name.length < 2) return res.status(400).json({ error: "Group name too short" });
    if (expected === null) return res.status(400).json({ error: "Invalid expected members" });

    const firestore = db();
    const inviteCode = await ensureUniqueCode(firestore);
    const groupRef = firestore.collection("groups").doc();
    const userSnap = await firestore.collection("users").doc(req.user.uid).get();
    const ownerName = userSnap.exists ? (userSnap.data().fullName || req.user.name || "Owner") : (req.user.name || "Owner");

    await groupRef.set({
      name: name,
      inviteCode: inviteCode,
      expectedMembers: expected,
      ownerUid: req.user.uid,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });

    await groupRef.collection("members").doc(req.user.uid).set({
      uid: req.user.uid,
      name: ownerName,
      status: "pending",
      safeAt: null,
      joinedAt: admin.firestore.FieldValue.serverTimestamp(),
      profile: null
    });

    res.json({
      group: {
        id: groupRef.id,
        name: name,
        inviteCode: inviteCode,
        expectedMembers: expected
      }
    });
  } catch (e) {
    res.status(500).json({ error: "Failed to create group" });
  }
});

app.post("/api/groups/join", apiLimiter, requireUser, async (req, res) => {
  try {
    const code = sanitizeString(req.body && req.body.code, 6).toUpperCase();
    const name = sanitizeString(req.body && req.body.name, 60);
    if (!/^[A-Z0-9]{6}$/.test(code)) return res.status(400).json({ error: "Invalid code" });
    if (!name) return res.status(400).json({ error: "Name is required" });

    const firestore = db();
    const found = await getGroupByCode(firestore, code);
    if (!found) return res.status(404).json({ error: "Group not found" });

    const memberRef = firestore.collection("groups").doc(found.id).collection("members").doc(req.user.uid);
    const existing = await memberRef.get();
    if (existing.exists) {
      return res.status(409).json({ error: "You are already a member of this group", groupId: found.id });
    }

    await memberRef.set({
      uid: req.user.uid,
      name: name,
      status: "pending",
      safeAt: null,
      joinedAt: admin.firestore.FieldValue.serverTimestamp(),
      profile: null
    });

    res.json({ groupId: found.id });
  } catch (e) {
    res.status(500).json({ error: "Failed to join group" });
  }
});

app.get("/api/groups/:id", apiLimiter, requireUser, async (req, res) => {
  try {
    const groupId = req.params.id;
    const firestore = db();
    const member = await getMembership(firestore, groupId, req.user.uid);
    if (!member) return res.status(403).json({ error: "Not a member of this group" });
    const payload = await buildGroupPayload(firestore, groupId, req.user.uid);
    if (!payload) return res.status(404).json({ error: "Group not found" });
    res.json(payload);
  } catch (e) {
    res.status(500).json({ error: "Failed to load group" });
  }
});

app.patch("/api/groups/:id", apiLimiter, requireUser, async (req, res) => {
  try {
    const groupId = req.params.id;
    const firestore = db();
    const groupRef = firestore.collection("groups").doc(groupId);
    const groupDoc = await groupRef.get();
    if (!groupDoc.exists) return res.status(404).json({ error: "Group not found" });
    if (groupDoc.data().ownerUid !== req.user.uid) return res.status(403).json({ error: "Owner only" });

    const updates = {};
    if (req.body && req.body.name !== undefined) {
      const name = sanitizeString(req.body.name, 60);
      if (name.length < 2) return res.status(400).json({ error: "Invalid name" });
      updates.name = name;
    }
    if (req.body && req.body.expectedMembers !== undefined) {
      const expected = toInt(req.body.expectedMembers, 1, 500);
      if (expected === null) return res.status(400).json({ error: "Invalid expected members" });
      updates.expectedMembers = expected;
    }
    if (Object.keys(updates).length === 0) return res.status(400).json({ error: "No updates" });
    await groupRef.update(updates);
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: "Failed to update group" });
  }
});

app.post("/api/groups/:id/regenerate-code", apiLimiter, requireUser, async (req, res) => {
  try {
    const groupId = req.params.id;
    const firestore = db();
    const groupRef = firestore.collection("groups").doc(groupId);
    const groupDoc = await groupRef.get();
    if (!groupDoc.exists) return res.status(404).json({ error: "Group not found" });
    if (groupDoc.data().ownerUid !== req.user.uid) return res.status(403).json({ error: "Owner only" });

    const newCode = await ensureUniqueCode(firestore);
    await groupRef.update({ inviteCode: newCode });
    res.json({ inviteCode: newCode });
  } catch (e) {
    res.status(500).json({ error: "Failed to regenerate code" });
  }
});

app.post("/api/groups/:id/safe", apiLimiter, requireUser, async (req, res) => {
  try {
    const groupId = req.params.id;
    const firestore = db();
    const member = await getMembership(firestore, groupId, req.user.uid);
    if (!member) return res.status(403).json({ error: "Not a member" });
    await firestore
      .collection("groups")
      .doc(groupId)
      .collection("members")
      .doc(req.user.uid)
      .update({
        status: "safe",
        safeAt: admin.firestore.FieldValue.serverTimestamp()
      });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: "Failed to update status" });
  }
});

app.post("/api/groups/:id/profile", apiLimiter, requireUser, async (req, res) => {
  try {
    const groupId = req.params.id;
    const firestore = db();
    const member = await getMembership(firestore, groupId, req.user.uid);
    if (!member) return res.status(403).json({ error: "Not a member" });

    const body = req.body || {};
    const fullName = sanitizeString(body.fullName, 80);
    if (!fullName) return res.status(400).json({ error: "Full name required" });

    const age = body.age === null || body.age === "" || body.age === undefined ? null : toInt(body.age, 0, 120);
    const phone = sanitizeString(body.phone, 30);
    const bloodType = sanitizeString(body.bloodType, 3);
    const allowedBlood = ["", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
    if (allowedBlood.indexOf(bloodType) === -1) return res.status(400).json({ error: "Invalid blood type" });

    const hasCondition = !!body.hasCondition;
    const conditionDetails = hasCondition ? sanitizeString(body.conditionDetails, 500) : "";
    const medication = hasCondition ? sanitizeString(body.medication, 500) : "";

    const profile = {
      fullName: fullName,
      age: age,
      phone: phone,
      bloodType: bloodType,
      hasCondition: hasCondition,
      conditionDetails: conditionDetails,
      medication: medication,
      updatedAt: new Date().toISOString()
    };

    await firestore
      .collection("groups")
      .doc(groupId)
      .collection("members")
      .doc(req.user.uid)
      .update({ profile: profile, name: fullName });

    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: "Failed to save profile" });
  }
});

app.post("/api/groups/:id/leave", apiLimiter, requireUser, async (req, res) => {
  try {
    const groupId = req.params.id;
    const firestore = db();
    const groupRef = firestore.collection("groups").doc(groupId);
    const groupDoc = await groupRef.get();
    if (!groupDoc.exists) return res.status(404).json({ error: "Group not found" });

    const member = await getMembership(firestore, groupId, req.user.uid);
    if (!member) return res.status(403).json({ error: "Not a member" });

    if (groupDoc.data().ownerUid === req.user.uid) {
      return res.status(400).json({ error: "Owners must transfer or delete the group first" });
    }

    await firestore.collection("groups").doc(groupId).collection("members").doc(req.user.uid).delete();
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: "Failed to leave group" });
  }
});

app.get("/api/admin/session", (req, res) => {
  const secret = process.env.SESSION_SECRET;
  if (!secret) return res.json({ authenticated: false });
  const token = req.cookies[SESSION_COOKIE];
  const payload = verifySession(token, secret);
  res.json({ authenticated: !!(payload && payload.role === "admin") });
});

app.post("/api/admin/login", adminLoginLimiter, async (req, res) => {
  try {
    const username = sanitizeString(req.body && req.body.username, 80);
    const password = typeof (req.body && req.body.password) === "string" ? req.body.password : "";
    const expectedUser = process.env.ADMIN_USERNAME || "";
    const expectedHash = process.env.ADMIN_PASSWORD_HASH || "";
    if (!expectedUser || !expectedHash) return res.status(500).json({ error: "Admin not configured" });
    if (!username || !password) return res.status(400).json({ error: "Missing credentials" });
    if (username !== expectedUser) return res.status(401).json({ error: "Invalid credentials" });
    const ok = await bcrypt.compare(password, expectedHash);
    if (!ok) return res.status(401).json({ error: "Invalid credentials" });
    setSessionCookie(res, username);
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: "Login failed" });
  }
});

app.post("/api/admin/logout", (req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

app.get("/api/admin/overview", requireAdmin, async (req, res) => {
  try {
    const firestore = db();
    const [usersSnap, groupsSnap, membersSnap] = await Promise.all([
      firestore.collection("users").get(),
      firestore.collection("groups").get(),
      firestore.collectionGroup("members").get()
    ]);

    const users = [];
    usersSnap.forEach((d) => {
      const u = d.data();
      users.push({
        uid: d.id,
        fullName: u.fullName || "",
        email: u.email || "",
        provider: u.provider || "password",
        createdAt: u.createdAt ? u.createdAt.toMillis() : null
      });
    });

    const groups = [];
    let memberships = 0;
    let safeMembers = 0;
    const membersByGroup = {};
    membersSnap.forEach((d) => {
      const parent = d.ref.parent.parent;
      if (!parent) return;
      const gid = parent.id;
      if (!membersByGroup[gid]) membersByGroup[gid] = { total: 0, safe: 0 };
      membersByGroup[gid].total += 1;
      if (d.data().status === "safe") membersByGroup[gid].safe += 1;
    });
    memberships = membersSnap.size;
    Object.values(membersByGroup).forEach((v) => { safeMembers += v.safe; });

    groupsSnap.forEach((d) => {
      const g = d.data();
      const counts = membersByGroup[d.id] || { total: 0, safe: 0 };
      groups.push({
        id: d.id,
        name: g.name || "",
        ownerUid: g.ownerUid || "",
        ownerName: g.ownerUid ? (users.find((u) => u.uid === g.ownerUid) || {}).fullName || "" : "",
        memberCount: counts.total,
        safeCount: counts.safe,
        createdAt: g.createdAt ? g.createdAt.toMillis() : null
      });
    });

    res.json({
      stats: {
        users: users.length,
        groups: groups.length,
        memberships: memberships,
        safeMembers: safeMembers
      },
      groups: groups,
      users: users
    });
  } catch (e) {
    res.status(500).json({ error: "Failed to load overview" });
  }
});

app.delete("/api/admin/groups/:id", requireAdmin, async (req, res) => {
  try {
    const firestore = db();
    const groupRef = firestore.collection("groups").doc(req.params.id);
    const membersSnap = await groupRef.collection("members").get();
    const batch = firestore.batch();
    membersSnap.forEach((m) => batch.delete(m.ref));
    batch.delete(groupRef);
    await batch.commit();
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: "Failed to delete group" });
  }
});

app.delete("/api/admin/users/:uid", requireAdmin, async (req, res) => {
  try {
    const uid = req.params.uid;
    const firestore = db();
    const membersSnap = await firestore.collectionGroup("members").where("uid", "==", uid).get();
    const batch = firestore.batch();
    membersSnap.forEach((m) => batch.delete(m.ref));
    batch.delete(firestore.collection("users").doc(uid));
    await batch.commit();
    try {
      await initFirebase().auth().deleteUser(uid);
    } catch (e) {}
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: "Failed to delete user" });
  }
});

const PAGES = {
  "/": "index.html",
  "/login": "login.html",
  "/signup": "signup.html",
  "/create": "create.html",
  "/join": "join.html",
  "/groups": "groups.html",
  "/group": "group.html",
  "/login-admin": "login-admin.html",
  "/dashboard-admin": "dashboard-admin.html"
};

app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api/")) return next();
  const target = PAGES[req.path];
  if (target) {
    return res.sendFile(path.join(PUBLIC_DIR, target));
  }
  res.sendFile(path.join(PUBLIC_DIR, req.path), (err) => {
    if (err) res.status(404).sendFile(path.join(PUBLIC_DIR, "index.html"));
  });
});

app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  res.status(500).json({ error: "Server error" });
});

module.exports = app;