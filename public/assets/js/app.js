(function () {
  "use strict";

  const THEME_KEY = "tamn_theme";

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const icon = document.querySelector(".theme-icon");
    if (icon) icon.textContent = theme === "dark" ? "☀" : "◐";
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {}
  }

  function initTheme() {
    let stored = null;
    try {
      stored = localStorage.getItem(THEME_KEY);
    } catch (e) {}
    const preferred = stored || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    applyTheme(preferred);
    const toggle = document.getElementById("themeToggle");
    if (toggle) {
      toggle.addEventListener("click", function () {
        const current = document.documentElement.getAttribute("data-theme") || "light";
        applyTheme(current === "dark" ? "light" : "dark");
      });
    }
  }

  function initMenu() {
    const toggle = document.getElementById("menuToggle");
    const nav = document.getElementById("mainNav");
    if (!toggle || !nav) return;
    toggle.addEventListener("click", function () {
      nav.classList.toggle("open");
    });
  }

  function initYear() {
    const y = document.getElementById("year");
    if (y) y.textContent = String(new Date().getFullYear());
  }

  function initPasswordToggles() {
    document.querySelectorAll(".pw-toggle").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const target = document.getElementById(btn.getAttribute("data-target"));
        if (!target) return;
        const isPassword = target.getAttribute("type") === "password";
        target.setAttribute("type", isPassword ? "text" : "password");
        btn.textContent = isPassword ? "Hide" : "Show";
        btn.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
      });
    });
  }

  let toastTimer = null;
  function showToast(message, type) {
    const el = document.getElementById("toast");
    if (!el) {
      if (type === "error") window.alert(message);
      return;
    }
    el.hidden = false;
    el.textContent = message;
    el.classList.toggle("error", type === "error");
    el.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("show");
      setTimeout(function () {
        el.hidden = true;
      }, 180);
    }, 3200);
  }

  function setAlert(id, message) {
    const el = document.getElementById(id);
    if (!el) return;
    if (!message) {
      el.hidden = true;
      el.textContent = "";
      return;
    }
    el.hidden = false;
    el.textContent = message;
  }

  function friendlyError(err) {
    if (!err) return "Something went wrong. Please try again.";
    const code = err.code || "";
    const map = {
      "auth/invalid-email": "That email address looks invalid.",
      "auth/user-not-found": "No account found with that email.",
      "auth/wrong-password": "Incorrect password.",
      "auth/invalid-credential": "Incorrect email or password.",
      "auth/email-already-in-use": "An account with this email already exists.",
      "auth/weak-password": "Password is too weak. Use at least 8 characters.",
      "auth/too-many-requests": "Too many attempts. Please try again later.",
      "auth/popup-closed-by-user": "Sign-in was cancelled.",
      "auth/popup-blocked": "Your browser blocked the sign-in popup.",
      "auth/account-exists-with-different-credential": "This email is already linked to another sign-in method.",
      "auth/network-request-failed": "Network error. Check your connection and try again.",
      "permission-denied": "You do not have permission to do that.",
      "unauthenticated": "Please log in again."
    };
    if (map[code]) return map[code];
    if (err.message) return err.message;
    return "Something went wrong. Please try again.";
  }

  async function apiFetch(path, options) {
    const opts = options || {};
    const headers = Object.assign({ "Content-Type": "application/json" }, opts.headers || {});
    const res = await fetch(path, {
      method: opts.method || "GET",
      headers: headers,
      credentials: "same-origin",
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    let data = null;
    try {
      data = await res.json();
    } catch (e) {}
    if (!res.ok) {
      const msg = (data && data.error) || "Request failed (" + res.status + ")";
      const err = new Error(msg);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        resolve();
      } catch (e) {
        reject(e);
      } finally {
        document.body.removeChild(ta);
      }
    });
  }

  function escapeHTML(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function applyVisibility(isAuthed) {
    document.querySelectorAll("[data-auth-only]").forEach(function (el) {
      el.hidden = !isAuthed;
      el.style.display = isAuthed ? "" : "none";
    });
    document.querySelectorAll("[data-guest-only]").forEach(function (el) {
      el.hidden = isAuthed;
      el.style.display = isAuthed ? "none" : "";
    });
  }

  async function loadFirebaseConfig() {
    try {
      const res = await fetch("/api/config", { credentials: "same-origin" });
      if (!res.ok) throw new Error("config failed");
      return await res.json();
    } catch (e) {
      return null;
    }
  }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      const s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.onload = resolve;
      s.onerror = function () {
        reject(new Error("Failed to load " + src));
      };
      document.head.appendChild(s);
    });
  }

  async function initFirebase() {
    const config = await loadFirebaseConfig();
    if (!config || !config.apiKey || !config.projectId) {
      window.TAMN_FIREBASE_READY = null;
      return null;
    }
    if (!window.firebase) {
      await loadScript("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
      await loadScript("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js");
      await loadScript("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js");
    }
    if (!firebase.apps.length) {
      firebase.initializeApp({
        apiKey: config.apiKey,
        authDomain: config.authDomain,
        projectId: config.projectId,
        storageBucket: config.storageBucket,
        messagingSenderId: config.messagingSenderId,
        appId: config.appId
      });
    }
    window.TAMN_FIREBASE_READY = {
      auth: firebase.auth(),
      db: firebase.firestore()
    };
    return window.TAMN_FIREBASE_READY;
  }

  function whenFirebaseReady() {
    return new Promise(function (resolve, reject) {
      if (window.TAMN_FIREBASE_READY !== undefined) {
        resolve(window.TAMN_FIREBASE_READY);
        return;
      }
      let tries = 0;
      const t = setInterval(function () {
        tries += 1;
        if (window.TAMN_FIREBASE_READY !== undefined) {
          clearInterval(t);
          resolve(window.TAMN_FIREBASE_READY);
        } else if (tries > 100) {
          clearInterval(t);
          reject(new Error("Firebase not ready"));
        }
      }, 50);
    });
  }

  function whenAuthReady(auth) {
    return new Promise(function (resolve) {
      const unsub = auth.onAuthStateChanged(function (user) {
        unsub();
        resolve(user);
      });
    });
  }

  function redirectTo(path) {
    window.location.replace(path);
  }

  function getQuery(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  window.TAMN = {
    applyTheme: applyTheme,
    showToast: showToast,
    setAlert: setAlert,
    friendlyError: friendlyError,
    apiFetch: apiFetch,
    copyToClipboard: copyToClipboard,
    escapeHTML: escapeHTML,
    applyVisibility: applyVisibility,
    initFirebase: initFirebase,
    whenFirebaseReady: whenFirebaseReady,
    whenAuthReady: whenAuthReady,
    redirectTo: redirectTo,
    getQuery: getQuery
  };

  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    initMenu();
    initYear();
    initPasswordToggles();
    applyVisibility(false);
    initFirebase();
  });
})();
