(() => {
  "use strict";
  if (window.__OPM_CHAT_V1__) return;
  window.__OPM_CHAT_V1__ = true;

  const POLL_MS = 6500;
  let pollTimer = 0;
  let inFlight = false;
  let sending = false;
  let room = "all"; // "all" = public team room, or "<username>" = private DM
  let latestId = 0;
  let lastRead = 0;
  let unreadBadge = 0;
  let users = [];
  let messages = [];

  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const myRole = () => String(document.documentElement.dataset.elAuthRole || "").toLowerCase();
  const isLocked = () => document.documentElement.classList.contains("el-auth-locked") || !myRole() || !window.__opmAuthToken?.();
  const isOpen = () => { const ov = document.getElementById("opmChatOverlay"); return Boolean(ov && !ov.hidden); };

  function fmtTime(ms) {
    if (!ms) return "";
    try {
      return new Intl.DateTimeFormat("ar-EG", { hour: "numeric", minute: "2-digit" }).format(new Date(ms));
    } catch { return ""; }
  }

  async function apiCall(op, params = {}) {
    const base = String(window.OPM_GATEWAY_URL || window.OPM_CONFIG?.gateway || "");
    const tok = window.__opmAuthToken?.() || "";
    if (!base || !tok) throw new Error("not_authenticated");
    const u = new URL(base);
    u.searchParams.set("op", op);
    u.searchParams.set("token", tok);
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== "") u.searchParams.set(k, String(v));
    }
    u.searchParams.set("_t", String(Date.now()));
    const ctl = new AbortController();
    const tm = setTimeout(() => ctl.abort(), 12000);
    try {
      const res = await fetch(u.href, { method: "GET", redirect: "follow", cache: "no-store", signal: ctl.signal });
      if (!res.ok) throw new Error("HTTP " + res.status);
      return await res.json();
    } finally {
      clearTimeout(tm);
    }
  }

  function updateFabBadge(count) {
    unreadBadge = Math.max(0, Number(count) || 0);
    const b = document.getElementById("opmChatFabBadge");
    if (!b) return;
    b.hidden = unreadBadge <= 0;
    b.textContent = unreadBadge > 99 ? "99+" : String(unreadBadge);
  }

  function roomMessages(target) {
    const me = myRole();
    return messages.filter(m => {
      if (!m) return false;
      if (target === "all") return m.to === "all";
      return (m.from === me && m.to === target) || (m.from === target && m.to === me);
    });
  }

  function unreadFor(target) {
    const me = myRole();
    return roomMessages(target).filter(m => (Number(m.id) || 0) > lastRead && m.from !== me).length;
  }

  function renderSidebar() {
    const side = document.getElementById("opmChatSide");
    if (!side) return;
    const me = myRole();
    const teamUnread = unreadFor("all");
    const peers = users.filter(u => u.user !== me);
    side.innerHTML =
      '<div class="opm-chat-sec-lbl">الغرفة العامة</div>' +
      '<button type="button" class="opm-chat-peer' + (room === "all" ? " active" : "") + '" data-chat-room="all">' +
        '<span>👥</span><span class="opm-chat-peer-name">غرفة الفريق (الكل)</span>' +
        (teamUnread ? '<span class="opm-chat-peer-cnt">' + teamUnread + "</span>" : "") +
      "</button>" +
      '<div class="opm-chat-sec-lbl">رسائل خاصة (' + peers.length + ")</div>" +
      peers.map(u => {
        const cnt = unreadFor(u.user);
        return '<button type="button" class="opm-chat-peer' + (room === u.user ? " active" : "") + '" data-chat-room="' + esc(u.user) + '">' +
          '<span class="opm-chat-dot' + (u.online ? " on" : "") + '" title="' + (u.online ? "متصل الآن" : "غير متصل") + '"></span>' +
          '<span class="opm-chat-peer-name">' + esc(u.name || u.user) + "</span>" +
          (cnt ? '<span class="opm-chat-peer-cnt">' + cnt + "</span>" : "") +
        "</button>";
      }).join("");
  }

  function renderMessages(autoScroll = true) {
    const box = document.getElementById("opmChatMsgs");
    const bar = document.getElementById("opmChatRoomBar");
    if (!box || !bar) return;
    const me = myRole();
    if (room === "all") {
      bar.innerHTML = "<span>👥 غرفة الفريق العامة</span><small>مرئية لجميع الحسابات المسجّلة</small>";
    } else {
      const peer = users.find(u => u.user === room);
      bar.innerHTML = "<span>🔒 " + esc(peer?.name || room) + "</span><small>" + (peer?.online ? "متصل الآن" : "محادثة خاصة سرّية") + "</small>";
    }
    const list = roomMessages(room);
    if (!list.length) {
      box.innerHTML = '<div class="opm-chat-empty">لا توجد رسائل هنا بعد — اكتب أول رسالة للبدء.</div>';
      return;
    }
    box.innerHTML = list.map(m => {
      const mine = m.from === me;
      return '<div class="opm-chat-bubble' + (mine ? " mine" : "") + '">' +
        '<div class="opm-chat-meta"><span>' + esc(mine ? "أنت" : (m.fromName || m.from)) + "</span><span>" + esc(fmtTime(m.at)) + "</span></div>" +
        esc(m.text) +
      "</div>";
    }).join("");
    if (autoScroll) box.scrollTop = box.scrollHeight;
  }

  function setStatus(msg) {
    const el = document.getElementById("opmChatStatus");
    if (el) el.textContent = msg || "";
  }

  async function pull(forceFull = false) {
    if (inFlight || isLocked() || !isOpen() || document.hidden || navigator.onLine === false) return;
    inFlight = true;
    try {
      const r = await apiCall("chatList", { sinceId: forceFull ? 0 : latestId });
      if (!r || r.status !== "ok") {
        setStatus("الشات يحتاج تحديث بوابة جوجل لنسخة v6.1.5 ليعمل.");
        return;
      }
      setStatus("");
      if (Array.isArray(r.users)) users = r.users;
      if (Number.isFinite(r.lastRead)) lastRead = Math.max(lastRead, r.lastRead);
      if (!r.unchanged && Array.isArray(r.messages)) {
        messages = r.messages;
        latestId = Number(r.latestId) || latestId;
        renderMessages(true);
      } else if (forceFull) {
        renderMessages(true);
      }
      renderSidebar();
      if (latestId > lastRead) {
        lastRead = latestId;
        updateFabBadge(0);
        apiCall("chatRead", { lastId: latestId }).catch(() => {});
      } else {
        updateFabBadge(0);
      }
    } catch {
      if (isOpen()) setStatus("تعذّر تحديث الرسائل مؤقتاً — سيعاد تلقائياً.");
    } finally {
      inFlight = false;
    }
  }

  function stopPolling() {
    if (pollTimer) { clearInterval(pollTimer); pollTimer = 0; }
  }

  function startPolling() {
    stopPolling();
    pollTimer = setInterval(() => {
      if (isOpen() && !document.hidden && !isLocked()) pull(false);
    }, POLL_MS);
  }

  function closeChat() {
    stopPolling();
    const ov = document.getElementById("opmChatOverlay");
    if (ov) ov.hidden = true;
  }

  async function sendCurrent() {
    if (sending || isLocked()) return;
    const inp = document.getElementById("opmChatInput");
    const btn = document.getElementById("opmChatSend");
    if (!inp) return;
    const text = inp.value.trim();
    if (!text) return;
    sending = true;
    if (btn) btn.disabled = true;
    setStatus("");
    try {
      const r = await apiCall("chatSend", { to: room, text });
      if (!r || r.status !== "ok") {
        setStatus(r?.errors?.[0]?.message || "تعذّر إرسال الرسالة.");
        return;
      }
      inp.value = "";
      if (Array.isArray(r.messages)) messages = r.messages;
      latestId = Number(r.latestId) || latestId;
      lastRead = latestId;
      renderSidebar();
      renderMessages(true);
      updateFabBadge(0);
    } catch {
      setStatus("تعذّر الإرسال — تأكد من الاتصال بالإنترنت.");
    } finally {
      sending = false;
      if (btn) btn.disabled = false;
      inp.focus();
    }
  }

  function openChat() {
    if (isLocked()) return;
    let ov = document.getElementById("opmChatOverlay");
    if (!ov) {
      ov = document.createElement("div");
      ov.id = "opmChatOverlay";
      ov.setAttribute("role", "dialog");
      ov.setAttribute("aria-modal", "true");
      ov.setAttribute("aria-label", "محادثات فريق العمل");
      ov.innerHTML =
        '<div class="opm-chat-modal">' +
          '<header class="opm-chat-head">' +
            '<div><h3>💬 محادثات الفريق</h3><small>غرفة عامة + رسائل خاصة مؤمّنة بين الحسابات</small></div>' +
            '<div class="opm-chat-head-acts">' +
              '<button type="button" class="opm-chat-hbtn" id="opmChatRefresh" title="تحديث الآن">↻ تحديث</button>' +
              '<button type="button" class="opm-chat-hbtn close" id="opmChatClose" aria-label="إغلاق">✕</button>' +
            "</div>" +
          "</header>" +
          '<div class="opm-chat-body">' +
            '<aside class="opm-chat-side" id="opmChatSide"></aside>' +
            '<section class="opm-chat-main">' +
              '<div class="opm-chat-room-bar" id="opmChatRoomBar"></div>' +
              '<div class="opm-chat-msgs" id="opmChatMsgs"><div class="opm-chat-empty">جارٍ تحميل المحادثات…</div></div>' +
              '<div class="opm-chat-status" id="opmChatStatus" role="status"></div>' +
              '<form class="opm-chat-form" id="opmChatForm">' +
                '<textarea id="opmChatInput" rows="1" maxlength="450" placeholder="اكتب رسالتك هنا… (Enter للإرسال)"></textarea>' +
                '<button type="submit" class="opm-chat-send" id="opmChatSend">إرسال</button>' +
              "</form>" +
            "</section>" +
          "</div>" +
        "</div>";
      document.body.appendChild(ov);

      ov.addEventListener("click", e => { if (e.target === ov) closeChat(); });
      ov.querySelector("#opmChatClose").addEventListener("click", closeChat);
      ov.querySelector("#opmChatRefresh").addEventListener("click", () => pull(true));
      ov.querySelector("#opmChatSide").addEventListener("click", e => {
        const b = e.target.closest("[data-chat-room]");
        if (!b) return;
        room = b.dataset.chatRoom || "all";
        renderSidebar();
        renderMessages(true);
      });
      ov.querySelector("#opmChatForm").addEventListener("submit", e => { e.preventDefault(); sendCurrent(); });
      ov.querySelector("#opmChatInput").addEventListener("keydown", e => {
        if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendCurrent(); }
      });
      ov.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); closeChat(); } });
    }
    ov.hidden = false;
    renderSidebar();
    pull(true);
    startPolling();
    setTimeout(() => document.getElementById("opmChatInput")?.focus(), 40);
  }

  function mountFab() {
    if (!document.body) return false;
    let btn = document.getElementById("opmChatFab");
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.id = "opmChatFab";
      btn.title = "محادثات الفريق (غرفة عامة ورسائل خاصة)";
      btn.setAttribute("aria-label", "فتح محادثات الفريق");
      btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg><span class="opm-cf-badge" id="opmChatFabBadge" hidden>0</span>';
      btn.addEventListener("click", openChat);
      document.body.appendChild(btn);
    }
    updateFabBadge(unreadBadge);
    return true;
  }

  // Zero-load unread updates piggybacked on existing Heartbeat (op=hb)
  window.addEventListener("opmChatHb", e => {
    const meta = e?.detail;
    if (!meta || isLocked()) return;
    if (!isOpen()) updateFabBadge(meta.unread || 0);
  });

  document.addEventListener("elAuthStateChanged", e => {
    if (e.detail?.locked || isLocked()) {
      closeChat();
      messages = []; users = []; latestId = 0; lastRead = 0; room = "all";
      updateFabBadge(0);
    } else {
      setTimeout(mountFab, 80);
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopPolling();
    else if (isOpen() && !isLocked()) { pull(false); startPolling(); }
  });

  window.OPM_CHAT = { open: openChat, close: closeChat };

  const boot = () => {
    if (!mountFab()) {
      const mo = new MutationObserver(() => { if (mountFab()) mo.disconnect(); });
      mo.observe(document.body, { childList: true, subtree: true });
    }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();
