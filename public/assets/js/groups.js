(function () {
  "use strict";

  const T = window.TAMN;
  const state = {
    ready: null,
    user: null,
    groupId: null,
    group: null,
    unsubGroup: null,
    unsubMembers: null
  };

  function inviteLinkFor(code) {
    return window.location.origin + "/join?code=" + encodeURIComponent(code);
  }

  function groupLinkFor(id) {
    return "/group?id=" + encodeURIComponent(id);
  }

  async function initReady() {
    if (state.ready) return state.ready;
    const ready = await T.whenFirebaseReady();
    if (!ready) throw new Error("Firebase is not configured.");
    state.ready = ready;
    state.user = await T.whenAuthReady(ready.auth);
    if (!state.user) {
      const next = encodeURIComponent(window.location.pathname + window.location.search);
      T.redirectTo("/login?next=" + next);
      throw new Error("Not authenticated");
    }
    return ready;
  }

  async function createGroup(e) {
    e.preventDefault();
    const errId = "createError";
    T.setAlert(errId, "");
    const nameEl = document.getElementById("groupName");
    const expEl = document.getElementById("expectedMembers");
    const submit = document.getElementById("createSubmit");
    const name = nameEl.value.trim();
    const expected = parseInt(expEl.value, 10);

    if (name.length < 2 || name.length > 60) {
      T.setAlert(errId, "Group name must be 2–60 characters.");
      return;
    }
    if (!expected || expected < 1 || expected > 500) {
      T.setAlert(errId, "Expected members must be between 1 and 500.");
      return;
    }

    submit.disabled = true;
    submit.textContent = "Creating…";
    try {
      await initReady();
      const idToken = await state.user.getIdToken();
      const data = await T.apiFetch("/api/groups", {
        method: "POST",
        headers: { Authorization: "Bearer " + idToken },
        body: { name: name, expectedMembers: expected }
      });
      const group = data.group;
      const codeEl = document.getElementById("inviteCode");
      const linkEl = document.getElementById("inviteLink");
      const goBtn = document.getElementById("goToGroupBtn");
      codeEl.textContent = group.inviteCode;
      linkEl.textContent = inviteLinkFor(group.inviteCode);
      goBtn.setAttribute("href", groupLinkFor(group.id));
      const result = document.getElementById("createdResult");
      result.hidden = false;
      document.getElementById("createGroupForm").hidden = true;
      T.showToast("Group created.");
    } catch (err) {
      T.setAlert(errId, err.message || "Failed to create group.");
      submit.disabled = false;
      submit.textContent = "Create group";
    }
  }

  function initCreatePage() {
    const form = document.getElementById("createGroupForm");
    if (!form) return;
    form.addEventListener("submit", createGroup);

    const copyCode = document.getElementById("copyCodeBtn");
    if (copyCode) {
      copyCode.addEventListener("click", async function () {
        const code = document.getElementById("inviteCode").textContent.trim();
        try {
          await T.copyToClipboard(code);
          T.showToast("Code copied.");
        } catch (e) {
          T.showToast("Copy failed.", "error");
        }
      });
    }

    const copyLink = document.getElementById("copyLinkBtn");
    if (copyLink) {
      copyLink.addEventListener("click", async function () {
        const link = document.getElementById("inviteLink").textContent.trim();
        try {
          await T.copyToClipboard(link);
          T.showToast("Link copied.");
        } catch (e) {
          T.showToast("Copy failed.", "error");
        }
      });
    }
  }

  async function joinByCode(e, errId, codeValue, nameValue, submitBtn) {
    e.preventDefault();
    T.setAlert(errId, "");
    const code = (codeValue || "").trim().toUpperCase();
    const name = (nameValue || "").trim();

    if (!/^[A-Z0-9]{6}$/.test(code)) {
      T.setAlert(errId, "Code must be exactly 6 letters or digits.");
      return;
    }
    if (!name) {
      T.setAlert(errId, "Please enter your name in this group.");
      return;
    }
    submitBtn.disabled = true;
    submitBtn.textContent = "Joining…";
    try {
      await initReady();
      const idToken = await state.user.getIdToken();
      const data = await T.apiFetch("/api/groups/join", {
        method: "POST",
        headers: { Authorization: "Bearer " + idToken },
        body: { code: code, name: name }
      });
      T.showToast("Joined group.");
      T.redirectTo(groupLinkFor(data.groupId));
    } catch (err) {
      T.setAlert(errId, err.message || "Failed to join group.");
      submitBtn.disabled = false;
      submitBtn.textContent = "Join group";
    }
  }

  function initJoinPage() {
    const codeForm = document.getElementById("joinCodeForm");
    if (codeForm) {
      codeForm.addEventListener("submit", function (e) {
        joinByCode(
          e,
          "joinCodeError",
          document.getElementById("joinCode").value,
          document.getElementById("joinName").value,
          document.getElementById("joinCodeSubmit")
        );
      });
      const joinCodeInput = document.getElementById("joinCode");
      joinCodeInput.addEventListener("input", function () {
        joinCodeInput.value = joinCodeInput.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
      });
    }

    const linkForm = document.getElementById("joinLinkForm");
    const prefilledCode = (T.getQuery("code") || "").toUpperCase();
    if (linkForm && /^[A-Z0-9]{6}$/.test(prefilledCode)) {
      document.getElementById("linkHint").hidden = true;
      linkForm.hidden = false;
      document.getElementById("linkCode").value = prefilledCode;
      linkForm.addEventListener("submit", function (e) {
        joinByCode(
          e,
          "joinLinkError",
          document.getElementById("linkCode").value,
          document.getElementById("linkName").value,
          document.getElementById("joinLinkSubmit")
        );
      });
    }
  }

  async function loadGroupsList() {
    const loading = document.getElementById("groupsLoading");
    const list = document.getElementById("groupsList");
    const empty = document.getElementById("groupsEmpty");
    if (!list) return;

    try {
      await initReady();
      const idToken = await state.user.getIdToken();
      const data = await T.apiFetch("/api/groups/mine", {
        headers: { Authorization: "Bearer " + idToken }
      });
      const groups = data.groups || [];
      if (loading) loading.hidden = true;
      if (groups.length === 0) {
        if (empty) empty.hidden = false;
        list.innerHTML = "";
        return;
      }
      list.innerHTML = groups.map(renderGroupCard).join("");
      bindGroupCardActions();
    } catch (err) {
      if (loading) loading.hidden = true;
      T.setAlert("groupsError", err.message || "Failed to load groups.");
    }
  }

  function renderGroupCard(g) {
    const total = g.memberCount || 0;
    const safe = g.safeCount || 0;
    const status = g.myStatus === "safe" ? "You are safe" : "Awaiting your confirmation";
    const statusClass = g.myStatus === "safe" ? "safe" : "pending";
    const isOwner = g.isOwner;
    const expected = g.expectedMembers ? " / " + g.expectedMembers + " expected" : "";
    return (
      '<article class="card group-card" data-group-id="' + T.escapeHTML(g.id) + '">' +
      "<h3>" + T.escapeHTML(g.name) + "</h3>" +
      '<div class="meta"><span><strong>' + total + "</strong> members" + T.escapeHTML(expected) + "</span>" +
      "<span><strong>" + safe + "</strong> safe</span></div>" +
      '<span class="status-badge ' + statusClass + '">' + T.escapeHTML(status) + "</span>" +
      '<div class="group-card-actions">' +
      '<a class="btn btn-primary btn-sm" href="' + groupLinkFor(g.id) + '">Open Group</a>' +
      (isOwner ? '<span class="status-badge owner">Owner</span>' : "") +
      '<button class="btn btn-danger-ghost btn-sm" data-action="leave">Leave Group</button>' +
      "</div></article>"
    );
  }

  function bindGroupCardActions() {
    document.querySelectorAll('[data-action="leave"]').forEach(function (btn) {
      btn.addEventListener("click", async function () {
        const card = btn.closest(".group-card");
        if (!card) return;
        const groupId = card.getAttribute("data-group-id");
        if (!confirm("Leave this group?")) return;
        btn.disabled = true;
        try {
          const idToken = await state.user.getIdToken();
          await T.apiFetch("/api/groups/" + encodeURIComponent(groupId) + "/leave", {
            method: "POST",
            headers: { Authorization: "Bearer " + idToken }
          });
          T.showToast("You left the group.");
          loadGroupsList();
        } catch (err) {
          T.showToast(err.message || "Failed to leave group.", "error");
          btn.disabled = false;
        }
      });
    });
  }

  function showGroupLoading(show) {
    const l = document.getElementById("groupLoading");
    const c = document.getElementById("groupContent");
    if (l) l.hidden = !show;
    if (c) c.hidden = show;
  }

  async function loadGroupPage() {
    const groupId = T.getQuery("id");
    if (!groupId) {
      T.setAlert("groupError", "Missing group id.");
      showGroupLoading(false);
      return;
    }
    state.groupId = groupId;

    try {
      await initReady();
      const idToken = await state.user.getIdToken();
      const data = await T.apiFetch("/api/groups/" + encodeURIComponent(groupId), {
        headers: { Authorization: "Bearer " + idToken }
      });
      state.group = data.group;
      renderGroupHeader();
      renderProfileSummary(data.profile || null);
      bindProfileForm();
      bindGroupActions();
      bindEditGroup();
      subscribeRealtime();
      showGroupLoading(false);
    } catch (err) {
      showGroupLoading(false);
      T.setAlert("groupError", err.message || "Failed to load group.");
    }
  }

  function renderGroupHeader() {
    const g = state.group;
    document.getElementById("groupTitle").textContent = g.name;
    document.getElementById("groupMeta").textContent =
      (g.memberCount || 0) + " members · " + (g.safeCount || 0) + " safe" +
      (g.expectedMembers ? " · expected " + g.expectedMembers : "");
    document.getElementById("inviteCode").textContent = g.inviteCode;
    document.getElementById("inviteLink").textContent = inviteLinkFor(g.inviteCode);
    const editBtn = document.getElementById("editGroupBtn");
    if (editBtn) editBtn.hidden = !g.isOwner;
    updateMyStatus(g.myStatus, g.mySafeAt);
  }

  function updateMyStatus(status, timestamp) {
    const statusEl = document.getElementById("myStatus");
    const timeEl = document.getElementById("myStatusTime");
    if (status === "safe") {
      statusEl.textContent = "Safe";
      statusEl.classList.add("status-badge", "safe");
    } else {
      statusEl.textContent = "Awaiting confirmation";
      statusEl.classList.add("status-badge", "pending");
    }
    if (timeEl) {
      timeEl.textContent = timestamp ? " · last confirmed " + formatTime(timestamp) : "";
    }
    const btn = document.getElementById("imSafeBtn");
    if (btn) btn.textContent = status === "safe" ? "Confirm again" : "I'm Safe";
  }

  function formatTime(ts) {
    if (!ts) return "";
    try {
      let d;
      if (typeof ts === "number") d = new Date(ts);
      else if (ts.seconds) d = new Date(ts.seconds * 1000);
      else d = new Date(ts);
      return d.toLocaleString();
    } catch (e) {
      return "";
    }
  }

  function renderProfileSummary(profile) {
    const el = document.getElementById("profileSummary");
    if (!el) return;
    if (!profile) {
      el.innerHTML = '<p class="muted">No profile yet. Click “Edit profile” to add your information.</p>';
      return;
    }
    const items = [
      ["Full name", profile.fullName],
      ["Age", profile.age],
      ["Phone", profile.phone],
      ["Blood type", profile.bloodType],
      ["Medical condition", profile.hasCondition ? "Yes" : "No"],
      ["Condition details", profile.hasCondition ? profile.conditionDetails : ""],
      ["Medication", profile.hasCondition ? profile.medication : ""]
    ];
    el.innerHTML = items
      .filter(function (i) { return i[1] !== "" && i[1] !== null && i[1] !== undefined; })
      .map(function (i) {
        return '<div class="item"><span class="k">' + T.escapeHTML(i[0]) + '</span><span class="v">' + T.escapeHTML(String(i[1])) + "</span></div>";
      })
      .join("");
  }

  function bindProfileForm() {
    const form = document.getElementById("profileForm");
    if (!form) return;
    const toggleBtn = document.getElementById("toggleProfileBtn");
    const cancelBtn = document.getElementById("cancelProfileBtn");
    const medicalFields = document.getElementById("medicalFields");
    const radios = form.querySelectorAll('input[name="hasCondition"]');

    function syncMedical() {
      const val = form.querySelector('input[name="hasCondition"]:checked').value;
      medicalFields.hidden = val !== "yes";
    }
    radios.forEach(function (r) { r.addEventListener("change", syncMedical); });
    syncMedical();

    toggleBtn.addEventListener("click", function () {
      form.hidden = false;
      toggleBtn.hidden = true;
      fillProfileForm();
    });
    cancelBtn.addEventListener("click", function () {
      form.hidden = true;
      toggleBtn.hidden = false;
    });

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      T.setAlert("profileError", "");
      const fullName = document.getElementById("pFullName").value.trim();
      const age = document.getElementById("pAge").value;
      const phone = document.getElementById("pPhone").value.trim();
      const bloodType = document.getElementById("pBlood").value;
      const hasCondition = form.querySelector('input[name="hasCondition"]:checked').value === "yes";
      const conditionDetails = hasCondition ? document.getElementById("pCondition").value.trim() : "";
      const medication = hasCondition ? document.getElementById("pMedication").value.trim() : "";

      if (!fullName) {
        T.setAlert("profileError", "Full name is required.");
        return;
      }
      const submit = document.getElementById("profileSubmit");
      submit.disabled = true;
      submit.textContent = "Saving…";
      try {
        const idToken = await state.user.getIdToken();
        await T.apiFetch("/api/groups/" + encodeURIComponent(state.groupId) + "/profile", {
          method: "POST",
          headers: { Authorization: "Bearer " + idToken },
          body: {
            fullName: fullName,
            age: age ? parseInt(age, 10) : null,
            phone: phone,
            bloodType: bloodType,
            hasCondition: hasCondition,
            conditionDetails: conditionDetails,
            medication: medication
          }
        });
        T.showToast("Profile saved.");
        form.hidden = true;
        toggleBtn.hidden = false;
        const data = await T.apiFetch("/api/groups/" + encodeURIComponent(state.groupId), {
          headers: { Authorization: "Bearer " + idToken }
        });
        renderProfileSummary(data.profile || null);
      } catch (err) {
        T.setAlert("profileError", err.message || "Failed to save profile.");
      } finally {
        submit.disabled = false;
        submit.textContent = "Save profile";
      }
    });
  }

  function fillProfileForm() {
    const p = state.group && state.group.myProfile ? state.group.myProfile : null;
    document.getElementById("pFullName").value = (p && p.fullName) || (state.user && state.user.displayName) || "";
    document.getElementById("pAge").value = (p && p.age) || "";
    document.getElementById("pPhone").value = (p && p.phone) || "";
    document.getElementById("pBlood").value = (p && p.bloodType) || "";
    const has = p && p.hasCondition ? "yes" : "no";
    const radio = document.querySelector('input[name="hasCondition"][value="' + has + '"]');
    if (radio) radio.checked = true;
    document.getElementById("pCondition").value = (p && p.conditionDetails) || "";
    document.getElementById("pMedication").value = (p && p.medication) || "";
    document.getElementById("medicalFields").hidden = has !== "yes";
  }

  function bindGroupActions() {
    const copyCode = document.getElementById("copyCodeBtn");
    if (copyCode) {
      copyCode.addEventListener("click", async function () {
        try {
          await T.copyToClipboard(document.getElementById("inviteCode").textContent.trim());
          T.showToast("Code copied.");
        } catch (e) {
          T.showToast("Copy failed.", "error");
        }
      });
    }
    const copyLink = document.getElementById("copyLinkBtn");
    if (copyLink) {
      copyLink.addEventListener("click", async function () {
        try {
          await T.copyToClipboard(document.getElementById("inviteLink").textContent.trim());
          T.showToast("Link copied.");
        } catch (e) {
          T.showToast("Copy failed.", "error");
        }
      });
    }

    const imSafe = document.getElementById("imSafeBtn");
    if (imSafe) {
      imSafe.addEventListener("click", markSafe);
    }
    const editStatus = document.getElementById("editMyStatusBtn");
    if (editStatus) {
      editStatus.addEventListener("click", markSafe);
    }

    const leave = document.getElementById("leaveGroupBtn");
    if (leave) {
      leave.addEventListener("click", async function () {
        if (!confirm("Leave this group?")) return;
        try {
          const idToken = await state.user.getIdToken();
          await T.apiFetch("/api/groups/" + encodeURIComponent(state.groupId) + "/leave", {
            method: "POST",
            headers: { Authorization: "Bearer " + idToken }
          });
          T.redirectTo("/groups");
        } catch (err) {
          T.showToast(err.message || "Failed to leave group.", "error");
        }
      });
    }
  }

  async function markSafe() {
    const btn = document.getElementById("imSafeBtn");
    btn.disabled = true;
    try {
      const idToken = await state.user.getIdToken();
      await T.apiFetch("/api/groups/" + encodeURIComponent(state.groupId) + "/safe", {
        method: "POST",
        headers: { Authorization: "Bearer " + idToken }
      });
      T.showToast("Marked as safe.");
    } catch (err) {
      T.showToast(err.message || "Failed to update status.", "error");
    } finally {
      btn.disabled = false;
    }
  }

  function bindEditGroup() {
    const editBtn = document.getElementById("editGroupBtn");
    const modal = document.getElementById("editGroupModal");
    if (!editBtn || !modal) return;

    editBtn.addEventListener("click", function () {
      document.getElementById("egName").value = state.group.name;
      document.getElementById("egExpected").value = state.group.expectedMembers || "";
      T.setAlert("editGroupError", "");
      modal.hidden = false;
    });
    modal.querySelectorAll("[data-close-modal]").forEach(function (el) {
      el.addEventListener("click", function () {
        modal.hidden = true;
      });
    });

    document.getElementById("editGroupForm").addEventListener("submit", async function (e) {
      e.preventDefault();
      T.setAlert("editGroupError", "");
      const name = document.getElementById("egName").value.trim();
      const expected = parseInt(document.getElementById("egExpected").value, 10);
      if (name.length < 2 || name.length > 60) {
        T.setAlert("editGroupError", "Group name must be 2–60 characters.");
        return;
      }
      if (!expected || expected < 1 || expected > 500) {
        T.setAlert("editGroupError", "Expected members must be between 1 and 500.");
        return;
      }
      const submit = document.getElementById("editGroupSubmit");
      submit.disabled = true;
      submit.textContent = "Saving…";
      try {
        const idToken = await state.user.getIdToken();
        await T.apiFetch("/api/groups/" + encodeURIComponent(state.groupId), {
          method: "PATCH",
          headers: { Authorization: "Bearer " + idToken },
          body: { name: name, expectedMembers: expected }
        });
        T.showToast("Group updated.");
        modal.hidden = true;
        state.group.name = name;
        state.group.expectedMembers = expected;
        renderGroupHeader();
      } catch (err) {
        T.setAlert("editGroupError", err.message || "Failed to update group.");
      } finally {
        submit.disabled = false;
        submit.textContent = "Save changes";
      }
    });

    const regen = document.getElementById("regenCodeBtn");
    if (regen) {
      regen.addEventListener("click", async function () {
        if (!confirm("Regenerate the invitation code? The old code and link will stop working.")) return;
        regen.disabled = true;
        try {
          const idToken = await state.user.getIdToken();
          const data = await T.apiFetch("/api/groups/" + encodeURIComponent(state.groupId) + "/regenerate-code", {
            method: "POST",
            headers: { Authorization: "Bearer " + idToken }
          });
          state.group.inviteCode = data.inviteCode;
          renderGroupHeader();
          T.showToast("New code generated.");
        } catch (err) {
          T.showToast(err.message || "Failed to regenerate code.", "error");
        } finally {
          regen.disabled = false;
        }
      });
    }
  }

  function subscribeRealtime() {
    if (!state.ready) return;
    if (state.unsubMembers) state.unsubMembers();

    const membersRef = state.ready.db
      .collection("groups")
      .doc(state.groupId)
      .collection("members");

    state.unsubMembers = membersRef.onSnapshot(
      function (snap) {
        const members = [];
        snap.forEach(function (doc) {
          members.push(Object.assign({ uid: doc.id }, doc.data()));
        });
        renderMembers(members);
      },
      function (err) {
        console.warn("Realtime members error", err);
      }
    );
  }

  function renderMembers(members) {
    const list = document.getElementById("memberList");
    const count = document.getElementById("membersCount");
    if (!list) return;
    members.sort(function (a, b) {
      const as = a.status === "safe" ? 0 : 1;
      const bs = b.status === "safe" ? 0 : 1;
      return as - bs;
    });
    if (count) count.textContent = members.length + " total";
    list.innerHTML = members.map(function (m) {
      const safe = m.status === "safe";
      const initials = (m.name || "?").trim().charAt(0).toUpperCase();
      const time = safe ? formatTime(m.safeAt) : "";
      const isMe = state.user && m.uid === state.user.uid;
      return (
        '<li class="member-item ' + (safe ? "is-safe" : "") + '">' +
        '<div class="member-main">' +
        '<span class="member-avatar">' + T.escapeHTML(initials) + "</span>" +
        '<div><div class="member-name">' + T.escapeHTML(m.name || "Member") +
        (safe ? ' <span class="check-icon">✓</span>' : "") +
        (isMe ? ' <span class="status-badge">You</span>' : "") +
        "</div>" +
        '<div class="member-meta">' + (safe ? "Safe" + (time ? " · " + T.escapeHTML(time) : "") : "Awaiting confirmation") + "</div>" +
        "</div></div></div></li>"
      );
    }).join("");
  }

  function initRealtimeCleanup() {
    window.addEventListener("beforeunload", function () {
      if (state.unsubMembers) state.unsubMembers();
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    const page = document.body.dataset.page;
    if (page === "create") initCreatePage();
    else if (page === "join") initJoinPage();
    else if (page === "groups") loadGroupsList();
    else if (page === "group") {
      loadGroupPage();
      initRealtimeCleanup();
    }
  });
})();