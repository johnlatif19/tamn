(function () {
  "use strict";

  const T = window.TAMN;

  async function checkSession() {
    try {
      const data = await T.apiFetch("/api/admin/session");
      return !!data.authenticated;
    } catch (e) {
      return false;
    }
  }

  function initLoginPage() {
    const form = document.getElementById("adminLoginForm");
    if (!form) return;

    (async function () {
      const ok = await checkSession();
      if (ok) T.redirectTo("/dashboard-admin");
    })();

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      T.setAlert("adminLoginError", "");
      const username = document.getElementById("adminUsername").value.trim();
      const password = document.getElementById("adminPassword").value;
      if (!username || !password) {
        T.setAlert("adminLoginError", "Enter username and password.");
        return;
      }
      const btn = document.getElementById("adminLoginSubmit");
      btn.disabled = true;
      btn.textContent = "Signing in…";
      try {
        await T.apiFetch("/api/admin/login", {
          method: "POST",
          body: { username: username, password: password }
        });
        T.redirectTo("/dashboard-admin");
      } catch (err) {
        T.setAlert("adminLoginError", err.message || "Invalid credentials.");
        btn.disabled = false;
        btn.textContent = "Sign in";
      }
    });
  }

  async function loadDashboard() {
    const ok = await checkSession();
    if (!ok) {
      T.redirectTo("/login-admin");
      return;
    }
    const loading = document.getElementById("adminLoading");
    const content = document.getElementById("adminContent");
    try {
      const data = await T.apiFetch("/api/admin/overview");
      if (loading) loading.hidden = true;
      if (content) content.hidden = false;
      document.getElementById("statUsers").textContent = String(data.stats.users);
      document.getElementById("statGroups").textContent = String(data.stats.groups);
      document.getElementById("statMemberships").textContent = String(data.stats.memberships);
      document.getElementById("statSafe").textContent = String(data.stats.safeMembers);
      renderGroupsTable(data.groups || []);
      renderUsersTable(data.users || []);
    } catch (err) {
      if (loading) loading.hidden = true;
      T.setAlert("adminError", err.message || "Failed to load dashboard.");
    }
  }

  function renderGroupsTable(groups) {
    const tbody = document.querySelector("#adminGroupsTable tbody");
    const count = document.getElementById("groupsTableCount");
    if (count) count.textContent = groups.length + " total";
    tbody.innerHTML = groups.map(function (g) {
      return (
        "<tr>" +
        "<td>" + T.escapeHTML(g.name) + "</td>" +
        "<td>" + T.escapeHTML(g.ownerName || g.ownerUid) + "</td>" +
        "<td>" + g.memberCount + "</td>" +
        "<td>" + g.safeCount + "</td>" +
        "<td>" + T.escapeHTML(formatDate(g.createdAt)) + "</td>" +
        '<td><div class="actions"><button class="btn btn-danger-ghost btn-sm" data-delete-group="' + T.escapeHTML(g.id) + '">Delete</button></div></td>' +
        "</tr>"
      );
    }).join("");

    tbody.querySelectorAll("[data-delete-group]").forEach(function (btn) {
      btn.addEventListener("click", async function () {
        const id = btn.getAttribute("data-delete-group");
        if (!confirm("Delete this group and its memberships?")) return;
        btn.disabled = true;
        try {
          await T.apiFetch("/api/admin/groups/" + encodeURIComponent(id), { method: "DELETE" });
          T.showToast("Group deleted.");
          loadDashboard();
        } catch (err) {
          T.showToast(err.message || "Failed to delete group.", "error");
          btn.disabled = false;
        }
      });
    });
  }

  function renderUsersTable(users) {
    const tbody = document.querySelector("#adminUsersTable tbody");
    const count = document.getElementById("usersTableCount");
    if (count) count.textContent = users.length + " total";
    tbody.innerHTML = users.map(function (u) {
      return (
        "<tr>" +
        "<td>" + T.escapeHTML(u.fullName || "—") + "</td>" +
        "<td>" + T.escapeHTML(u.email || "—") + "</td>" +
        "<td>" + T.escapeHTML(u.provider || "password") + "</td>" +
        "<td>" + T.escapeHTML(formatDate(u.createdAt)) + "</td>" +
        '<td><div class="actions"><button class="btn btn-danger-ghost btn-sm" data-delete-user="' + T.escapeHTML(u.uid) + '">Delete</button></div></td>' +
        "</tr>"
      );
    }).join("");

    tbody.querySelectorAll("[data-delete-user]").forEach(function (btn) {
      btn.addEventListener("click", async function () {
        const uid = btn.getAttribute("data-delete-user");
        if (!confirm("Delete this user account?")) return;
        btn.disabled = true;
        try {
          await T.apiFetch("/api/admin/users/" + encodeURIComponent(uid), { method: "DELETE" });
          T.showToast("User deleted.");
          loadDashboard();
        } catch (err) {
          T.showToast(err.message || "Failed to delete user.", "error");
          btn.disabled = false;
        }
      });
    });
  }

  function formatDate(value) {
    if (!value) return "—";
    try {
      if (typeof value === "number") return new Date(value).toLocaleString();
      if (value.seconds) return new Date(value.seconds * 1000).toLocaleString();
      return new Date(value).toLocaleString();
    } catch (e) {
      return "—";
    }
  }

  function initDashboard() {
    loadDashboard();
    const logout = document.getElementById("adminLogoutBtn");
    if (logout) {
      logout.addEventListener("click", async function () {
        try {
          await T.apiFetch("/api/admin/logout", { method: "POST" });
        } catch (e) {}
        T.redirectTo("/login-admin");
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    const page = document.body.dataset.page;
    if (page === "admin-login") initLoginPage();
    else if (page === "admin-dashboard") initDashboard();
  });
})();