(() => {
"use strict";
if (window.__OPM_V150__) return;
window.__OPM_V150__ = true;
const esc = value => String(value ?? "").replace(/[&<>"']/g, char =>
  ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const num = value => Number(value || 0).toLocaleString("en-US");
const $ = id => document.getElementById(id);
const locked = () => document.documentElement.classList.contains("el-auth-locked");
const canRun = () => !document.hidden && !locked() && navigator.onLine !== false;
const entries = () => [...(window.__opmGatewayRequests?.values() || [])].filter(request =>
  !request.retired && request.endpoint === window.OPM_GATEWAY_URL && request.source && request.hash &&
  !(request.source === "oncologyReference" && !window.__opmOncologyReference?.active?.()) &&
  !(request.source === "chronic" && window.__chronicSheet?.state?.mode === "api") &&
  !/\blimit\s+0\b/i.test(request.params.tq || ""));
const workGroup = source => source === "lab" || source === "labRefs" ? "labComparison" : source;
const versions = new Map(), applying = new Map(), checking = new Set();
const VERIFY_INTERVAL = 120000;
const PROBE_SHARE_MS = 12000;
const BATCH_SIZE = 8;
const W = {srcVer: 0, appliedVer: 0, pendingSources: [], lastError: "", batch: null, checks: 0, refreshes: 0};
let running, manualCheck, timer, wakeAt = Infinity, nextAt = Infinity, paused = false;
let lastInteraction = Date.now();

function rememberVersion(book, revision) {
  const previous = versions.get(book) || 0;
  if (Number.isSafeInteger(revision) && revision > previous) {
    versions.set(book, revision);
    W.srcVer = Math.max(W.srcVer, revision);
  }
}

function receiptFor(request) {
  const observed = request.observed, applied = request.receipt;
  if (!observed) return applied;
  if (!applied) return observed;
  return newerReceipt(observed, applied) ? observed : applied;
}

function newerReceipt(left, right) {
  const revisionDelta = (Number(left.verifiedSourceVersion) || 0) - (Number(right.verifiedSourceVersion) || 0);
  return revisionDelta > 0 || revisionDelta === 0 && Date.parse(left.checkedAt) >= Date.parse(right.checkedAt);
}

function verifiedAt(receipt) {
  return Number(receipt?.verifiedSourceVersion) || 0;
}

function needsVerification(request, now = Date.now()) {
  return verifiedAt(receiptFor(request)) < (versions.get(request.params.book) || 0) ||
    !!(request.checkFailed || request.stale || now >= (request.recheckAt ||
      (request.lastContentCheckedAt || 0) + VERIFY_INTERVAL));
}

function pending(request) {
  return !!request.pendingHash || needsVerification(request);
}

function report() {
  const requests = entries();
  W.pendingSources = [...new Set(requests.filter(request => pending(request)).map(request => workGroup(request.source)))];
  if (!W.pendingSources.length) W.appliedVer = W.srcVer;
  const active = new Set([...checking, ...applying.keys()]);
  const delayed = new Set();
  for (const request of requests) {
    if (request.busySince && Date.now() - request.busySince < 60000) active.add(workGroup(request.source));
  }
  for (const request of requests) {
    const key = workGroup(request.source);
    if (active.has(key)) continue;
    const realFailure = (request.checkFailed && (request.watchFailures || 0) >= 2) || (request.stale && (request.watchFailures || 0) >= 2);
    if (realFailure) delayed.add(key);
  }
  if (!delayed.size) W.lastError = "";
  window.__opmLiveSync?.reportWatchStatus(delayed.size ? W.lastError : "", [...active], [...delayed]);
}

async function probeBook(book, force) {
  const key = "opm-probe-share-v602:" + window.OPM_GATEWAY_URL + ":" + book;
  if (!force) {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "null");
      const age = saved ? Date.now() - saved.at : Infinity;
      if (age >= 0 && age < PROBE_SHARE_MS && Number(saved.srcVer) >= (versions.get(book) || 0)) return saved;
    } catch (_) {}
  }
  const reply = await window.__opmGatewayProbe(book, force);
  if (reply?.probe === "drive" && Number(reply.srcVer) > 0) {
    try { localStorage.setItem(key, JSON.stringify({at: Date.now(), probe: reply.probe, srcVer: reply.srcVer})); }
    catch (_) {}
  }
  return reply;
}

window.__opmBatchCheck = function (book, requests) {
  const endpoint = String(window.OPM_GATEWAY_URL || "");
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(endpoint)) {
    return Promise.reject(Error("بوابة البيانات غير مهيأة."));
  }
  const url = new URL(endpoint);
  url.searchParams.set("op", "batch");
  url.searchParams.set("book", book);
  url.searchParams.set("keys", requests.map(request => request.serverKey).join(","));
  url.searchParams.set("hashes", requests.map(request => request.hash).join(","));
  url.searchParams.set("maxReads", "6");
  url.searchParams.set("pendingOnly", "1");
  return window.__opmReadGvizDirect(url.href, {format: "api", timeout: 65000, priority: 9});
};

async function verifyMany(book, requests) {
  const out = new Map();
  const keyed = requests.filter(request => /^[a-z0-9-]{1,40}:[0-9a-f]{32}$/.test(request.serverKey || ""));
  if (W.batch !== false && keyed.length >= 2) {
    try {
      const reply = await window.__opmBatchCheck(book, keyed);
      if (reply?.batchProtocol === 1 && Array.isArray(reply.items)) {
        W.batch = true;
        keyed.forEach((request, index) => {
          const item = reply.items[index];
          if (item?.key !== request.serverKey) {
            out.set(request, {error: true});
          } else if (item.status === "deferred") {
            out.set(request, item);
          } else if (item.status !== "unknown") {
            out.set(request, {...item, readCheckProtocol: reply.readCheckProtocol});
          }
        });
      } else if (reply?.errors?.[0]?.reason === "bad_op") {
        W.batch = false;
      } else {
        for (const request of keyed) out.set(request, reply?.status === "error" ? reply : {error: true});
      }
    } catch (error) {
      for (const request of keyed) out.set(request, {error});
    }
  }
  const missing = requests.filter(request => !out.has(request));
  const budget = W.batch === false ? 4 : 4;
  for (const request of missing.slice(0, budget)) {
    if (!canRun()) return;
    try { out.set(request, await window.__opmCheckGviz(request)); }
    catch (error) { out.set(request, {error}); }
  }
  for (const request of missing.slice(budget)) out.set(request, {status: "deferred", retryAfter: 8});
  return out;
}

function recordReceipt(request, reply) {
  if (!reply || request.retired || request.loading || !canRun()) return;
  W.checks++;
  if (reply.status === "deferred") {
    request.watchRetryAt = Date.now() + (Number(reply.retryAfter) || 8) * 1000;
    request.retryVersion = versions.get(request.params.book) || 0;
    return;
  }
  const gateway = reply.gw || {};
  rememberVersion(request.params.book, Number(gateway.sourceVersion));
  const receipt = receiptFor(request);
  const revision = verifiedAt(gateway);
  if (reply.status === "ok" && reply.readCheckProtocol === 1 && gateway.hash &&
      gateway.fresh === true && !gateway.stale && !gateway.refreshing && !gateway.pendingSourceCheck) {
    rememberVersion(request.params.book, revision);
    if (receipt && !newerReceipt(gateway, receipt)) return;
    request.observed = gateway;
    request.checkedVersion = Math.max(request.checkedVersion || 0, revision);
    request.lastContentCheckedAt = Date.parse(gateway.checkedAt) || Date.now();
    if (gateway.key) request.serverKey = gateway.key;
    request.stale = request.checkFailed = false;
    request.busySince = 0;
    request.watchFailures = request.watchRetryAt = 0;
    request.recheckAt = Math.max(Date.now() + 12000, Date.parse(gateway.auditDue) ||
      request.lastContentCheckedAt + VERIFY_INTERVAL);
    // A hash obtained by transport can already be staged in memory, even when
    // the page still displays the previous complete workbook snapshot.
    if (gateway.hash !== request.hash || request.pendingHash) request.pendingHash = gateway.hash;
    return;
  }
  const busy = gateway.reasonCode === "busy" || reply.errors?.[0]?.reason === "busy" ||
    gateway.refreshing || gateway.pendingSourceCheck;
  if (busy) {
    request.busySince ||= Date.now();
    if (Date.now() - request.busySince < 60000) {
      request.watchRetryAt = Date.now() + Math.min(10000, Math.max(3000, Number(gateway.retryAfter || 3) * 1000));
      request.retryVersion = versions.get(request.params.book) || 0;
      return;
    }
  } else request.busySince = 0;
  const retryable = gateway.retryable || gateway.refreshing || gateway.pendingSourceCheck ||
    gateway.stale && reply.errors?.[0]?.reason !== "schema_invalid";
  if (!retryable) request.watchFailures = Math.min(4, (request.watchFailures || 0) + 1);
  request.stale = !!retryable;
  request.checkFailed = !retryable;
  request.retryVersion = versions.get(request.params.book) || 0;
  const seconds = Math.max(Number(gateway.retryAfter) || 0,
    retryable ? 10 : Math.min(90, 12 * 2 ** (request.watchFailures - 1)));
  request.watchRetryAt = Date.now() + seconds * 1000;
  if (!retryable) {
    W.lastError = reply.status === "ok" && reply.readCheckProtocol !== 1
      ? "حدّث نشر البوابة إلى إصدار الموقع."
      : "تعذر التحقق من بعض المصادر.";
  }
}

function scheduleApply(key, requests) {
  const sync = window.__opmLiveSync;
  if (!sync || applying.has(key) || !canRun()) return null;
  const members = requests.filter(request => !request.retired);
  if (!members.length || members.some(request => request.loading || request.stale || request.checkFailed)) return null;
  const revision = Math.max(...members.map(request => versions.get(request.params.book) || 0));
  const receipts = new Map();
  for (const request of members) {
    const receipt = receiptFor(request);
    // Sources that are compared together require evidence for one revision.
    if (!receipt?.hash || verifiedAt(receipt) !== revision) return null;
    receipts.set(request.key, {params: request.params, hash: receipt.hash, revision, reuse: request.hash === receipt.hash});
  }
  const plan = {revision, receipts};
  const changed = members.filter(request => request.pendingHash);
  if (!changed.length) return sync.confirmUnchanged(key, plan);
  if (changed.some(request => (request.watchRetryAt || 0) > Date.now() && request.retryVersion >= revision)) return null;
  W.refreshes++;
  const work = Promise.resolve().then(() => sync.refreshSource(key, plan)).catch(() => false).then(applied => {
    for (const request of changed) {
      const expected = receipts.get(request.key);
      if (applied && !request.retired && request.hash === expected.hash && request.verifiedVersion >= expected.revision) {
        request.pendingHash = "";
        request.watchRetryAt = 0;
      } else if (!request.retired) {
        request.retryVersion = revision;
        request.watchRetryAt = Date.now() + 8000;
        request.checkFailed = true;
      }
    }
  }).finally(() => {
    applying.delete(key);
    report();
    if (members.some(request => pending(request))) start(3000);
  });
  applying.set(key, work);
  return work;
}

function priority(key) {
  if (document.body.dataset.checkupsOpen === "1" && (key === "checkup" || key === "reference")) return 0;
  if (document.body.dataset.activeTab === "dailyLab" && key === "labComparison") return 0;
  return 1;
}

async function runTick(force) {
  if (!canRun() || !window.__opmGatewayProbe) return;
  W.lastError = "";
  const groups = new Map();
  const requests = entries();
  for (const request of requests) {
    const key = workGroup(request.source);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(request);
  }
  const books = [...new Set(requests.map(request => request.params.book))];
  const probes = await Promise.allSettled(books.map(book => probeBook(book, force)));
  for (const [index, result] of probes.entries()) {
    if (result.value?.probe === "drive") rememberVersion(books[index], Number(result.value.srcVer));
    else W.lastError = "تعذر فحص بعض المصادر.";
  }
  const jobs = [];
  // Oldest work takes precedence within each priority, including a deferred item.
  const ordered = [...groups].sort(([a, left], [b, right]) => priority(a) - priority(b) ||
    Math.min(...left.map(request => request.lastContentCheckedAt || 0)) -
    Math.min(...right.map(request => request.lastContentCheckedAt || 0)));

  const dueByBook = new Map();
  for (const [key, members] of ordered) {
    if (applying.has(key)) continue;
    const now = Date.now();
    for (const request of members) {
      const book = request.params.book;
      const revision = versions.get(book) || 0;
      const due = needsVerification(request, now) ||
        force && now - (request.lastContentCheckedAt || 0) >= 20000;
      const mayRetry = now >= (request.watchRetryAt || 0) || revision > (request.retryVersion || 0);
      if (!due || !mayRetry || request.loading || request.retired) continue;
      if (!dueByBook.has(book)) dueByBook.set(book, []);
      dueByBook.get(book).push(request);
    }
  }

  const unsettled = new Set(ordered.map(([key]) => key));
  function applyReady() {
    for (const [key, members] of ordered) {
      if (!canRun()) break;
      if (!unsettled.has(key)) continue;
      if (members.some(request => needsVerification(request))) continue;
      unsettled.delete(key);
      const job = scheduleApply(key, members);
      if (job) jobs.push(job);
    }
  }

  applyReady();
  for (const [book, due] of dueByBook) {
    if (canRun()) {
      const batch = [...due]
        .sort((a, b) => priority(workGroup(a.source)) - priority(workGroup(b.source)) ||
          (a.lastWatchAttempt || 0) - (b.lastWatchAttempt || 0))
        .slice(0, BATCH_SIZE);
      const started = Date.now();
      batch.forEach(request => { request.lastWatchAttempt = started; });
      const active = [...new Set(batch.map(request => workGroup(request.source)))];
      active.forEach(key => checking.add(key));
      report();
      try {
        const replies = await verifyMany(book, batch);
        for (const [request, reply] of replies) recordReceipt(request, reply);
      } finally {
        active.forEach(key => checking.delete(key));
        report();
      }
      if (due.length > batch.length) start(8000);
      applyReady();
    }
  }
  report();
  if (force) await Promise.allSettled([...applying.values(), ...jobs]);
}

function nextDelay() {
  const now = Date.now();
  const pendingWork = entries().filter(request => !applying.has(workGroup(request.source)) && needsVerification(request, now));
  if (pendingWork.some(request => !request.loading && (request.watchRetryAt || 0) <= now)) return 8500;
  const idle = now - lastInteraction >= 180000 || document.body.dataset.activeTab === "journey";
  const cadence = idle ? 45000 : 20000;
  const nextRetry = Math.min(Infinity, ...pendingWork.map(request => request.watchRetryAt || Infinity));
  return Math.min(cadence, Math.max(1000, nextRetry - now));
}

function tick({force = false} = {}) {
  if (paused || !canRun()) return Promise.resolve();
  if (running) {
    if (!force) return running;
    manualCheck ||= running.then(() => tick({force: true})).finally(() => { manualCheck = null; });
    return manualCheck;
  }
  clearTimeout(timer);
  nextAt = wakeAt = Infinity;
  running = runTick(force).catch(() => {
    W.lastError = "تعذر التحقق من بعض المصادر.";
    report();
  }).finally(() => {
    running = null;
    start(Math.min(nextDelay(), Math.max(600, wakeAt - Date.now())));
  });
  return running;
}

function start(delay) {
  if (paused || !canRun()) return;
  const at = Date.now() + delay;
  if (running) { wakeAt = Math.min(wakeAt, at); return; }
  if (at >= nextAt) return;
  clearTimeout(timer);
  nextAt = at;
  timer = setTimeout(() => { nextAt = Infinity; tick(); }, delay);
}

window.__opmChangeWatcher = {
  state: () => ({...W, running: !!running}), tick,
  refreshNow: () => window.__opmLiveSync?.refreshAll?.(),
  pause: () => { paused = true; clearTimeout(timer); }
};
for (const event of ["pointerdown", "keydown", "wheel", "touchstart"]) {
  window.addEventListener(event, () => {
    const idle = Date.now() - lastInteraction > 180000;
    lastInteraction = Date.now();
    if (idle) start(800);
  }, {passive: true, capture: true});
}
document.addEventListener("opmGatewayRevisionMoved", event => {
  rememberVersion(event.detail.book, event.detail.revision);
  start(850);
});
document.addEventListener("visibilitychange", () => start(250));
document.addEventListener("elAuthStateChanged", event => { if (!event.detail?.locked) start(1500); });
window.addEventListener("online", () => start(250));
start(6000);
function csvDownload(name,rows){const safe=v=>{const w=String(v??"");return/^[=+@\-]/.test(w)?"'"+w:w},csv="\ufeff"+rows.map((r=>r.map((v=>'"'+safe(v).replace(/"/g,'""')+'"')).join(","))).join("\r\n"),url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"})),a=document.createElement("a");a.href=url,a.download=name,document.body.append(a),a.click(),a.remove(),setTimeout((()=>URL.revokeObjectURL(url)),4e3)}const PEOPLE_TITLE={all:"تسجيلنا · الأشخاص الفريدون",pending:"بانتظار النتيجة · الأشخاص",published:"النتائج التي ظهرت · الأشخاص"};function openPeople(kind){const api=window.__opmLabCards;if(!api?.ready?.())return void window.uiToast?.("بيانات تسجيلنا والمعمل لم تكتمل بعد.");const list=api.people(kind),fmt=api.fmt||(d=>d||"—"),per=api.period?.()||{};let dlg=$("opm150People");dlg||(dlg=document.createElement("dialog"),dlg.id="opm150People",dlg.dir="rtl",dlg.className="gs37-dialog opm150-people",document.body.append(dlg));const regs=list.reduce(((n,p)=>n+p.registrations.length),0),rowsHtml=q=>list.filter((p=>!q||(p.name+" "+p.sap+" "+p.nid).toLowerCase().includes(q))).slice(0,600).map((p=>`<tr><td><b>${esc(p.name||"—")}</b></td><td dir="ltr">${esc(p.sap||"—")}</td><td dir="ltr">${esc(p.nid||"—")}</td><td>${esc(p.types.join(" + ")||"—")}</td><td>${num(p.registrations.length)}</td><td>${p.registrations.map((r=>`<div class="opm150-reg"><span class="lab78-test ${String(r.type).toLowerCase()}">${esc(r.type)}</span> ${r.oursDate?"تسجيلنا "+esc(fmt(r.oursDate)):""}${r.labDate?" · المعمل "+esc(fmt(r.labDate)):""}${r.lab?" · "+esc(r.lab):""}${r.result?` · <b>النتيجة: ${esc(r.result)}</b>${r.resultDate?" ("+esc(fmt(r.resultDate))+")":""}`:r.note?` · <small>${esc(r.resultStatus)}</small>`:""}</div>`)).join("")}</td></tr>`)).join("")||'<tr><td colspan="6">لا توجد أسماء.</td></tr>';dlg.innerHTML=`<header><strong>${esc(PEOPLE_TITLE[kind]||"الأسماء")}</strong><button type="button" data-opm150-close aria-label="إغلاق">×</button></header><p class="opm150-people-meta">${num(list.length)} شخص · ${num(regs)} ${"all"===kind?"تسجيل":"تحليل"} · الفترة ${esc(fmt(per.from))} — ${esc(fmt(per.to))} · نفس فلاتر الصفحة الحالية</p><div class="opm150-people-tools"><input type="search" data-opm150-search placeholder="بحث بالاسم أو SAP أو الرقم القومي"><button type="button" data-opm150-export>تصدير CSV</button></div><div class="opm150-people-wrap"><table class="daily-table" data-excel-ready="1" data-ux-table="1"><thead><tr><th>الاسم</th><th>SAP</th><th>الرقم القومي</th><th>التحليل</th><th>العدد</th><th>التسجيلات والنتائج</th></tr></thead><tbody>${rowsHtml("")}</tbody></table></div>${list.length>600?"<small>يُعرض أول 600 شخص؛ التصدير يشمل الكل.</small>":""}`;dlg.querySelector("[data-opm150-close]").onclick=()=>dlg.close(),dlg.querySelector("[data-opm150-search]").oninput=e=>dlg.querySelector("tbody").innerHTML=rowsHtml(String(e.target.value||"").trim().toLowerCase()),dlg.querySelector("[data-opm150-export]").onclick=()=>csvDownload((PEOPLE_TITLE[kind]||"الأسماء").replace(/[^\p{L}\p{N}]+/gu,"_")+".csv",[["الاسم","SAP","الرقم القومي","التحليل","تاريخ تسجيلنا","تاريخ المعمل","المعمل","حالة النتيجة","النتيجة","تاريخ النتيجة"],...list.flatMap((p=>p.registrations.map((r=>[p.name,p.sap,p.nid,r.type,r.oursDate,r.labDate,r.lab,r.resultStatus,r.result,r.resultDate]))))]);dlg.showModal?dlg.showModal():dlg.setAttribute("open","")}document.addEventListener("click",(e=>{const b=e.target.closest?.("[data-lab150-people]");b&&(e.preventDefault(),e.stopPropagation(),openPeople(b.dataset.lab150People))}),!0);const PARSE_REASON={missing_date:"لا يوجد تاريخ تنفيذ أو نتيجة صالح في MOH",unknown_status:"حالة غير معروفة في MOH",before_2026:"تاريخ قبل 01/01/2026 (خارج نطاق المتابعة)",future_date:"تاريخ مستقبلي في MOH"};function labTrace(){const out=[],T=window.__opmTargetV44,year=d=>Number(String(d||"").slice(0,4))||0;for(const r of window.__mohLab?.rows?.()||[]){if(!r?.approved)continue;const type=String(r.type||"").toUpperCase(),val=String(r.result??"").trim(),base={type:type,nid:r.nid,sap:r.sap,name:r.name,result:val,execDate:r.execDate,resultDate:r.resultDate||"",lab:r.labLabel||r.lab||""};let reason="",ok=!1;if(!val)reason="معتمدة بدون قيمة في MOH — لا تُخترع نتيجة (مراجعة)";else if(window.isBadLabResult?.(val))reason="القيمة المسجلة لا تصلح كنتيجة";else if("identity-conflict"===r.matchState)reason="تعارض هوية: الرقم القومي مسجل لأكثر من SAP — لم تُربط";else if(!r.sap&&"unmatched"===r.matchState)reason="الرقم القومي غير موجود في العمالة";else{const g=T?.groupFor?.({sap:r.sap,nid:r.nid});if(!g)reason="غير موجود في بيانات المصفوفة";else if(!g.rows.some((x=>T.required(x,type))))reason="ظاهرة · التحليل غير مطلوب لهذا العامل",ok=!0;else{const d=T.decision({sap:g.sap,nid:g.nid,fit:"FIT"===type,psa:"PSA"===type},type,g.rows);d.closed?(ok=!0,reason="lab_approved"===d.code?"ظاهرة وتغلق الاستحقاق":"ظاهرة · الاستحقاق مغلق بدليل آخر: "+(d.label||"")):"identity_review"===d.code?reason="تعارض هوية في المصفوفة — مراجعة":d.requiredYear&&year(r.execDate)<d.requiredYear?reason="النتيجة لدورة أقدم من سنة الاستحقاق "+d.requiredYear:reason="لم تُغلق الاستحقاق — تحتاج مراجعة"}}r.dateFromResult&&(reason+=" · تاريخ التنفيذ غير مسجل فاستُخدم تاريخ النتيجة");out.push({...base,ok:ok,reason:reason,stage:"linking"})}const tr=window.__mohLab?.trace?.()||{rows:[]};for(const t of tr.rows)out.push({type:t.type,nid:t.nid,sap:"",name:t.name,result:t.result,execDate:t.execDate,ok:!1,reason:PARSE_REASON[t.reason]||t.reason,stage:"parse"});return out}function traceHtml(){const rows=labTrace(),info=window.__mohLab?.info?.()||{},ll=info.lossless||{},groups=new Map;for(const r of rows){const g=groups.get(r.reason)||{reason:r.reason,ok:r.ok,FIT:0,PSA:0};g[r.type]=(g[r.type]||0)+1,groups.set(r.reason,g)}const list=[...groups.values()].sort(((a,b)=>Number(a.ok)-Number(b.ok)||b.FIT+b.PSA-(a.FIT+a.PSA))),bad=rows.filter((r=>!r.ok)).length;return`<p>قراءة MOH: <b>${esc("lossless-moh"===info.mode?"مباشرة من الشيت بلا فقد":info.mode?info.mode:"—")}</b>${ll.sourceRows?` · صفوف الشيت ${num(ll.sourceRows)} · مطلوبة للموقع ${num(ll.kept)} · FIT معتمد ${num(ll.fitApproved)} (بلا قيمة ${num(ll.fitApprovedEmpty)}) · PSA معتمد ${num(ll.psaApproved)} (بلا قيمة ${num(ll.psaApprovedEmpty)})${ll.tolerantMatches?` · ${num(ll.tolerantMatches)} صف بحالة مكتوبة بصيغة مختلفة كان يُستبعد سابقًا`:""}`:""}</p><table class="opm-recon-table" data-excel-ready="1" data-ux-table="1"><thead><tr><th>مسار النتيجة المعتمدة</th><th>FIT</th><th>PSA</th></tr></thead><tbody>${list.map((g=>`<tr class="${g.ok?"ok":"warn"}"><td>${g.ok?"✓ ":"⚠ "}${esc(g.reason)}</td><td>${num(g.FIT)}</td><td>${num(g.PSA)}</td></tr>`)).join("")||'<tr><td colspan="3">لا توجد نتائج معتمدة محمّلة.</td></tr>'}</tbody></table><div class="opm-recon-actions"><button type="button" data-opm150-trace-export>تصدير التتبع (${num(rows.length)} صف · ${num(bad)} يحتاج مراجعة)</button></div>`}let traceOpen=!1;function ensureTrace(){const host=document.querySelector("#dailyLabDashboard .gs39-main");if(!host||host.querySelector("#opm150LabTrace"))return;const d=document.createElement("details");d.id="opm150LabTrace",d.className="v50-grades opm-recon opm150-trace",d.innerHTML='<summary><span>تتبع نتائج المعمل: MOH ← البوابة ← المعالجة ← الواجهة</span><b>سبب كل نتيجة لم تظهر</b><span class="v50-caret">⌄</span></summary><div class="opm-recon-body"></div>',d.addEventListener("toggle",(()=>{traceOpen=d.open,d.open&&(d.querySelector(".opm-recon-body").innerHTML=window.__OPM_PERF__?window.__OPM_PERF__.run("lab-trace",traceHtml):traceHtml())})),host.append(d),traceOpen&&(d.open=!0)}document.addEventListener("click",(e=>{e.target.closest?.("[data-opm150-trace-export]")&&(e.preventDefault(),csvDownload("تتبع_نتائج_المعمل.csv",[["التحليل","الاسم","الرقم القومي","SAP","النتيجة","تاريخ التنفيذ","تاريخ النتيجة","المعمل","ظاهرة؟","المرحلة","السبب"],...labTrace().map((r=>[r.type,r.name,r.nid,r.sap,r.result,r.execDate,r.resultDate||"",r.lab||"",r.ok?"نعم":"لا","parse"===r.stage?"قراءة MOH":"الربط والاستحقاق",r.reason]))]))}),!0);window.__opmLabTrace=labTrace;})();
