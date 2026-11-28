(() => {
  "use strict";
  if (window.__OPM_UNIFIED_BAR_V1__) return;
  window.__OPM_UNIFIED_BAR_V1__ = true;

  const sources = [
    ["oncology", "الأورام"], ["chronic", "الأمراض المزمنة"], ["lab", "بيانات المعمل"],
    ["labRefs", "تسجيلات ومقارنة المعمل"], ["attendance", "الحضور"], ["reference", "البيانات المرجعية"],
    ["checkup", "الدوري والمبادرة والسمعيات"], ["clinical", "متابعة الفحوصات"]
  ];
  const labels = {
    idle: "بانتظار القراءة", loading: "جارٍ الفحص", ok: "متاح", failed: "تعذرت القراءة",
    stale: "تعذّر تأكيد أحدث بيانات", unavailable: "المصدر غير مكتمل"
  };
  const at = (time = Date.now()) => new Date(time).toLocaleTimeString("ar-EG", {
    hour: "2-digit", minute: "2-digit", timeZone: "Africa/Cairo"
  });
  const node = id => document.getElementById(id);
  const clean = value => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, 220);
  const permitted = () => !document.hidden && navigator.onLine !== false &&
    !document.documentElement.classList.contains("el-auth-locked");

  let bar, details, summary, count, dot, statusLine, update, paintPending = false;
  let manual = null, lastCheck = "", watchNote = "", watchSources = new Set(), watchProblems = new Set(), online = navigator.onLine !== false;
  const attempts = new Map();

  function legacyStatus(id, loaded) {
    const item = node(id), message = clean(item?.textContent);
    return {
      loaded, loading: !!item?.classList.contains("loading"),
      cached: /نسخة (?:محفوظة|محلية)|تحديث جديد/.test(message),
      error: item?.classList.contains("error") ? message : "", message
    };
  }
  const readStates = {
    oncology: () => legacyStatus("dualCancerStatus", !!window.__ALL_DATA_MASTER?.length),
    chronic: () => {
      const status = legacyStatus("dualChronicStatus", !!window.chronicIsLoaded?.() || !!window.chronicHasRows?.());
      const live = window.__chronicSheet?.state;
      return {...status, loading: status.loading || live?.loading, error: live?.error || status.error};
    },
    lab: () => window.__mohLab?.info?.(),
    labRefs: () => {
      const state = window.__labReviewModel?.sourceInfo?.();
      const lab = window.__mohLab?.info?.();
      return {
        ...state, loaded: !!state?.coherent, cached: state?.fromCache || lab?.cached,
        loading: state?.loading || lab?.loading,
        error: state?.error || lab?.error || state?.cohortError,
        missing: !state?.coherent && state?.referenceLoaded && !lab?.loading && !!lab?.error
      };
    },
    attendance: () => window.__ATTENDANCE_STATE__,
    reference: () => window.__LOOKUP_STATE__,
    checkup: () => {
      const sources = window.__CHECKUP_EXECUTION_STATE__;
      const workforce = window.__LOOKUP_STATE__;
      return {
        ...sources,
        loaded: !!sources?.loaded && !!window.__REFERENCE_WORKFORCE_READY__,
        loading: sources?.loading || workforce?.loading,
        cached: sources?.cached || workforce?.cached,
        error: sources?.error || workforce?.error
      };
    },
    clinical: () => window.__clinicalMOH?.info?.(),
    oncologyReference: () => {
      const state = window.__opmOncologyReference?.status?.();
      return {...state, loaded: !!state?.ready};
    },
    sapClock: () => window.__checkupSapClockState
  };

  function inspect(source, withWatch = false) {
    const data = readStates[source]?.() || {};
    const action = attempts.get(source);
    const error = clean(data.error || action?.error);
    const loading = !!(data.loading || action?.running);
    const watched = withWatch && watchSources.has(source);
    const delayed = withWatch && watchProblems.has(source);
    const complete = !!data.loaded;
    let status = "idle";
    let message = data.message || "لم يتم التحقق بعد";
    if (!online) {
      status = complete ? "stale" : "failed";
      message = "الاتصال منقطع" + (complete ? " · آخر نسخة مكتملة معروضة" : "");
    } else if (loading || watched) {
      status = "loading";
      message = "جارٍ التحقق من المصدر" + (complete ? " · البيانات المعروضة مكتملة" : "");
    } else if (error) {
      const transient = complete && (action?.failures || 0) < 2 && online;
      status = transient ? "loading" : complete ? "stale" : data.missing ? "unavailable" : "failed";
      message = transient ? "آخر قراءة مكتملة معروضة · جارٍ إعادة التحقق تلقائيًا" : error;
    } else if (delayed || data.pendingCheck) {
      const realStale = (action?.failures || 0) >= 2;
      status = !complete ? "unavailable" : realStale ? "stale" : "ok";
      message = !complete ? "بانتظار اكتمال القراءة الأولى" : realStale ? "التحقق مؤجل · تتم إعادة المحاولة تلقائيًا" : "البيانات متاحة";
    } else if (data.cached || data.fromCache) {
      const hadFailure = (action?.failures || 0) >= 2;
      status = hadFailure ? "stale" : "loading";
      message = hadFailure
        ? "تعذّر تأكيد أحدث نسخة؛ آخر قراءة مكتملة معروضة"
        : "آخر قراءة مكتملة معروضة · جارٍ تأكيد التحديثات";
    } else if (complete) {
      status = "ok";
      message = data.message || "البيانات متاحة";
    }
    return {complete, status, loading: online && (loading || watched),
      message: clean(message), time: action?.time || ""};
  }

  function state() {
    return Object.fromEntries(sources.map(([source]) => [source, inspect(source, true)]));
  }

  function paint() {
    if (!bar) return;
    const current = state();
    const values = Object.values(current);
    const complete = values.filter(item => item.complete).length;
    const failed = values.filter(item => ["failed", "unavailable"].includes(item.status)).length;
    const saved = values.filter(item => item.status === "stale").length;
    const warning = !online || !!watchNote || saved > 0;
    const activeChecks = values.filter(item => item.loading).length;
    const verifying = !!manual || activeChecks > 0;
    const total = sources.length;
    const description = [
      complete + " من " + total + " مصادر جاهزة للعرض",
      saved ? "تحتاج إعادة تحقق: " + saved : "",
      failed ? failed + " تعذرت قراءتها" : "",
      activeChecks ? activeChecks + " قيد التحقق" : manual ? "جارٍ التحقق" : ""
    ].filter(Boolean).join(" · ");
    const availabilityText = "معروض " + complete + "/" + total;
    if (count.textContent !== availabilityText) count.textContent = availabilityText;
    count.dataset.complete = String(complete === total);
    count.title = description;
    summary.setAttribute("aria-label", "تحديثات الموقع · " + description);
    dot.style.setProperty("--sync-progress", complete / total * 360 + "deg");
    dot.dataset.tone = failed && online ? "error" : warning ? "warning" : verifying ? "loading" : complete ? "ok" : "idle";
    dot.dataset.complete = String(complete === total && !warning && !verifying);
    dot.textContent = dot.dataset.complete === "true" ? "✓" : "";
    update.disabled = !!manual;
    update.dataset.busy = String(!!manual);
    update.querySelector(".opm-unified-update-text").textContent = manual ? "جارٍ الفحص" : "تحديث";
    const legacyNote = node("dualUpdateNotice");
    if (legacyNote) legacyNote.hidden = true;
    let latest = 0;
    for (const request of window.__opmGatewayRequests?.values() || []) {
      if (!request.retired && request.hash && request.endpoint === window.OPM_GATEWAY_URL && !request.checkFailed) {
        latest = Math.max(latest, Number(request.lastContentCheckedAt) || 0);
      }
    }
    const verifyingText = activeChecks ? "جارٍ التحقق · " + activeChecks : "جارٍ التحقق";
    const savedText = saved ? "تعذّر تأكيد تحديث " + saved + " مصادر" : "";
    const statusText = !online ? "الاتصال منقطع" : verifying ? verifyingText + (saved ? " · تنبيهات بالمصادر: " + saved : "") :
      savedText ? savedText : warning ? "التحقق مؤجل لبعض المصادر" :
      latest ? "آخر تحقق · " + at(latest) : lastCheck ? "آخر فحص · " + lastCheck :
      complete === total ? "" : "بانتظار المصادر";
    if (statusLine.textContent !== statusText) statusLine.textContent = statusText;
    statusLine.title = watchNote || statusLine.textContent;
    if (details.hidden) return;
    for (const [source] of sources) {
      const entry = details.querySelector('[data-source="' + source + '"]');
      const item = current[source], badge = entry.querySelector(".opm-detail-status");
      entry.dataset.available = String(item.complete);
      badge.dataset.status = item.status;
      badge.textContent = labels[item.status];
      const description = entry.querySelector(".opm-detail-description");
      description.textContent = item.message + (item.time ? " · " + item.time : "");
      entry.title = description.textContent;
    }
  }

  function schedulePaint() {
    if (!bar || paintPending) return;
    paintPending = true;
    requestAnimationFrame(() => { paintPending = false; paint(); });
  }

  const jobs = {
    attendance: plan => window.loadAttendanceFromSheet(true, plan),
    reference: plan => window.loadLookupSheet(true, plan),
    labComparison: plan => window.__opmRefreshLabGroup(plan),
    chronic: () => window.__opmRefreshChronicLive(),
    checkup: async plan => {
      const state = await window.loadCheckupSourceSheets(true, plan);
      return !!state?.loaded && !state.error && !state.cached;
    },
    clinical: async () => {
      const state = await window.__clinicalMOH.load(true);
      return !!state?.loaded && !state.error;
    },
    oncology: () => window.__opmRefreshOncologyLive(),
    oncologyReference: plan => window.__opmOncologyReference.refresh(true, plan),
    sapClock: plan => window.__checkupRefreshSapClock(true, plan)
  };
  const statusSources = key => key === "labComparison" ? ["lab", "labRefs"] : [key];
  const queue = [], flights = new Map();
  let active = 0, bootstrapTimer = 0, paused = false;

  function drain() {
    while (active < 5 && queue.length) {
      const job = queue.shift();
      const members = statusSources(job.key);
      if (!permitted()) {
        flights.delete(job.key);
        job.resolve(false);
        continue;
      }
      active++;
      for (const source of members) attempts.set(source, {...attempts.get(source), running: true, error: ""});
      schedulePaint();
      Promise.resolve().then(() => jobs[job.key](job.plan)).then(
        result => {
          job.success = result !== false && members.every(source => {
            const state = readStates[source]?.();
            return !!state?.loaded && !state.error && !state.cached && !state.fromCache;
          });
          // Execution data may be verified while the separate workforce read
          // is still pending. Its loader owns recovery of that dependency.
          if (job.key === "checkup") job.success = result === true;
        },
        error => { job.error = clean(error?.message || error); }
      ).finally(() => {
        for (const source of members) {
          const prior = attempts.get(source), status = inspect(source);
          const failures = job.success && status.complete ? 0 : Math.min(5, (prior.failures || 0) + 1);
          attempts.set(source, {
            running: false, error: job.error || "", failures,
            next: Date.now() + (failures ? Math.min(90000, failures === 1 ? 2000 : 2000 * 2 ** failures) : 15000),
            time: job.success && status.complete ? at() : prior.time
          });
        }
        active--;
        flights.delete(job.key);
        job.resolve(job.success === true);
        drain();
        if (!paused && permitted()) setTimeout(() => bootstrap(), 120);
        schedulePaint();
      });
    }
  }

  function refreshSource(key, plan, foreground = false) {
    if (key === "lab" || key === "labRefs") key = "labComparison";
    if (!jobs[key] || !permitted()) return Promise.resolve(false);
    if (flights.has(key)) {
      const index = queue.findIndex(job => job.key === key);
      if (index > 0 && foreground) queue.unshift(queue.splice(index, 1)[0]);
      return flights.get(key);
    }
    const work = new Promise(resolve => {
      const job = {key, plan, resolve};
      if (foreground) queue.unshift(job);
      else queue.push(job);
    });
    flights.set(key, work);
    drain();
    return work;
  }

  const bootstrapKeys = ["oncology", "reference", "attendance", "labComparison", "chronic", "checkup", "clinical"];
  function bootstrapOrder() {
    const page = document.body.dataset;
    const first = page.checkupsOpen === "1" ? ["reference", "checkup"] :
      page.activeInitiative === "chronic" ? ["chronic"] :
      page.activeTab === "dailyLab" ? ["labComparison", "reference"] :
      page.activeTab === "clinical" ? ["clinical", "reference"] : [];
    return [...new Set([...first, ...bootstrapKeys])];
  }
  function needsFirstVerification(source, status) {
    if (!status.complete) return true;
    const raw = readStates[source]?.() || {};
    const isCached = !!(raw.cached || raw.fromCache);
    if ((status.status !== "stale" && !isCached) || source === "oncology" || source === "chronic") return false;
    // A complete restored snapshot can still lack a registered live receipt.
    const requestSource = source === "labRefs" ? "labRefs" : source;
    return ![...(window.__opmGatewayRequests?.values() || [])].some(request =>
      request.source === requestSource && request.hash && !request.retired);
  }

  function bootstrap(force = false) {
    if (!permitted() || paused) return [];
    if (!force && document.body.dataset.activeTab === "journey") return [];
    const keys = bootstrapOrder().filter(key => !flights.has(key) && statusSources(key).some(source => {
      const status = source === "checkup" && window.__CHECKUP_EXECUTION_STATE__?.loaded
        ? {complete: true, status: window.__CHECKUP_EXECUTION_STATE__.cached ? "stale" : "ok"}
        : inspect(source);
      const raw = readStates[source]?.() || {};
      const act = attempts.get(source);
      const busy = !!(raw.loading || act?.running);
      return !busy && needsFirstVerification(source, status) &&
        (force || Date.now() >= (act?.next || 0));
    }));
    return (force ? keys : keys.slice(0, Math.max(0, 5 - flights.size))).map(key => refreshSource(key));
  }

  function runDue() {
    bootstrap();
    clearTimeout(bootstrapTimer);
    if (!paused) bootstrapTimer = setTimeout(runDue, 4000);
  }
  async function refreshAll() {
    if (manual || !permitted()) return manual;
    const missing = bootstrap(true);
    manual = Promise.allSettled([
      ...missing,
      window.__opmChangeWatcher?.tick?.({force: true}),
      window.checkForDataUpdates?.({showChecking: true, applyNow: true})
    ]).then(() => { lastCheck = at(); }).finally(() => { manual = null; schedulePaint(); });
    schedulePaint();
    return manual;
  }

  function confirmUnchanged(key, plan) {
    schedulePaint();
    const unsettled = statusSources(key).some(source => {
      const status = inspect(source);
      return status.status === "stale" || status.status === "failed" || status.status === "unavailable";
    });
    if (unsettled && statusSources(key).every(source => Date.now() >= (attempts.get(source)?.next || 0))) {
      return refreshSource(key, plan);
    }
    return null;
  }

  function reportWatchStatus(message, keys = [], delayed = []) {
    watchNote = clean(message);
    watchSources = new Set(keys.flatMap(statusSources));
    watchProblems = new Set(delayed.flatMap(statusSources));
    schedulePaint();
  }

  function toggle(open = details.hidden) {
    details.hidden = !open;
    summary.setAttribute("aria-expanded", String(open));
    if (!open) return;
    paint();
    const anchor = summary.getBoundingClientRect(), width = Math.min(744, innerWidth - 24);
    details.style.left = Math.max(12, Math.min(innerWidth - width - 12, anchor.right - width)) + "px";
    details.style.width = width + "px";
    const height = details.getBoundingClientRect().height;
    details.style.top = (anchor.bottom + height + 8 < innerHeight ? anchor.bottom + 6 :
      Math.max(8, anchor.top - height - 6)) + "px";
  }

  function mount() {
    bar = node("dualRefreshBar");
    if (!bar) return;
    bar.setAttribute("aria-label", "تحديثات الموقع الموحدة");
    bar.setAttribute("role", "group");
    const controls = document.createElement("div");
    controls.id = "opm-unified-controls";
    controls.style.cssText = "display:contents";
    controls.innerHTML = '<button type="button" id="opm-unified-summary" class="opm-unified-summary" aria-expanded="false" aria-controls="opm-unified-details"><span class="opm-unified-dot" data-tone="idle" aria-hidden="true"></span><span class="opm-unified-name">تحديثات الموقع</span><span class="opm-unified-count" dir="ltr">جارٍ فحص الحالة…</span><span class="opm-unified-arrow" aria-hidden="true">▾</span></button><span class="opm-unified-time" role="status"></span><button class="opm-unified-update" type="button" id="opm-unified-update" aria-label="فحص تحديثات مصادر الموقع"><span class="opm-unified-update-icon" aria-hidden="true">↻</span><span class="opm-unified-update-text">تحديث</span></button>';
    bar.append(controls);
    summary = node("opm-unified-summary");
    count = summary.querySelector(".opm-unified-count");
    dot = summary.querySelector(".opm-unified-dot");
    statusLine = bar.querySelector(".opm-unified-time");
    update = node("opm-unified-update");
    details = document.createElement("div");
    details.id = "opm-unified-details";
    details.hidden = true;
    details.setAttribute("role", "region");
    details.setAttribute("aria-label", "تفاصيل حالة مصادر البيانات");
    details.innerHTML = '<div class="opm-detail-head"><b>تفاصيل التحديثات</b><button type="button" class="opm-detail-close" aria-label="إغلاق التفاصيل">×</button></div><div class="opm141-source-grid"></div>';
    const grid = details.querySelector(".opm141-source-grid");
    for (const [source, label] of sources) {
      const entry = document.createElement("button");
      entry.type = "button";
      entry.className = "opm-detail-entry";
      entry.dataset.source = source;
      entry.setAttribute("aria-expanded", "false");
      entry.innerHTML = '<span class="opm-detail-source"></span><span class="opm-detail-status"></span><span class="opm-detail-description"></span>';
      entry.firstChild.textContent = label;
      entry.onclick = () => entry.setAttribute("aria-expanded", String(entry.classList.toggle("is-expanded")));
      grid.append(entry);
    }
    document.body.append(details);
    bar.classList.add("opm-unified-ready");
    summary.onclick = () => toggle();
    update.onclick = refreshAll;
    details.querySelector(".opm-detail-close").onclick = () => toggle(false);
    document.addEventListener("pointerdown", event => {
      if (!details.hidden && !details.contains(event.target) && !summary.contains(event.target)) toggle(false);
    }, {passive: true});
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && !details.hidden) { toggle(false); summary.focus(); }
    });
    window.addEventListener("scroll", event => {
      if (!details.hidden && !details.contains(event.target)) toggle(false);
    }, {capture: true, passive: true});
    window.addEventListener("resize", () => { if (!details.hidden) toggle(true); }, {passive: true});
    for (const event of [
      "attendanceStatusChanged", "attendanceUpdated", "mohLabUpdated", "mohLabSettled", "opmExcelSyncUpdated",
      "opmLabSnapshotUpdated", "labHandoverUpdated", "labReviewSourceUpdated", "lookupUpdated", "lookupStatusChanged",
      "referenceWorkforceUpdated", "checkupSourcesUpdated", "checkupSourcesLoading", "checkupSourcesStatus",
      "clinicalMohUpdated", "opmGatewaySettled", "dataUpdated", "chronicDataUpdated", "elAuthStateChanged"
    ]) document.addEventListener(event, schedulePaint);
    const observer = new MutationObserver(schedulePaint);
    for (const id of ["dualCancerStatus", "dualChronicStatus", "dualRefreshTime"]) {
      const item = node(id);
      if (item) observer.observe(item, {subtree: true, childList: true, characterData: true, attributes: true,
        attributeFilter: ["class", "title"]});
    }
    paint();
  }

  window.__OPM_UNIFIED_STATUS__ = {refresh: refreshAll, details: () => details && toggle(true), getState: state};
  window.__opmLiveSync = {
    refreshAll, refreshSource, reportWatchStatus, inspectSource: inspect, runDue,
    confirmUnchanged,
    state: () => ({active, queued: queue.map(job => job.key), jobs: [...attempts].map(([key, value]) => ({key, ...value}))}),
    pause: () => { paused = true; clearTimeout(bootstrapTimer); }
  };
  window.addEventListener("offline", () => { online = false; schedulePaint(); });
  window.addEventListener("online", () => { online = true; schedulePaint(); runDue(); });
  document.addEventListener("elAuthStateChanged", event => { if (!event.detail?.locked) setTimeout(runDue, 300); });
  document.addEventListener("visibilitychange", () => { if (permitted() && !paused) runDue(); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount, {once: true});
  else mount();
  bootstrapTimer = setTimeout(runDue, 400);
})();
