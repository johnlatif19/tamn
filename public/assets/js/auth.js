(function () {
  "use strict";

  const T = window.TAMN;

  async function ensureConfig() {
    const ready = await T.whenFirebaseReady();
    if (!ready) throw new Error("Firebase is not configured. Check environment variables.");
    return ready;
  }

  async function saveUserDoc(user, fullName) {
    try {
      await T.apiFetch("/api/users/me", {
        method: "POST",
        body: {
          fullName: fullName || user.displayName || "",
          email: user.email || ""
        }
      });
    } catch (e) {}
  }

  async function guardAuthPage() {
    const ready = await ensureConfig().catch(function () { return null; });
    if (!ready) {
      T.applyVisibility(false);
      return;
    }
    const user = await T.whenAuthReady(ready.auth);
    T.applyVisibility(!!user);
    if (user && (document.body.dataset.page === "login" || document.body.dataset.page === "signup")) {
      T.redirectTo("/groups");
    }
  }

  async function guardProtectedPage() {
    const ready = await ensureConfig().catch(function () { return null; });
    if (!ready) {
      T.redirectTo("/login");
      return null;
    }
    const user = await T.whenAuthReady(ready.auth);
    if (!user) {
      const next = encodeURIComponent(window.location.pathname + window.location.search);
      T.redirectTo("/login?next=" + next);
      return null;
    }
    T.applyVisibility(true);
    window.TAMN_USER = user;
    return user;
  }

  function initLogout() {
    const btn = document.getElementById("logoutBtn");
    if (!btn) return;
    btn.addEventListener("click", async function (e) {
      e.preventDefault();
      try {
        const ready = await T.whenFirebaseReady();
        if (ready) await ready.auth.signOut();
      } catch (e2) {}
      T.redirectTo("/");
    });
  }

  function initLogin() {
    const form = document.getElementById("loginForm");
    if (!form) return;

    const emailEl = document.getElementById("loginEmail");
    const passEl = document.getElementById("loginPassword");
    const rememberEl = document.getElementById("rememberMe");
    const submit = document.getElementById("loginSubmit");
    const errId = "loginError";

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      T.setAlert(errId, "");
      const email = emailEl.value.trim();
      const password = passEl.value;
      if (!email || !password) {
        T.setAlert(errId, "Please enter your email and password.");
        return;
      }
      submit.disabled = true;
      submit.textContent = "Signing in…";
      try {
        const ready = await ensureConfig();
        if (rememberEl && !rememberEl.checked) {
          await ready.auth.setPersistence(firebase.auth.Auth.Persistence.SESSION);
        } else {
          await ready.auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
        }
        const cred = await ready.auth.signInWithEmailAndPassword(email, password);
        await saveUserDoc(cred.user);
        const next = T.getQuery("next");
        T.redirectTo(next ? decodeURIComponent(next) : "/groups");
      } catch (err) {
        T.setAlert(errId, T.friendlyError(err));
        submit.disabled = false;
        submit.textContent = "Log in";
      }
    });

    const forgot = document.getElementById("forgotLink");
    if (forgot) {
      forgot.addEventListener("click", async function (e) {
        e.preventDefault();
        const email = (emailEl.value || "").trim();
        if (!email) {
          T.setAlert(errId, "Enter your email above, then click “Forgot password”.");
          return;
        }
        try {
          const ready = await ensureConfig();
          await ready.auth.sendPasswordResetEmail(email);
          T.setAlert(errId, "");
          T.showToast("Password reset email sent.");
        } catch (err) {
          T.setAlert(errId, T.friendlyError(err));
        }
      });
    }

    const google = document.getElementById("googleLogin");
    if (google) {
      google.addEventListener("click", function () {
        return socialSignIn("google", errId);
      });
    }
    const apple = document.getElementById("appleLogin");
    if (apple) {
      apple.addEventListener("click", function () {
        return socialSignIn("apple", errId);
      });
    }
  }

  async function socialSignIn(providerName, errId) {
    T.setAlert(errId, "");
    try {
      const ready = await ensureConfig();
      let provider;
      if (providerName === "google") {
        provider = new firebase.auth.GoogleAuthProvider();
      } else if (providerName === "apple") {
        provider = new firebase.auth.OAuthProvider("apple.com");
      } else {
        throw new Error("Unsupported provider");
      }
      const cred = await ready.auth.signInWithPopup(provider);
      await saveUserDoc(cred.user);
      const next = T.getQuery("next");
      T.redirectTo(next ? decodeURIComponent(next) : "/groups");
    } catch (err) {
      T.setAlert(errId, T.friendlyError(err));
    }
  }

  function initSignup() {
    const form = document.getElementById("signupForm");
    if (!form) return;

    const nameEl = document.getElementById("signupName");
    const emailEl = document.getElementById("signupEmail");
    const passEl = document.getElementById("signupPassword");
    const confirmEl = document.getElementById("signupConfirm");
    const submit = document.getElementById("signupSubmit");
    const errId = "signupError";

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      T.setAlert(errId, "");
      const fullName = nameEl.value.trim();
      const email = emailEl.value.trim();
      const password = passEl.value;
      const confirm = confirmEl.value;

      if (!fullName) {
        T.setAlert(errId, "Please enter your full name.");
        return;
      }
      if (!email) {
        T.setAlert(errId, "Please enter your email address.");
        return;
      }
      if (password.length < 8) {
        T.setAlert(errId, "Password must be at least 8 characters.");
        return;
      }
      if (password !== confirm) {
        T.setAlert(errId, "Passwords do not match.");
        return;
      }

      submit.disabled = true;
      submit.textContent = "Creating account…";
      try {
        const ready = await ensureConfig();
        const cred = await ready.auth.createUserWithEmailAndPassword(email, password);
        try {
          await cred.user.updateProfile({ displayName: fullName });
        } catch (e2) {}
        await saveUserDoc(cred.user, fullName);
        T.redirectTo("/groups");
      } catch (err) {
        T.setAlert(errId, T.friendlyError(err));
        submit.disabled = false;
        submit.textContent = "Create account";
      }
    });

    const google = document.getElementById("googleSignup");
    if (google) {
      google.addEventListener("click", function () {
        return socialSignIn("google", errId);
      });
    }
    const apple = document.getElementById("appleSignup");
    if (apple) {
      apple.addEventListener("click", function () {
        return socialSignIn("apple", errId);
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    const page = document.body.dataset.page;
    initLogout();
    if (page === "login") {
      initLogin();
      guardAuthPage();
    } else if (page === "signup") {
      initSignup();
      guardAuthPage();
    } else if (["create", "join", "groups", "group"].indexOf(page) !== -1) {
      guardProtectedPage();
    } else {
      guardAuthPage();
    }
  });
})();