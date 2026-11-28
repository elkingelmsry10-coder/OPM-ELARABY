/* OPM v6.1.3: Instant optimistic login + server HMAC token auth + exact live presence + Admin user/password editor. */
!function () {
  "use strict";
  const ROLE_META = {
    admin:  { region: "all",        name: "الإدارة المركزية" },
    quesna: { region: "قويسنا",     name: "قويسنا" },
    banha:  { region: "بنها_قليوب", name: "بنها وقليوب" },
    qc:     { region: "قويسنا",     name: "تمريض عيادات قويسنا" }
  };
  const $ = id => document.getElementById(id);
  const overlay = $("el-auth-overlay"),
        form = $("el-auth-form"),
        userInput = $("el-auth-user"),
        passInput = $("el-auth-pass"),
        alertBox = $("el-auth-alert"),
        submitBtn = $("el-auth-submit"),
        userChip = $("el-auth-userchip"),
        chipLabel = $("el-auth-chip-label");

  let role = "", loginUser = "", displayName = "", authToken = "", authSid = "", busy = false, switching = false;
  let lastActive = 0, expiresAt = 0, attempts = { count: 0, until: 0 };
  const inertMap = new Map();
  const ATTEMPTS_KEY = "elaraby_local_attempts_v3";
  const SESSION_KEY = "opm:session:v154";
  const FAST_CACHE_KEY = "opm:fastlogin:v1";
  const MAX_IDLE_MS = 15 * 60 * 1000;
  const MAX_SESSION_MS = 8 * 60 * 60 * 1000;
  let lastSessionWrite = 0;
  let warmedGateway = false;
  let hbTimer = 0;

  window.__opmAuthToken = () => authToken;
  window.__opmAuthSid = () => authSid;
  window.__opmAuthPending = null;

  function prewarmGateway() {
    if (warmedGateway || role || navigator.onLine === false) return;
    if (typeof window.__opmGatewayAuthCall !== "function") return;
    warmedGateway = true;
    window.__opmGatewayAuthCall({ op: "ping" }, 15000).catch(() => { warmedGateway = false; });
  }

  function clearStoredSession() {
    try { sessionStorage.removeItem(SESSION_KEY); } catch (_) {}
  }

  function persistSession(force) {
    if (!role || !authToken) return;
    const now = Date.now();
    if (!force && now - lastSessionWrite < 12000) return;
    lastSessionWrite = now;
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({
        role, user: loginUser, name: displayName, token: authToken, sid: authSid,
        issuedAt: expiresAt - MAX_SESSION_MS,
        lastActive, expiresAt, version: 3
      }));
    } catch (_) {}
  }

  function readStoredSession() {
    try {
      const obj = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null"), now = Date.now();
      if (!obj || obj.version !== 3 || !Object.prototype.hasOwnProperty.call(ROLE_META, obj.role) ||
          typeof obj.token !== "string" || !obj.token.includes(".") ||
          typeof obj.sid !== "string" || !obj.sid ||
          !Number.isFinite(obj.issuedAt) || !Number.isFinite(obj.lastActive) || !Number.isFinite(obj.expiresAt) ||
          obj.issuedAt > now + 60000 || obj.lastActive > now + 60000 ||
          now - obj.lastActive >= MAX_IDLE_MS || now >= obj.expiresAt) {
        clearStoredSession();
        return null;
      }
      return obj;
    } catch (_) {
      clearStoredSession();
      return null;
    }
  }

  // Salted per-browser fast-login cache (populated ONLY after a real server login; zero hardcoded hashes)
  function readFastCache() {
    try {
      const m = JSON.parse(localStorage.getItem(FAST_CACHE_KEY) || "{}");
      return m && typeof m === "object" ? m : {};
    } catch (_) { return {}; }
  }
  async function saveFastCache(u, passHash, info) {
    try {
      const salt = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, "0")).join("");
      const verifier = await sha256Hex(salt + ":" + passHash);
      const map = readFastCache();
      map[u] = { salt, verifier, role: info.role, name: info.name, region: info.region, at: Date.now() };
      localStorage.setItem(FAST_CACHE_KEY, JSON.stringify(map));
    } catch (_) {}
  }
  function removeFastCache(u) {
    try {
      const map = readFastCache();
      if (u) delete map[u];
      localStorage.setItem(FAST_CACHE_KEY, JSON.stringify(map));
    } catch (_) {}
  }
  async function matchFastCache(u, passHash) {
    try {
      const rec = readFastCache()[u];
      if (!rec || !rec.salt || !rec.verifier || !Object.prototype.hasOwnProperty.call(ROLE_META, rec.role)) return null;
      const v = await sha256Hex(rec.salt + ":" + passHash);
      return v === rec.verifier ? rec : null;
    } catch (_) { return null; }
  }

  function saveAttempts() {
    try { localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(attempts)); } catch (_) {}
  }

  function roleRegion() {
    return role && ROLE_META[role] ? ROLE_META[role].region : "all";
  }

  function syncRoleAttrs() {
    if (!role) return;
    const el = document.documentElement;
    if (el.getAttribute("data-el-auth-initial-role") !== role) el.setAttribute("data-el-auth-initial-role", role);
    if (el.dataset.elAuthRole !== role) el.dataset.elAuthRole = role;
    if (document.body.dataset.elAuthRole !== role) document.body.dataset.elAuthRole = role;
  }

  function applyRoleScope() {
    if (!role || switching) return;
    switching = true;
    try {
      const targetRegion = role === "admin" ? window.__dashboardRegion || "all" : roleRegion();
      try { localStorage.setItem("dashboardRegion", targetRegion); } catch (_) {}
      const basisSel = document.getElementById("regionBasisSelect");
      if (basisSel) basisSel.value = window.__regionBasis === "emp" ? "emp" : "workplace";
      if (window.__dashboardRegion !== targetRegion || document.documentElement.getAttribute("data-dashboard-region") !== targetRegion) {
        if (typeof window.setDashboardRegion === "function") window.setDashboardRegion(targetRegion);
        else {
          window.__dashboardRegion = targetRegion;
          document.documentElement.setAttribute("data-dashboard-region", targetRegion);
          document.body.setAttribute("data-active-region", targetRegion);
        }
      }
      document.querySelectorAll("#regionalSwitcher [data-region]").forEach(btn => {
        if (role === "admin") {
          btn.hidden = false; btn.disabled = false; btn.removeAttribute("aria-disabled");
          return;
        }
        const allowed = btn.getAttribute("data-region") === targetRegion;
        btn.hidden = !allowed; btn.disabled = !allowed; btn.setAttribute("aria-disabled", String(!allowed));
      });
      const labRef = document.getElementById("labRefSite");
      if (labRef) {
        labRef.disabled = role !== "admin";
        if (role !== "admin") labRef.value = targetRegion;
      }
      const regBasis = document.getElementById("regionBasis");
      if (regBasis) {
        regBasis.hidden = targetRegion !== "قويسنا" && (targetRegion !== "بنها_قليوب" || window.__singleTown?.());
        regBasis.classList.toggle("is-visible", !regBasis.hidden);
      }
      chipLabel.textContent = displayName || ROLE_META[role].name;
      userChip.setAttribute("aria-hidden", "false");
      syncRoleAttrs();
      if (role === "admin") mountAdminPresenceUI();
      else unmountAdminPresenceUI();
      if (role === "qc" && document.getElementById("opmQnsPanel") && !document.body.classList.contains("qns-page")) {
        window.OPM_QNS_UI?.open();
      }
    } catch (err) {
      console.warn("Preview role switch", err);
    } finally {
      switching = false;
    }
  }

  function makeBackgroundInert() {
    for (const node of document.body.children) {
      if (node === overlay || /^(SCRIPT|STYLE|LINK)$/.test(node.tagName)) continue;
      if (!inertMap.has(node)) inertMap.set(node, node.inert);
      node.inert = true;
    }
  }

  function releaseBackgroundInert() {
    for (const [node, wasInert] of inertMap) node.inert = wasInert;
    inertMap.clear();
  }

  function clearAlert() {
    alertBox.hidden = true;
    userInput.removeAttribute("aria-invalid");
    passInput.removeAttribute("aria-invalid");
    overlay.classList.remove("entry-error");
  }

  function showError(msg) {
    alertBox.textContent = msg;
    alertBox.hidden = false;
    userInput.setAttribute("aria-invalid", "true");
    passInput.setAttribute("aria-invalid", "true");
    overlay.classList.remove("entry-error");
    overlay.offsetWidth;
    overlay.classList.add("entry-error");
    passInput.value = "";
    passInput.focus({ preventScroll: true });
  }

  function startHeartbeat() {
    clearInterval(hbTimer);
    hbTimer = setInterval(() => {
      if (!role || !authToken || document.hidden || navigator.onLine === false) return;
      if (typeof window.__opmGatewayAuthCall === "function") {
        window.__opmGatewayAuthCall({ op: "hb" }, 12000).catch(() => {});
      }
    }, 35000);
  }
  function stopHeartbeat() {
    clearInterval(hbTimer);
    hbTimer = 0;
  }

  function sendTabBye() {
    if (!authToken) return;
    const ep = String(window.OPM_GATEWAY_URL || window.OPM_CONFIG?.gateway || "");
    if (!ep) return;
    try {
      const u = new URL(ep);
      u.searchParams.set("op", "bye");
      u.searchParams.set("token", authToken);
      if (navigator.sendBeacon) {
        try { navigator.sendBeacon(u.href); } catch (_) { (new Image()).src = u.href; }
      } else {
        (new Image()).src = u.href;
      }
    } catch (_) {}
  }

  function lockSession(msg, notifyServer) {
    const prevToken = authToken;
    stopHeartbeat();
    unmountAdminPresenceUI();
    clearStoredSession();
    role = ""; loginUser = ""; displayName = ""; authToken = ""; authSid = ""; busy = false; expiresAt = 0;
    window.__opmAuthPending = null;
    if (notifyServer && prevToken && typeof window.__opmGatewayAuthCall === "function") {
      window.__opmGatewayAuthCall({ op: "logout", token: prevToken }, 8000).catch(() => {});
    }
    document.documentElement.classList.remove("el-auth-resuming");
    document.documentElement.classList.add("el-auth-locked");
    document.documentElement.removeAttribute("data-el-auth-initial-role");
    delete document.documentElement.dataset.elAuthRole;
    delete document.body.dataset.elAuthRole;
    overlay.hidden = false;
    document.dispatchEvent(new CustomEvent("elAuthStateChanged", { detail: { locked: true } }));
    overlay.classList.remove("entry-leaving");
    $("entry-success").hidden = true;
    userChip.setAttribute("aria-hidden", "true");
    passInput.value = "";
    passInput.type = "password";
    $("el-auth-toggle-pass").setAttribute("aria-pressed", "false");
    $("el-auth-toggle-pass").setAttribute("aria-label", "إظهار كلمة المرور");
    submitBtn.disabled = false;
    $("entry-submit-text").textContent = "دخول إلى النظام";
    makeBackgroundInert();
    clearAlert();
    if (msg) { alertBox.textContent = msg; alertBox.hidden = false; }
    userInput.focus({ preventScroll: true });
    setTimeout(prewarmGateway, 250);
  }

  function checkExpiry() {
    if (!role) return false;
    if (Date.now() - lastActive >= MAX_IDLE_MS || Date.now() >= expiresAt) {
      lockSession("انتهت الجلسة. سجّل الدخول للمتابعة.", true);
      return true;
    }
    return false;
  }

  function unlockUI(targetRole, u, name, pw, isRestore) {
    role = targetRole;
    loginUser = u;
    displayName = name || ROLE_META[targetRole].name;
    syncRoleAttrs();
    if (!isRestore) {
      $("entry-success-name").textContent = displayName;
      $("entry-success").hidden = false;
    } else {
      $("entry-success").hidden = true;
    }
    applyRoleScope();
    overlay.hidden = true;
    document.documentElement.classList.remove("el-auth-locked", "el-auth-resuming");
    releaseBackgroundInert();
    userChip.setAttribute("aria-hidden", "false");
    passInput.value = "";
    startHeartbeat();
    if (isRestore) {
      document.dispatchEvent(new CustomEvent("elAuthStateChanged", { detail: { locked: false, role, restored: true } }));
    } else {
      setTimeout(() => {
        if (role === targetRole && role !== "qc" && pw) window.__medicalSignIn?.(role, pw);
        if (role === targetRole && !document.documentElement.classList.contains("el-auth-locked")) {
          document.dispatchEvent(new CustomEvent("elAuthStateChanged", { detail: { locked: false, role } }));
        }
      }, 0);
      $("el-auth-logout").focus({ preventScroll: true });
    }
    requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
  }

  function restoreStoredSession() {
    const obj = readStoredSession();
    if (!obj) { lockSession(); return; }
    authToken = obj.token; authSid = obj.sid;
    lastActive = obj.lastActive; expiresAt = obj.expiresAt; busy = false;
    try {
      unlockUI(obj.role, obj.user || obj.role, obj.name, "", true);
      setTimeout(() => {
        if (role && authToken && typeof window.__opmGatewayAuthCall === "function") {
          window.__opmGatewayAuthCall({ op: "session" }, 15000).then(res => {
            if (res && res.status === "ok" && Number.isFinite(res.expiresAt)) {
              expiresAt = res.expiresAt;
              if (res.user) loginUser = res.user;
              persistSession(true);
            }
          }).catch(() => {});
        }
      }, 2500);
    } catch (err) {
      console.warn("تعذر استعادة جلسة الواجهة", err);
      lockSession();
    }
  }

  async function sha256Hex(str) {
    if (!globalThis.crypto?.subtle) throw new Error("crypto unavailable");
    const buf = await crypto.subtle.digest("SHA-256", (new TextEncoder()).encode(str));
    return Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, "0")).join("");
  }

  /* ================== Clean Minimal Admin Panel (المتصلون + الحسابات) ================== */
  let presenceBtn = null, presenceBadge = null, presencePanel = null;
  let presenceTimer = 0, presenceOpen = false, presenceLoading = false, presenceMounted = false;
  let adminTab = "online", usersCache = null, editingUser = "";

  function ensurePresenceStyles() {
    if (document.getElementById("opm-admin-presence-css")) return;
    const style = document.createElement("style");
    style.id = "opm-admin-presence-css";
    style.textContent = [
      ".opm-pres-pill{display:inline-flex;align-items:center;gap:5px;margin-inline-start:6px;padding:3px 9px;border-radius:999px;border:1px solid rgba(16,185,129,.4);background:rgba(16,185,129,.12);color:#065f46;font:700 12px/1 'Cairo',sans-serif;cursor:pointer;transition:background .15s}",
      "html[data-theme='dark'] .opm-pres-pill{background:rgba(16,185,129,.18);color:#6ee7b7;border-color:rgba(52,211,153,.4)}",
      ".opm-pres-pill:hover{background:rgba(16,185,129,.24)}",
      ".opm-pres-dot{width:7px;height:7px;border-radius:50%;background:#10b981;flex:none}",
      ".opm-pres-dot.idle{background:#f59e0b}",
      ".opm-pres-dot.off{background:#94a3b8}",
      ".opm-pres-pop{position:fixed;top:58px;left:16px;z-index:99990;width:min(380px,calc(100vw - 24px));max-height:76vh;display:flex;flex-direction:column;border-radius:14px;background:#fff;color:#0f172a;border:1px solid #e2e8f0;box-shadow:0 14px 36px rgba(15,23,42,.18);font-family:'Cairo',sans-serif;direction:rtl;overflow:hidden}",
      "html[data-theme='dark'] .opm-pres-pop{background:#0f172a;color:#f1f5f9;border-color:#334155;box-shadow:0 14px 36px rgba(0,0,0,.5)}",
      ".opm-pres-pop[hidden]{display:none}",
      ".opm-pres-top{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:8px 10px;border-bottom:1px solid #e2e8f0;background:#f8fafc}",
      "html[data-theme='dark'] .opm-pres-top{background:#1e293b;border-color:#334155}",
      ".opm-pres-tabs{display:inline-flex;gap:4px;background:rgba(148,163,184,.16);padding:3px;border-radius:9px}",
      ".opm-pres-tab{border:none;background:transparent;color:inherit;opacity:.75;border-radius:7px;padding:4px 10px;font:700 12px/1.2 'Cairo',sans-serif;cursor:pointer}",
      ".opm-pres-tab[aria-selected='true']{background:#fff;color:#0f4c5c;opacity:1;box-shadow:0 1px 3px rgba(0,0,0,.08)}",
      "html[data-theme='dark'] .opm-pres-tab[aria-selected='true']{background:#0f172a;color:#6ee7b7}",
      ".opm-pres-acts{display:flex;align-items:center;gap:4px}",
      ".opm-pres-act{border:none;background:transparent;color:inherit;opacity:.72;border-radius:7px;padding:3px 7px;font:700 13px/1 'Cairo',sans-serif;cursor:pointer}",
      ".opm-pres-act:hover{opacity:1;background:rgba(148,163,184,.18)}",
      ".opm-pres-body{overflow-y:auto;padding:8px;display:flex;flex-direction:column;gap:5px}",
      ".opm-pres-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:10px;transition:background .12s}",
      ".opm-pres-row:hover{background:#f8fafc}",
      "html[data-theme='dark'] .opm-pres-row:hover{background:#1e293b}",
      ".opm-pres-left{display:flex;align-items:center;gap:8px;min-width:0}",
      ".opm-pres-nm{font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      ".opm-pres-tm{font-size:11px;color:#64748b;margin-inline-start:4px}",
      "html[data-theme='dark'] .opm-pres-tm{color:#94a3b8}",
      ".opm-pres-you{font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;background:#dcfce7;color:#166534}",
      "html[data-theme='dark'] .opm-pres-you{background:#14532d;color:#86efac}",
      ".opm-pres-kick,.opm-pres-mini{border:1px solid #fecaca;background:#fff5f5;color:#b91c1c;border-radius:7px;padding:3px 9px;font:700 11.5px/1.2 'Cairo',sans-serif;cursor:pointer;white-space:nowrap}",
      ".opm-pres-kick:hover{background:#fee2e2}",
      ".opm-pres-mini{border-color:#cbd5e1;background:#f8fafc;color:#0f172a}",
      ".opm-pres-mini:hover{background:#e2e8f0}",
      ".opm-pres-mini.ok{border-color:#bbf7d0;background:#f0fdf4;color:#166534}",
      "html[data-theme='dark'] .opm-pres-kick{background:rgba(185,28,28,.2);border-color:rgba(248,113,113,.38);color:#fca5a5}",
      "html[data-theme='dark'] .opm-pres-mini{background:#1e293b;border-color:#475569;color:#e2e8f0}",
      ".opm-pres-kick:disabled,.opm-pres-mini:disabled{opacity:.5;cursor:wait}",
      ".opm-pres-edit{display:flex;flex-direction:column;gap:6px;padding:8px 10px;border-radius:10px;background:#f1f5f9}",
      "html[data-theme='dark'] .opm-pres-edit{background:#1e293b}",
      ".opm-pres-edit-row{display:flex;align-items:center;gap:6px}",
      ".opm-pres-in{flex:1;min-width:0;padding:5px 8px;border-radius:7px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font:600 12.5px/1.2 'Cairo',sans-serif;direction:ltr;text-align:left}",
      "html[data-theme='dark'] .opm-pres-in{background:#0f172a;border-color:#475569;color:#f8fafc}",
      ".opm-pres-msg{padding:12px 10px;text-align:center;font-size:12.5px;color:#64748b}",
      ".opm-pres-toast{padding:6px 10px;border-radius:8px;font-size:12px;font-weight:700;text-align:center;background:#dcfce7;color:#166534}",
      ".opm-pres-toast.err{background:#fee2e2;color:#b91c1c}",
      "html[data-theme='dark'] .opm-pres-toast{background:#14532d;color:#86efac}",
      "html[data-theme='dark'] .opm-pres-toast.err{background:rgba(185,28,28,.25);color:#fca5a5}"
    ].join("");
    document.head.appendChild(style);
  }

  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }

  function fmtIdle(sec) {
    if (sec < 45) return "الآن";
    return "منذ " + sec + " ث";
  }

  function setAdminToast(text, isErr) {
    if (!presencePanel) return;
    const body = presencePanel.querySelector(".opm-pres-body");
    if (!body) return;
    const prev = body.querySelector(".opm-pres-toast");
    if (prev) prev.remove();
    const div = document.createElement("div");
    div.className = "opm-pres-toast" + (isErr ? " err" : "");
    div.textContent = text;
    body.prepend(div);
    setTimeout(() => { if (div.isConnected) div.remove(); }, 3500);
  }

  function ensurePresencePanel() {
    if (presencePanel) return presencePanel;
    presencePanel = document.createElement("section");
    presencePanel.id = "opmAdminPresencePanel";
    presencePanel.className = "opm-pres-pop";
    presencePanel.hidden = true;
    presencePanel.setAttribute("aria-label", "إدارة الجلسات والحسابات");
    presencePanel.innerHTML =
      '<div class="opm-pres-top">' +
      '<div class="opm-pres-tabs" role="tablist">' +
      '<button type="button" class="opm-pres-tab" data-admin-tab="online" aria-selected="true">المتصلون</button>' +
      '<button type="button" class="opm-pres-tab" data-admin-tab="users" aria-selected="false">الحسابات</button>' +
      '</div>' +
      '<div class="opm-pres-acts">' +
      '<button type="button" class="opm-pres-act" data-pres-refresh title="تحديث">↻</button>' +
      '<button type="button" class="opm-pres-act" data-pres-close title="إغلاق">✕</button>' +
      '</div></div>' +
      '<div class="opm-pres-body"><div class="opm-pres-msg">جارٍ الفحص…</div></div>';

    presencePanel.addEventListener("click", async ev => {
      ev.stopPropagation();
      if (ev.target.closest("[data-pres-close]")) {
        presenceOpen = false; presencePanel.hidden = true; editingUser = ""; schedulePresencePoll(45000); return;
      }
      const tabBtn = ev.target.closest("[data-admin-tab]");
      if (tabBtn) {
        adminTab = tabBtn.getAttribute("data-admin-tab");
        editingUser = "";
        presencePanel.querySelectorAll("[data-admin-tab]").forEach(b => b.setAttribute("aria-selected", String(b === tabBtn)));
        if (adminTab === "users") loadAdminUsers(true);
        else refreshPresence(true);
        return;
      }
      if (ev.target.closest("[data-pres-refresh]")) {
        if (adminTab === "users") loadAdminUsers(true);
        else refreshPresence(true);
        return;
      }
      const kickBtn = ev.target.closest("[data-kick-sid]");
      if (kickBtn) {
        const targetSid = kickBtn.getAttribute("data-kick-sid");
        if (!kickBtn.dataset.armed) {
          kickBtn.dataset.armed = "1";
          kickBtn.textContent = "تأكيد؟";
          setTimeout(() => { if (kickBtn.isConnected && kickBtn.dataset.armed) { delete kickBtn.dataset.armed; kickBtn.textContent = "طرد"; } }, 3500);
          return;
        }
        kickBtn.disabled = true; kickBtn.textContent = "…";
        try {
          await window.__opmGatewayAuthCall({ op: "kickUser", targetSid }, 15000);
          await refreshPresence(true);
        } catch (_) {
          kickBtn.disabled = false; kickBtn.textContent = "طرد"; delete kickBtn.dataset.armed;
        }
        return;
      }
      const editBtn = ev.target.closest("[data-edit-user]");
      if (editBtn) {
        const u = editBtn.getAttribute("data-edit-user");
        editingUser = editingUser === u ? "" : u;
        renderUsersList(usersCache || []);
        if (editingUser) {
          const inp = presencePanel.querySelector("[data-edit-username]");
          if (inp) { inp.scrollIntoView({ block: "nearest" }); inp.focus(); }
        }
        return;
      }
      if (ev.target.closest("[data-cancel-edit]")) {
        editingUser = "";
        renderUsersList(usersCache || []);
        return;
      }
      const saveBtn = ev.target.closest("[data-save-user]");
      if (saveBtn) {
        const targetUser = saveBtn.getAttribute("data-save-user");
        const uInp = presencePanel.querySelector("[data-edit-username]");
        const pInp = presencePanel.querySelector("[data-edit-pass]");
        const newUser = ((uInp && uInp.value) || "").trim().toLowerCase();
        const newPass = (pInp && pInp.value) || "";
        const userChanged = newUser && newUser !== targetUser;
        if (!userChanged && !newPass) { setAdminToast("غيّر اسم المستخدم أو اكتب كلمة مرور جديدة.", true); return; }
        if (userChanged && !/^[a-z0-9._-]{2,40}$/.test(newUser)) { setAdminToast("اسم المستخدم: حروف إنجليزية أو أرقام فقط (حرفان على الأقل).", true); return; }
        if (newPass && newPass.length < 4) { setAdminToast("كلمة المرور يجب أن تكون 4 أحرف على الأقل.", true); return; }
        saveBtn.disabled = true; saveBtn.textContent = "…";
        try {
          const params = { op: "updateUser", targetUser };
          if (userChanged) params.newUser = newUser;
          if (newPass) params.newPassHash = await sha256Hex(newPass);
          const res = await window.__opmGatewayAuthCall(params, 20000);
          if (!res || res.status !== "ok") {
            setAdminToast((res?.errors?.[0]?.message) || "تعذر حفظ التعديلات.", true);
            saveBtn.disabled = false; saveBtn.textContent = "حفظ";
            return;
          }
          removeFastCache(targetUser);
          if (res.token && targetUser === loginUser) {
            authToken = res.token;
            loginUser = res.user;
            persistSession(true);
          }
          editingUser = "";
          await loadAdminUsers(true);
          setAdminToast("تم حفظ التعديلات بنجاح ✓", false);
        } catch (_) {
          setAdminToast("تعذر الاتصال بالبوابة.", true);
          saveBtn.disabled = false; saveBtn.textContent = "حفظ";
        }
        return;
      }
      const togBtn = ev.target.closest("[data-toggle-user]");
      if (togBtn) {
        const targetUser = togBtn.getAttribute("data-toggle-user");
        const nextDisabled = togBtn.getAttribute("data-next-disabled");
        togBtn.disabled = true; togBtn.textContent = "…";
        try {
          const res = await window.__opmGatewayAuthCall({ op: "updateUser", targetUser, disabled: nextDisabled }, 15000);
          if (!res || res.status !== "ok") {
            setAdminToast((res?.errors?.[0]?.message) || "تعذر تحديث حالة الحساب.", true);
            togBtn.disabled = false;
            return;
          }
          removeFastCache(targetUser);
          await loadAdminUsers(true);
          setAdminToast(nextDisabled === "1" ? "تم إيقاف الحساب ✓" : "تم تفعيل الحساب ✓", false);
        } catch (_) {
          setAdminToast("تعذر الاتصال بالبوابة.", true);
          togBtn.disabled = false;
        }
      }
    });

    document.body.appendChild(presencePanel);
    return presencePanel;
  }

  function renderPresenceList(data) {
    if (!presencePanel || adminTab !== "online") return;
    const body = presencePanel.querySelector(".opm-pres-body");
    const sessions = Array.isArray(data.sessions) ? data.sessions : [];
    if (!sessions.length) {
      body.innerHTML = '<div class="opm-pres-msg">لا يوجد متصلون حاليًا.</div>';
      return;
    }
    body.innerHTML = sessions.map(s => {
      const right = s.current
        ? '<span class="opm-pres-you">أنت</span>'
        : '<button type="button" class="opm-pres-kick" data-kick-sid="' + esc(s.sid) + '">طرد</button>';
      return '<div class="opm-pres-row"><div class="opm-pres-left"><span class="opm-pres-dot"></span>' +
             '<span class="opm-pres-nm">' + esc(s.name) + '</span>' +
             '<span class="opm-pres-tm">' + esc(fmtIdle(s.idleSec)) + '</span></div>' + right + '</div>';
    }).join("");
  }

  function renderUsersList(users) {
    if (!presencePanel || adminTab !== "users") return;
    const body = presencePanel.querySelector(".opm-pres-body");
    if (!users.length) {
      body.innerHTML = '<div class="opm-pres-msg">لا توجد حسابات.</div>';
      return;
    }
    body.innerHTML = users.map(u => {
      const dotCls = u.disabled ? "opm-pres-dot off" : "opm-pres-dot";
      const statusTxt = u.disabled ? "موقوف" : u.user;
      const toggleBtn = u.isAdmin ? "" :
        '<button type="button" class="' + (u.disabled ? "opm-pres-mini ok" : "opm-pres-kick") +
        '" data-toggle-user="' + esc(u.user) + '" data-next-disabled="' + (u.disabled ? "0" : "1") + '">' +
        (u.disabled ? "تفعيل" : "إيقاف") + "</button>";
      const editRow = editingUser === u.user
        ? '<div class="opm-pres-edit">' +
          '<div class="opm-pres-edit-row"><input type="text" class="opm-pres-in" data-edit-username value="' + esc(u.user) + '" placeholder="اسم المستخدم"></div>' +
          '<div class="opm-pres-edit-row"><input type="password" class="opm-pres-in" data-edit-pass placeholder="كلمة مرور جديدة (اختياري)" autocomplete="new-password">' +
          '<button type="button" class="opm-pres-mini ok" data-save-user="' + esc(u.user) + '">حفظ</button>' +
          '<button type="button" class="opm-pres-mini" data-cancel-edit>✕</button></div></div>'
        : "";
      return '<div class="opm-pres-row"><div class="opm-pres-left"><span class="' + dotCls + '"></span>' +
             '<span class="opm-pres-nm">' + esc(u.name) + '</span>' +
             '<span class="opm-pres-tm">' + esc(statusTxt) + '</span></div>' +
             '<div class="opm-pres-acts"><button type="button" class="opm-pres-mini" data-edit-user="' + esc(u.user) + '">تعديل</button>' +
             toggleBtn + "</div></div>" + editRow;
    }).join("");
  }

  async function loadAdminUsers(force) {
    if (role !== "admin" || !authToken || typeof window.__opmGatewayAuthCall !== "function") return;
    if (!force && usersCache) { renderUsersList(usersCache); return; }
    if (presencePanel && adminTab === "users") {
      presencePanel.querySelector(".opm-pres-body").innerHTML = '<div class="opm-pres-msg">جارٍ تحميل الحسابات…</div>';
    }
    try {
      const res = await window.__opmGatewayAuthCall({ op: "listUsers" }, 18000);
      if (role !== "admin") return;
      if (!res || res.status !== "ok") {
        if (presencePanel && adminTab === "users") {
          presencePanel.querySelector(".opm-pres-body").innerHTML = '<div class="opm-pres-msg">تعذر تحميل الحسابات.</div>';
        }
        return;
      }
      usersCache = res.users || [];
      renderUsersList(usersCache);
    } catch (_) {
      if (presencePanel && adminTab === "users") {
        presencePanel.querySelector(".opm-pres-body").innerHTML = '<div class="opm-pres-msg">تعذر الاتصال بالبوابة.</div>';
      }
    }
  }

  async function refreshPresence(manual) {
    if (role !== "admin" || !authToken || presenceLoading || typeof window.__opmGatewayAuthCall !== "function") return;
    if (!manual && document.hidden) return;
    presenceLoading = true;
    try {
      const res = await window.__opmGatewayAuthCall({ op: "activeUsers" }, 18000);
      if (role !== "admin") return;
      if (!res || res.status !== "ok") {
        if (presencePanel && adminTab === "online") {
          presencePanel.querySelector(".opm-pres-body").innerHTML = '<div class="opm-pres-msg">تعذر التحديث الآن.</div>';
        }
        return;
      }
      if (presenceBadge) presenceBadge.textContent = String(res.onlineCount || 1);
      if (presencePanel && adminTab === "online") renderPresenceList(res);
    } catch (_) {
      if (presenceOpen && presencePanel && adminTab === "online") {
        presencePanel.querySelector(".opm-pres-body").innerHTML = '<div class="opm-pres-msg">تعذر الاتصال بالبوابة.</div>';
      }
    } finally {
      presenceLoading = false;
    }
  }

  function schedulePresencePoll(delayMs) {
    clearTimeout(presenceTimer);
    if (role !== "admin" || !authToken) return;
    const wait = typeof delayMs === "number" ? delayMs : (presenceOpen && adminTab === "online" ? 12000 : 45000);
    presenceTimer = setTimeout(async () => {
      await refreshPresence(false);
      schedulePresencePoll();
    }, wait);
  }

  function mountAdminPresenceUI() {
    if (role !== "admin" || !userChip || presenceMounted) return;
    presenceMounted = true;
    ensurePresenceStyles();
    presenceBtn = document.createElement("button");
    presenceBtn.type = "button";
    presenceBtn.id = "opmAdminPresenceBtn";
    presenceBtn.className = "opm-pres-pill";
    presenceBtn.title = "المتصلون وإدارة الحسابات";
    presenceBtn.innerHTML = '<span class="opm-pres-dot" aria-hidden="true"></span><b id="opmAdminPresenceCount">1</b>';
    presenceBadge = presenceBtn.querySelector("#opmAdminPresenceCount");
    presenceBtn.addEventListener("click", ev => {
      ev.stopPropagation();
      const panel = ensurePresencePanel();
      presenceOpen = !presenceOpen;
      panel.hidden = !presenceOpen;
      if (presenceOpen) {
        if (adminTab === "users") loadAdminUsers(false);
        else refreshPresence(true);
        schedulePresencePoll(12000);
      } else {
        editingUser = "";
        schedulePresencePoll(45000);
      }
    });
    const outBtn = $("el-auth-logout");
    if (outBtn && outBtn.parentNode === userChip) userChip.insertBefore(presenceBtn, outBtn);
    else userChip.appendChild(presenceBtn);
    schedulePresencePoll(5000);
  }

  function unmountAdminPresenceUI() {
    clearTimeout(presenceTimer);
    presenceTimer = 0; presenceOpen = false; presenceMounted = false; usersCache = null; editingUser = ""; adminTab = "online";
    if (presenceBtn) { presenceBtn.remove(); presenceBtn = null; presenceBadge = null; }
    if (presencePanel) { presencePanel.remove(); presencePanel = null; }
  }

  document.addEventListener("click", ev => {
    if (!presenceOpen || !presencePanel) return;
    if (!presencePanel.contains(ev.target) && ev.target !== presenceBtn && !presenceBtn?.contains(ev.target)) {
      presenceOpen = false;
      presencePanel.hidden = true;
      editingUser = "";
      schedulePresencePoll(45000);
    }
  });

  document.addEventListener("opmAuthUnauthorized", ev => {
    if (!role) return;
    removeFastCache(loginUser);
    lockSession(ev.detail?.message || "انتهت الجلسة أو تم إنهاؤها من الإدارة. سجّل الدخول للمتابعة.", false);
  });

  form.addEventListener("submit", async ev => {
    ev.preventDefault();
    if (busy) return;
    try {
      const saved = JSON.parse(localStorage.getItem(ATTEMPTS_KEY) || "null");
      if (saved && Number.isFinite(saved.count) && Number.isFinite(saved.until)) attempts = saved;
    } catch (_) {}
    if (Date.now() < attempts.until) {
      showError("محاولات متكررة. حاول بعد " + Math.ceil((attempts.until - Date.now()) / 1000) + " ثانية.");
      return;
    }
    const u = userInput.value.trim().toLowerCase(), pw = passInput.value;
    if (!u || !pw) { showError("اكتب اسم المستخدم وكلمة المرور."); return; }
    busy = true;
    submitBtn.disabled = true;
    $("entry-submit-text").textContent = "جارٍ الدخول…";
    try {
      const passHash = await sha256Hex(pw);
      if (typeof window.__opmGatewayAuthCall !== "function") throw new Error("gateway_unavailable");

      // INSTANT 0ms PATH for returning verified devices: unlock UI immediately while fetching server token in parallel
      const fastMatch = await matchFastCache(u, passHash);
      const serverPromise = window.__opmGatewayAuthCall({ op: "login", user: u, passHash }, 25000);

      if (fastMatch) {
        attempts = { count: 0, until: 0 };
        saveAttempts();
        clearAlert();
        lastActive = Date.now();
        expiresAt = lastActive + MAX_SESSION_MS;
        window.__opmAuthPending = serverPromise.then(reply => {
          window.__opmAuthPending = null;
          if (!reply || reply.status !== "ok" || !reply.token || !Object.prototype.hasOwnProperty.call(ROLE_META, reply.role || reply.user)) {
            removeFastCache(u);
            if (role) lockSession((reply?.errors?.[0]?.message) || "تم تغيير بيانات الدخول أو إيقاف الحساب. سجّل الدخول مرة أخرى.", false);
            return;
          }
          authToken = reply.token;
          authSid = reply.sid || "";
          loginUser = reply.user;
          expiresAt = Number.isFinite(reply.expiresAt) ? reply.expiresAt : Date.now() + MAX_SESSION_MS;
          persistSession(true);
        }).catch(() => {
          window.__opmAuthPending = null;
          if (role && !authToken) lockSession("تعذر تأكيد الجلسة مع البوابة. تأكد من الإنترنت وحاول مرة أخرى.", false);
        });
        unlockUI(fastMatch.role, u, fastMatch.name, pw, false);
        return;
      }

      // First-time device login: await server verification, then save salted fast-cache for instant future logins
      const reply = await serverPromise;
      const resolvedRole = reply && (reply.role || reply.user);
      if (!reply || reply.status !== "ok" || !reply.token || !Object.prototype.hasOwnProperty.call(ROLE_META, resolvedRole)) {
        const reason = reply?.gw?.reasonCode || reply?.errors?.[0]?.reason || "";
        if (reason === "rate_limited") {
          const waitSec = Number(reply?.gw?.retryAfter) || 60;
          attempts = { count: 0, until: Date.now() + waitSec * 1000 };
          saveAttempts();
          showError(reply?.errors?.[0]?.message || "محاولات متكررة. انتظر دقيقة قبل المحاولة مرة أخرى.");
        } else {
          attempts = { count: (attempts.count || 0) + 1, until: 0 };
          if (attempts.count >= 5) attempts = { count: 0, until: Date.now() + 60000 };
          saveAttempts();
          showError(reply?.errors?.[0]?.message || "اسم المستخدم أو كلمة المرور غير صحيح.");
        }
        return;
      }
      attempts = { count: 0, until: 0 };
      saveAttempts();
      clearAlert();
      authToken = reply.token;
      authSid = reply.sid || "";
      lastActive = Date.now();
      expiresAt = Number.isFinite(reply.expiresAt) ? reply.expiresAt : lastActive + MAX_SESSION_MS;
      saveFastCache(reply.user, passHash, { role: resolvedRole, name: reply.name, region: reply.region });
      unlockUI(resolvedRole, reply.user, reply.name, pw, false);
      persistSession(true);
    } catch (err) {
      showError(err && err.message === "crypto unavailable"
        ? "تعذر التحقق في هذا المتصفح. افتح الملف في إصدار حديث من Chrome أو Edge."
        : "تعذر الاتصال بالبوابة للتحقق من الدخول. تأكد من الإنترنت وحاول مرة أخرى.");
    } finally {
      busy = false;
      submitBtn.disabled = false;
      $("entry-submit-text").textContent = "دخول إلى النظام";
    }
  });

  userInput.addEventListener("input", () => { clearAlert(); prewarmGateway(); });
  passInput.addEventListener("input", () => { clearAlert(); prewarmGateway(); });
  $("el-auth-toggle-pass").addEventListener("click", function () {
    const isPass = passInput.type === "password";
    passInput.type = isPass ? "text" : "password";
    this.setAttribute("aria-pressed", String(isPass));
    this.setAttribute("aria-label", isPass ? "إخفاء كلمة المرور" : "إظهار كلمة المرور");
  });
  $("el-auth-logout").addEventListener("click", () => lockSession("تم تسجيل الخروج.", true));

  for (const evt of ["pointerdown", "keydown", "touchstart", "wheel"]) {
    document.addEventListener(evt, e => {
      if (e.isTrusted && !checkExpiry() && role) {
        lastActive = Date.now();
        persistSession(false);
      }
    }, { capture: true, passive: true });
  }
  setInterval(checkExpiry, 15000);
  document.addEventListener("visibilitychange", () => {
    overlay.dataset.paused = String(document.hidden);
    if (role) persistSession(true);
    checkExpiry();
  });

  window.addEventListener("click", ev => {
    if (!role || role === "admin") return;
    if (role === "qc" && ev.target.closest?.("[data-dashboard-tab],.initiative-choice,#ckuBtn,#mfPageShortcut,#auroraCommandTrigger")) {
      ev.preventDefault(); ev.stopImmediatePropagation(); window.OPM_QNS_UI?.open(); return;
    }
    const btn = ev.target.closest?.("#regionalSwitcher [data-region],#initiativeSwitcher [data-region]");
    if (btn && btn.dataset.region !== roleRegion()) {
      ev.preventDefault(); ev.stopImmediatePropagation(); applyRoleScope();
    }
  }, true);

  let rafQueued = false;
  function queueScope() {
    if (role && !rafQueued) {
      rafQueued = true;
      requestAnimationFrame(() => { rafQueued = false; applyRoleScope(); });
    }
  }
  new MutationObserver(() => { if (role !== "admin" && !switching) queueScope(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ["data-dashboard-region"] });
  for (const evt of ["dataUpdated", "referenceWorkforceUpdated", "dashboardRegionChanged"]) {
    document.addEventListener(evt, queueScope);
  }
  document.addEventListener("click", ev => { if (ev.target.closest?.(".initiative-choice,[data-dashboard-tab]")) queueScope(); });
  new MutationObserver(() => { if (!role) makeBackgroundInert(); }).observe(document.body, { childList: true });

  overlay.addEventListener("keydown", ev => {
    if (ev.key !== "Tab") return;
    const focusables = [...overlay.querySelectorAll("button,input,summary,select,textarea,a[href],[tabindex]:not([tabindex='-1'])")]
      .filter(el => {
        const det = el.closest("details:not([open])");
        return !el.disabled && el.getClientRects().length && (!det || el === det.querySelector("summary"));
      });
    const first = focusables[0], last = focusables[focusables.length - 1];
    if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus({ preventScroll: true }); }
    else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus({ preventScroll: true }); }
  });

  const rememberCb = $("entry-remember-user"), REM_KEY = "opm:remembered-username";
  try { const u = localStorage.getItem(REM_KEY); if (u) { userInput.value = u; rememberCb.checked = true; } } catch (_) {}
  function saveRemembered() {
    try { rememberCb.checked ? localStorage.setItem(REM_KEY, userInput.value.trim()) : localStorage.removeItem(REM_KEY); } catch (_) {}
  }
  rememberCb.addEventListener("change", saveRemembered);
  userInput.addEventListener("change", saveRemembered);

  document.querySelectorAll("[data-entry-help]").forEach(btn => btn.addEventListener("click", () => {
    const box = $("entry-help-text");
    const show = box.hidden || box.dataset.topic !== btn.dataset.entryHelp;
    box.hidden = !show;
    box.dataset.topic = btn.dataset.entryHelp;
    box.textContent = btn.dataset.entryHelp === "help"
      ? "استخدم اسم المستخدم وكلمة المرور المخصصين لموقعك. يتم التحقق عبر البوابة الآمنة. يمكنك إظهار كلمة المرور من رمز العين."
      : "يُحفظ اسم المستخدم فقط عند اختيار تذكّره. لا تُحفظ كلمة المرور أبدًا. تُقفل الجلسة بعد 15 دقيقة من عدم النشاط.";
    document.querySelectorAll("[data-entry-help]").forEach(b => b.setAttribute("aria-expanded", String(show && b === btn)));
  }));

  window.addEventListener("pagehide", () => { if (role) { persistSession(true); sendTabBye(); } });
  restoreStoredSession();
}();
