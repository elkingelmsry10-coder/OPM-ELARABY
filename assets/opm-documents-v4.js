/* OPM documents V6 (with live Employee Directory bridge): background pre-warm after login, instant reveal, explicit recovery. */
(() => {
  'use strict';
  const DEFAULT_URL = 'https://script.google.com/macros/s/AKfycbzy_wtlkMbpC35KxVLP7ZvNOwjbvMj93KjcumkkVXUQK95m9p69KySu03gjkTAW6agr/exec';
  const $ = id => document.getElementById(id);
  function init() {
    const panel = $('medicalFilesPanel'), frame = $('odFrame'), box = $('odContainer');
    if (!panel || !frame || !box) return;
    const root = document.documentElement;
    let tab = 'docs', token = '', timer = 0, remote = null, remoteOrigin = '', mounted = false;
    let phase = 'idle', syncPending = false, warmTimer = 0, idleHandle = 0;
    const locked = () => root.classList.contains('el-auth-locked') || root.classList.contains('el-auth-resuming');
    const theme = () => root.dataset.theme === 'dark' ? 'dark' : 'light';
    const endpoint = () => window.OPM_DOCUMENTS_URL || DEFAULT_URL;

    // Ensure branded loading skeleton exists inside #odContainer
    let skeleton = $('odSkeleton');
    if (!skeleton) {
      skeleton = document.createElement('div');
      skeleton.id = 'odSkeleton';
      skeleton.className = 'od-skeleton';
      skeleton.setAttribute('aria-hidden', 'true');
      skeleton.innerHTML =
        '<div class="od-sk-hero">' +
          '<div class="od-sk-line od-sk-title"></div>' +
          '<div class="od-sk-line od-sk-sub"></div>' +
        '</div>' +
        '<div class="od-sk-search"></div>' +
        '<div class="od-sk-grid">' +
          '<div class="od-sk-card"></div><div class="od-sk-card"></div>' +
          '<div class="od-sk-card"></div><div class="od-sk-card"></div>' +
        '</div>' +
        '<div class="od-sk-caption"><span class="od-sk-spinner"></span><span id="odSkText">جارٍ تجهيز منظومة مستندات الموظفين…</span></div>';
      frame.before(skeleton);
    }

    function state(text, value) {
      phase = value;
      const st = $('odState');
      if (st) { st.textContent = text; st.dataset.state = value; }
      const skText = $('odSkText');
      if (skText && value === 'loading') skText.textContent = text;
      frame.setAttribute('aria-busy', String(value === 'loading'));
      box.dataset.phase = value;
    }

    function cancelWarm() {
      clearTimeout(warmTimer); warmTimer = 0;
      if (idleHandle && typeof cancelIdleCallback === 'function') {
        cancelIdleCallback(idleHandle); idleHandle = 0;
      }
    }

    function reset() {
      clearTimeout(timer); cancelWarm(); token = ''; remote = null; remoteOrigin = '';
      if (mounted) { frame.removeAttribute('src'); mounted = false; }
      state('جاهز لفتح مستندات الموظفين', 'idle');
    }

    function allowed() {
      return !locked() && !document.hidden && !panel.hidden && panel.getClientRects().length > 0 && tab === 'docs';
    }

    function start(warm = false) {
      if (mounted || locked() || document.hidden) return;
      if (!allowed() && !(warm && tab === 'docs')) return;
      cancelWarm();
      let u;
      try {
        u = new URL(endpoint());
        if (u.protocol !== 'https:' || u.hostname !== 'script.google.com' || !/^\/macros\/s\/[\w-]+\/exec$/.test(u.pathname)) throw Error();
      } catch (_) { state('رابط المستندات غير صحيح', 'error'); return; }
      const bytes = new Uint8Array(16); crypto.getRandomValues(bytes);
      token = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
      u.searchParams.set('embed', '1'); u.searchParams.set('theme', theme());
      u.searchParams.set('parent', location.protocol === 'file:' ? 'null' : location.origin);
      u.searchParams.set('token', token);
      mounted = true;
      state(warm && !allowed() ? 'جارٍ التجهيز المسبق في الخلفية…' : 'جارٍ فتح مستندات الموظفين…', 'loading');
      frame.src = u.href;
      timer = setTimeout(() => {
        if (mounted && !remote) state('لم يصل تأكيد جاهزية الواجهة؛ يمكنك إعادة المحاولة', 'unconfirmed');
      }, 22000);
    }

    // Automatically pre-warm the Documents iframe shortly after authentication so opening the tab is instant (0ms).
    function scheduleAutoWarm(delayMs = 1200) {
      if (mounted || locked() || document.hidden || warmTimer || idleHandle) return;
      warmTimer = setTimeout(() => {
        warmTimer = 0;
        if (mounted || locked() || document.hidden) return;
        if (typeof requestIdleCallback === 'function') {
          idleHandle = requestIdleCallback(() => { idleHandle = 0; start(true); }, { timeout: 2500 });
        } else {
          start(true);
        }
      }, delayMs);
    }

    function send(type, detail = {}) {
      if (remote && remoteOrigin && token) {
        try { remote.postMessage({type, token, ...detail}, remoteOrigin); } catch (_) {}
      }
    }

    function sync() {
      if (locked()) { if (mounted) reset(); return; }
      if (allowed()) start(false);
      else if (!mounted) scheduleAutoWarm(1200);
      // Hiding a tab must not discard its frame, search, previews or results.
      send('opm-doc-visibility', {visible: allowed()});
    }

    function schedule() {
      if (syncPending) return;
      syncPending = true;
      requestAnimationFrame(() => { syncPending = false; sync(); });
    }

    function switchTab(next) {
      tab = next;
      $('odDocsTab').setAttribute('aria-pressed', String(next === 'docs'));
      $('odLegacyTab').setAttribute('aria-pressed', String(next === 'legacy'));
      box.hidden = next !== 'docs';
      $('odLegacyHeading').hidden = next !== 'legacy'; $('mfLegacy').hidden = next !== 'legacy';
      sync();
    }

    $('odDocsTab').onclick = () => switchTab('docs');
    $('odLegacyTab').onclick = () => switchTab('legacy');
    $('odReload').onclick = () => { reset(); start(false); };



    const expand = document.createElement('button');
    expand.type = 'button'; expand.id = 'odExpand'; expand.className = 'od-tool-btn';
    expand.textContent = '⤢ توسيع العرض';
    expand.setAttribute('aria-pressed', 'false');
    expand.onclick = () => {
      const wide = box.classList.toggle('od-expanded');
      expand.textContent = wide ? '⤡ تصغير العرض' : '⤢ توسيع العرض';
      expand.setAttribute('aria-pressed', String(wide));
    };
    $('odReload').before(expand);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && box.classList.contains('od-expanded')) expand.click(); });


    // Bridge OPM workforce directory to the embedded Documents iframe over verified postMessage
    let lastRequestedSaps = [];
    function normSap(v) {
      if (typeof window.__opmNormalizeId === 'function') return window.__opmNormalizeId(v);
      return String(v ?? '').replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c))
        .replace(/[۰-۹]/g, c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c))
        .replace(/[\s'\u200e\u200f\uFEFF]/g, '').replace(/\.0+$/, '').replace(/^0+(?=\d)/, '');
    }
    function cleanVal(v) {
      const s = String(v ?? '').replace(/[\u200e\u200f\uFEFF]/g, '').replace(/\s+/g, ' ').trim();
      return /^(?:0+|—|-|غير مسجل|غير محدد|null|undefined|nan)?$/i.test(s) ? '' : s;
    }
    function resolveEmployee(rawSap) {
      const sap = normSap(rawSap);
      if (!sap) return null;
      let ref = null;
      try {
        if (typeof window.__referencePersonByIds === 'function') {
          ref = window.__referencePersonByIds(sap, '', '') || null;
        }
      } catch (_) {}
      if (!ref && window.__REFERENCE_BY_SAP && Array.isArray(window.__REFERENCE_BY_SAP[sap]) && window.__REFERENCE_BY_SAP[sap].length) {
        ref = window.__REFERENCE_BY_SAP[sap][0];
      }
      let master = null;
      const list = window.__ALL_DATA_MASTER;
      if ((!ref || !cleanVal(ref.name)) && Array.isArray(list)) {
        for (let i = 0; i < list.length; i++) {
          const r = list[i];
          if (r && normSap(r.sap ?? r.SAP) === sap) { master = r; break; }
        }
      }
      const src = ref || master;
      if (!src) return null;
      let orgExtra = {};
      try {
        if (typeof window.__opmReferenceOrg === 'function') orgExtra = window.__opmReferenceOrg(src) || {};
      } catch (_) {}
      const pick = (...vals) => { for (const x of vals) { const c = cleanVal(x); if (c) return c; } return ''; };
      const name = pick(ref?.name, master?.name, src?.['الاسم']);
      const job = pick(ref?.job, ref?.jobAr, master?.jobAr, master?.job, src?.['الوظيفة']);
      const department = pick(ref?.department, master?.department, src?.['الإدارة'], src?.['الادارة']);
      const workplace = pick(ref?.workplace, master?.workplace, src?.['موقع العمل'], src?.['الموقع']);
      const building = pick(ref?.building, master?.building, src?.['المبنى'], src?.['المبني']);
      const group = pick(ref?.group, master?.group, src?.['المجموعة']);
      const section = pick(orgExtra.section, ref?.section, master?.section);
      const status = pick(ref?.status, master?.empStatus, master?.status);
      if (!name && !job && !department && !workplace) return null;
      return { sap, name, job, department, workplace, building, group, section, status };
    }
    function replyPeople(saps) {
      if (!Array.isArray(saps) || !saps.length) return;
      const uniq = [...new Set(saps.map(s => String(s || '').trim()).filter(Boolean))].slice(0, 500);
      lastRequestedSaps = uniq;
      const people = {};
      for (const s of uniq) {
        const info = resolveEmployee(s);
        if (info) people[s] = info;
      }
      send('opm-doc-people', { people });
    }

    // Bind the first allowed-origin sender with this frame's unpredictable token.
    window.addEventListener('message', e => {
      if (!mounted || !token || !e.data || e.data.token !== token || !e.source) return;
      let host; try { host = new URL(e.origin).hostname; } catch (_) { return; }
      if (host !== 'script.google.com' && host !== 'script.googleusercontent.com' && !host.endsWith('.googleusercontent.com')) return;
      if (e.data.type === 'opm-doc-ready') {
        if (remote && remote !== e.source) return;
        remote = e.source; remoteOrigin = e.origin; clearTimeout(timer);
        state('واجهة المستندات جاهزة', 'ready');
        send('opm-doc-theme', {theme: theme()}); send('opm-doc-visibility', {visible: allowed()});
        if (lastRequestedSaps.length) replyPeople(lastRequestedSaps);
        return;
      }
      if (e.data.type === 'opm-doc-lookup-people') {
        if (remote && remote !== e.source) return;
        if (!remote) { remote = e.source; remoteOrigin = e.origin; }
        replyPeople(e.data.saps);
      }
    });
    for (const evName of ['referenceWorkforceUpdated', 'lookupUpdated']) {
      document.addEventListener(evName, () => {
        if (remote && lastRequestedSaps.length) replyPeople(lastRequestedSaps);
      });
    }

    frame.addEventListener('load', () => {
      if (mounted && !remote && phase === 'loading') {
        const st = $('odState');
        if (st) st.textContent = 'جارٍ تفعيل واجهة المستندات…';
        const skText = $('odSkText');
        if (skText) skText.textContent = 'جارٍ تفعيل واجهة المستندات…';
      }
    });

    document.addEventListener('elAuthStateChanged', e => {
      if (e.detail?.locked) reset();
      else { schedule(); scheduleAutoWarm(900); }
    });

    // Immediate 0ms pre-warm on hover/focus of the Medical Files nav button
    function prepare(event) {
      if (!event.target.closest?.('#mfPageShortcut,[data-dashboard-tab="medicalFiles"]') || mounted || locked()) return;
      start(true);
    }
    document.addEventListener('pointerover', prepare, {passive: true});
    document.addEventListener('focusin', prepare);
    document.addEventListener('dashboardTabChanged', schedule);
    document.addEventListener('visibilitychange', schedule);
    new MutationObserver(() => { schedule(); send('opm-doc-theme', {theme: theme()}); })
      .observe(root, {attributes: true, attributeFilter: ['class', 'data-theme']});
    new MutationObserver(schedule).observe(panel, {attributes: true, attributeFilter: ['hidden', 'class', 'style']});
    window.addEventListener('pagehide', e => { if (!e.persisted) reset(); });
    window.addEventListener('pageshow', schedule);

    switchTab('docs');
    if (!locked()) scheduleAutoWarm(1200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once: true}); else init();
})();