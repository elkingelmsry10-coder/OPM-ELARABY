(() => {
"use strict";
const toolURL = document.currentScript.src;
const t=["م","رقم الساب","الاسم","الرقم القومي","رقم التليفون","age","gender","موقف تحليل ال fit","موقف استلام انبوبة الfit","موقف تحليل ال PSA","اسم المعمل","تاريخ حضور المعمل","مسؤول العيادة","موقف التشغيل"],n=["م","رقم الساب","الاسم","الرقم القومي","رقم التليفون","age","gender","موقف استلام انبوبة الfit","موقف تحليل ال PSA","اسم المعمل","تاريخ حضور المعمل"],o='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6"/><path d="M10 3v5.2L5.3 16.5A2.5 2.5 0 0 0 7.4 20h9.2a2.5 2.5 0 0 0 2.1-3.5L14 8.2V3"/><path d="M7.2 15h9.6" stroke-opacity=".55"/><circle cx="10.2" cy="17.3" r="0.8" fill="currentColor" stroke="none"/><circle cx="13.8" cy="16.8" r="0.95" fill="currentColor" stroke="none"/><path d="M16.5 4.5h4v4h-4z" stroke-width="1.5"/></svg>',l={files:[],activeUploads:0,colMap:{},headers:[],dateIso:"",forceLab:"auto",view:"merged",q:"",processed:!1,origAll:[],labMerged:[],labBorg:[],labMokh:[],alerts:[],};
let readerWorker;
let readerSequence = 0;
let readerLoadFailures = 0;

const waitingReads = new Map();

function stopReader() {
  readerWorker?.terminate();
  readerWorker = null;
}

function failReads(error) {
  for (const job of waitingReads.values()) {
    clearTimeout(job.timeout);
    job.reject(error);
  }
  waitingReads.clear();
  stopReader();
}

function readWorkbook(buffer) {
  return new Promise((resolve, reject) => {
    if (!readerWorker) {
      const url = new URL("./opm-lab-reader.js?v=2fb7538629d0", toolURL);
      if (readerLoadFailures) url.searchParams.set("retry", String(readerLoadFailures));
      readerWorker = new Worker(url);
      readerWorker.onmessage = ({data}) => {
        const job = waitingReads.get(data.id);
        if (!job) return;
        clearTimeout(job.timeout);
        waitingReads.delete(data.id);
        if (data.error) job.reject(Error("Workbook could not be read"));
        else job.resolve(data.sheets);
        if (!waitingReads.size) stopReader();
      };
      readerWorker.onerror = event => {
        event.preventDefault();
        ++readerLoadFailures;
        failReads(Error("Workbook reader unavailable"));
      };
      readerWorker.onmessageerror = () => failReads(Error("Workbook reader response invalid"));
    }
    const id = ++readerSequence;
    const timeout = setTimeout(() => failReads(Error("Workbook reader timed out")), 60000);
    waitingReads.set(id, {resolve, reject, timeout});
    try { readerWorker.postMessage({id, buffer}, [buffer]); }
    catch (error) {
      clearTimeout(timeout);
      waitingReads.delete(id);
      if (!waitingReads.size) stopReader();
      reject(error);
    }
  });
}
let engine;
let engineFailures = 0;
let queuedJob;
let stopEngineJob;
function runEngine(operation, payload, selection) {
  function start() {
    return new Promise((resolve, reject) => {
      const url = new URL("./opm-lab-engine.js?v=6c85ba6bd956", toolURL);
      if (engineFailures) url.searchParams.set("retry", String(engineFailures));
      engine ||= new Worker(url);
      const timer = setTimeout(() => settle(Error("Workbook operation timed out"), null, true), 120000);
      function settle(error, result, recycle) {
        clearTimeout(timer);
        stopEngineJob = null;
        if (recycle) {
          engine?.terminate();
          engine = null;
        } else {
          engine.onmessage = engine.onerror = engine.onmessageerror = null;
        }
        if (error) reject(error);
        else resolve(result);
      }
      stopEngineJob = () => settle(Error("Workbook operation cancelled"), null, true);
      engine.onmessage = ({data}) => {
        if (data.failed) settle(Error("Workbook operation failed"), null, true);
        else settle(null, data.result, false);
      };
      engine.onerror = event => {
        event.preventDefault();
        ++engineFailures;
        settle(Error("Workbook worker unavailable"), null, true);
      };
      engine.onmessageerror = () => settle(Error("Workbook worker response invalid"), null, true);
      try {
        engine.postMessage({operation, payload});
      } catch (error) {
        settle(error, null, true);
      }
    });
  }
  const owner = inputRevision;
  const previous = queuedJob || Promise.resolve();
  const job = previous.catch(() => {}).then(() => {
    if (owner !== inputRevision || selection !== resultRevision) throw Error("Workbook operation cancelled");
    return start();
  }).finally(() => { if (queuedJob === job) queuedJob = null; });
  queuedJob = job;
  return job;
}
function d(){return String(document.documentElement.dataset.elAuthRole||document.body.dataset.elAuthRole||"").toLowerCase()}const p=window.OPM_LAB_SHEETS.getOperatingSite;const c=e=>document.getElementById(e),m=e=>String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"),g=e=>String(e??"").replace(/[٠-٩۰-۹]/g,(e=>"0123456789"["٠١٢٣٤٥٦٧٨٩".indexOf(e)>-1?"٠١٢٣٤٥٦٧٨٩".indexOf(e):"۰۱۲۳۴۵۶۷۸۹".indexOf(e)])),u=(e,t=!0)=>{let n=g(e).replace(/[\r\n\t]+/g," ").replace(/[:؛،_]+/g," ").trim().toLowerCase().replace(/\s+/g," ");return t?n.replace(/[\u064B-\u065F\u0670\u0640]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ة/g,"ه").replace(/[ىئ]/g,"ي").replace(/ؤ/g,"و"):n},h=()=>{const e=new Date;return`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,"0")}-${String(e.getDate()).padStart(2,"0")}`},f=e=>{const t=(e||h()).split("-");return 3===t.length?`${t[1]}/${t[2]}/${t[0]}`:e};let v=0;function L(e,t=!1){const n=c("opmLsInlineStatus");n&&(clearTimeout(v),n.textContent=e,n.classList.toggle("is-err",!!t),n.hidden=!1,v=setTimeout((()=>{n.hidden=!0}),t?4500:2800))}
let inputRevision = 0;
let resultRevision = 0;
let fileSequence = 0;
let exportPending = false;
let processing = false;
let resultPage = 0;
let alertPage = 0;
let searchTurn = 0;
let searchTimer;
const rowsPerPage = 30;
const alertsPerPage = 24;
const rowSearchText = new WeakMap();

function updateUploadState() {
  const busy = l.activeUploads > 0;
  c("opmLsUploadStatus").hidden = !busy;
  const run = c("opmLsRunBtn");
  run.disabled = busy || processing || !l.files.length;
  run.textContent = processing ? "جارٍ تجهيز الشيتات…" : "تجهيز الشيتات";
  run.setAttribute("aria-busy", String(processing));
  c("opmLsAdvBtn").disabled = !l.headers.length && !l.processed;
  c("opmLsNextStep").textContent = processing ? "جارٍ الدمج ومراجعة المكررات"
    : l.processed ? "النتائج جاهزة للمعاينة والتصدير"
    : l.files.length ? "راجع تاريخ الحضور ثم اضغط تجهيز الشيتات" : "اختر ملفات معمل واحد أو المعملين";
}

function invalidateResults() {
  ++resultRevision;
  ++searchTurn;
  processing = false;
  resultPage = alertPage = 0;
  l.processed = false;
  l.headers = [];
  c("opmLsMapGrid").replaceChildren();
  c("opmLsAdvBox").hidden = true;
  c("opmLsAdvBtn").setAttribute("aria-expanded","false");
  c("opmLsResSec").hidden = true;
}

async function S(files, lab) {
  const selected = Array.from(files || []);
  if (!selected.length) return;
  const revision = inputRevision;
  invalidateResults();
  l.activeUploads += selected.length;
  updateUploadState();
  const outcomes = await Promise.all(selected.map(async file => {
    try {
      const buffer = await file.arrayBuffer();
      if (revision !== inputRevision) return null;
      const sheets = await readWorkbook(buffer);
      if (!sheets.some(sheet => sheet.matrix.length > 1)) throw Error("Missing data rows");
      return {id: "lab-file-" + (++fileSequence), name: file.name, lab, sheets};
    } catch {
      return {failed: file.name};
    }
  }));
  if (revision !== inputRevision) return;
  const failures = [];
  for (const outcome of outcomes) {
    if (outcome.failed) failures.push(outcome.failed);
    else l.files.push(outcome);
  }
  l.activeUploads -= selected.length;
  w();
  updateUploadState();
  if (failures.length) L("تعذّرت قراءة " + failures.join("، ") + ". راجع صيغة الملف وتأكد إن فيه صفوف بيانات.", true);
}

function resetLabTool() {
  if (!c("opmLabSheetsOverlay")) return;
  ++inputRevision;
  stopEngineJob?.();
  engine?.terminate();
  engine = null;
  clearTimeout(searchTimer);
  processing = exportPending = false;
  failReads(Error("Workbook import cancelled"));
  l.files = [];
  l.activeUploads = 0;
  l.colMap = {};
  l.headers = [];
  l.forceLab = "auto";
  l.q = "";
  l.view = "merged";
  c("opmLsAlertsBox").open = false;
  c("opmLsAlertList").replaceChildren();
  c("opmLsMapGrid").replaceChildren();
  c("opmLabSheetsOverlay").querySelectorAll("[data-ls-v]").forEach(button => {
    const selected = button.dataset.lsV === l.view;
    button.classList.toggle("is-active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  l.origAll = [];
  l.labMerged = [];
  l.labBorg = [];
  l.labMokh = [];
  l.alerts = [];
  c("opmLsTHead").replaceChildren();
  c("opmLsTBody").replaceChildren();
  c("opmLsAdvBox").hidden = true;
  c("opmLsAdvBtn").setAttribute("aria-expanded","false");
  c("opmLsQBox").value = "";
  c("opmLsInlineStatus").hidden = true;
  c("opmLabSheetsOverlay").querySelectorAll("[data-ls-force]").forEach(button =>
    button.classList.toggle("is-active", button.dataset.lsForce === "auto")
  );
  invalidateResults();
  w();
  updateUploadState();
}

function w(){[["borg","opmLsBorgList","opmLsBorgEmpty","opmLsBorgCount"],["mokhtabar","opmLsMokhList","opmLsMokhEmpty","opmLsMokhCount"]].forEach((([e,t,n,s])=>{const o=l.files.filter((t=>t.lab===e));c(s)&&(c(s).textContent=`(${o.length} ملف)`);const a=c(t),i=c(n);if(a&&i){if(!o.length)return a.hidden=!0,i.hidden=!1,void(a.innerHTML="");i.hidden=!0,a.hidden=!1,a.innerHTML=o.map((e=>`\n        <div class="opm-ls-file-row">\n          <span title="${m(e.name)}">${m(e.name)}</span>\n          <button type="button" data-del="${e.id}" aria-label="حذف">✕</button>\n        </div>\n      `)).join("")}}))}async function B(advance = false) {
  if (l.activeUploads || !l.files.length) return;
  const selected = ++resultRevision;
  ++searchTurn;
  processing = true;
  l.processed = false;
  c("opmLsResSec").hidden = true;
  updateUploadState();
  updateExportState();
  const owner = inputRevision;
  const site = p();
  try {
    const result = await runEngine("process", {files: l.files, dateIso: l.dateIso, site, colMap: l.colMap}, selected);
    if (owner !== inputRevision || selected !== resultRevision) return;
    Object.assign(l, result);
    l.processed = true;
    resultPage = alertPage = 0;
    c("opmLsResSec").hidden = false;
    C();
    if (!c("opmLsAdvBox").hidden) paintColumnMap();
    $();
    L(`تم تجهيز ${l.origAll.length} صف. المجمع بالشروط: ${l.labMerged.length}.`);
    if (advance && !c("opmLabSheetsOverlay").hidden) c("opmLsResSec").scrollIntoView({block:"start"});
  } catch {
    if (owner === inputRevision && selected === resultRevision) L("تعذّر تجهيز الشيتات. أعد المحاولة.", true);
  } finally {
    if (owner === inputRevision && selected === resultRevision) {
      processing = false;
      updateUploadState();
      updateExportState();
    }
  }
}

function paintColumnMap() {
  const supported = ["__IGN__", ...t.filter(column =>
    !["م", "اسم المعمل", "تاريخ حضور المعمل", "موقف التشغيل"].includes(column))];
  c("opmLsMapGrid").innerHTML = l.headers.map(header => `
    <label class="opm-ls-map-row">
      <span title="${m(header.orig)}">${m(header.orig)} <small>${m(header.lab)}</small></span>
      <select data-o="${m(header.orig)}" data-lab="${m(header.lab)}" class="opm-ls-msel">
        ${supported.map(column => `<option value="${m(column)}" ${column === header.to ? "selected" : ""}>${column === "__IGN__" ? "تجاهل العمود" : m(column)}</option>`).join("")}
      </select>
    </label>`).join("");
}
function C(){const e=[...l.labBorg,...l.labMokh];l.labMerged=e.map(((e,t)=>({...e,"م":t+1,"اسم المعمل":"borg"===l.forceLab?"معمل البرج":"mokhtabar"===l.forceLab?"معمل المختبر":e["اسم المعمل"]})))}function $() {
  let fit=0, psa=0;
  for (const row of l.labMerged) {
    if (row["موقف استلام انبوبة الfit"] === "نعم") fit++;
    if (row["موقف تحليل ال PSA"] === "تم سحب العينة") psa++;
  }
  c("opmLsKFit").textContent = fit;
  c("opmLsKPsa").textContent = psa;
  c("opmLsKTot").textContent = fit + psa;
  for (const [id, rows] of [["Orig",l.origAll],["Merged",l.labMerged],["Borg",l.labBorg],["Mokh",l.labMokh]]) {
    c("opmLsC"+id).textContent = c("opmLsT"+id).textContent = rows.length;
  }
  const alerts = c("opmLsAlertsBox");
  alerts.hidden = !l.alerts.length;
  c("opmLsAlertTotal").textContent = l.alerts.length;
  if (alerts.open) paintAlerts();
  updateExportState();
  void T();
}

function paintAlerts() {
  const start = alertPage * alertsPerPage;
  c("opmLsAlertList").innerHTML = l.alerts.slice(start, start + alertsPerPage).map(alert => `
    <div class="opm-ls-arow">
      <div><span class="opm-ls-atag">${m(alert.lab)}</span> <b>${m(alert.name)}</b> <small>(${m(alert.sap)})</small></div>
      <span class="opm-ls-adet ${alert.type === "merge" ? "is-ok" : "is-warn"}">${m(alert.detail)}</span>
    </div>`).join("");
  paintPager("Alerts", alertPage, alertsPerPage, l.alerts.length);
}

function paintPager(name, page, size, count) {
  const start = page * size;
  c("opmLs"+name+"Range").textContent = count ? `${start + 1}–${Math.min(start+size,count)} من ${count}` : "0";
  c("opmLs"+name+"Prev").disabled = start === 0;
  c("opmLs"+name+"Next").disabled = start + size >= count;
}

async function T() {
  if (!l.processed) return;
  const turn = ++searchTurn;
  const columns = l.view === "orig" ? t : n;
  const rows = {orig:l.origAll,borg:l.labBorg,mokh:l.labMokh,merged:l.labMerged}[l.view];
  const query = u(l.q);
  let matched = rows;
  if (query) {
    matched = [];
    let nextYield = performance.now() + 8;
    for (const row of rows) {
      let values = rowSearchText.get(row);
      if (!values) {
        values = columns.map(column => u(row[column] ?? ""));
        rowSearchText.set(row, values);
      }
      if (values.some(value => value.includes(query))) matched.push(row);
      if (performance.now() >= nextYield) {
        await new Promise(resolve => setTimeout(resolve, 0));
        if (turn !== searchTurn) return;
        nextYield = performance.now() + 8;
      }
    }
  }
  resultPage = Math.min(resultPage, Math.max(0, Math.ceil(matched.length / rowsPerPage) - 1));
  const offset = resultPage * rowsPerPage;
  c("opmLsTEmpty").hidden = Boolean(matched.length);
  c("opmLsTHead").innerHTML = matched.length ? `<tr>${columns.map(column => `<th scope="col">${m(column)}</th>`).join("")}</tr>` : "";
  c("opmLsTBody").innerHTML = matched.slice(offset, offset + rowsPerPage).map(row =>
    `<tr>${columns.map(column => `<td>${m(row[column] ?? "")}</td>`).join("")}</tr>`).join("");
  paintPager("Results", resultPage, rowsPerPage, matched.length);
}

function updateExportState() {
  const counts = {Orig:l.origAll.length, Both:l.labMerged.length, Borg:l.labBorg.length, Mokh:l.labMokh.length};
  for (const [kind, count] of Object.entries(counts)) {
    const button = c("opmLsExp"+kind);
    button.disabled = processing || exportPending || !l.processed || !count;
    button.setAttribute("aria-busy", String(exportPending));
  }
}

async function D(kind) {
  if (!l.processed || l.activeUploads || processing || exportPending) return;
  exportPending = true;
  updateExportState();
  const owner = inputRevision;
  const revision = resultRevision;
  const site = p();
  const labels = {orig:"الأصلية",borg:"البرج",mokh:"المختبر",both:"المجمع_والمعامل"};
  const label = labels[kind];
  const date = f(l.dateIso).replaceAll("/", "-");
  L("جارٍ إنشاء ملف Excel…");
  try {
    const bytes = await runEngine("export", {
      kind, dateIso: l.dateIso, site, forceLab: l.forceLab,
      origAll: kind === "orig" ? l.origAll : [],
      labMerged: kind === "both" ? l.labMerged : [],
      labBorg: kind === "both" || kind === "borg" ? l.labBorg : [],
      labMokh: kind === "both" || kind === "mokh" ? l.labMokh : []
    }, revision);
    if (revision !== resultRevision || !l.processed) return;
    const url = URL.createObjectURL(new Blob([bytes], {type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}));
    const link = document.createElement("a");
    link.href = url;
    link.download = `ELARABY_${site}_${label}_${date}.xlsx`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    L("تم تجهيز ملف Excel للتحميل.");
  } catch {
    if (revision === resultRevision) L("تعذّر تجهيز ملف Excel. أعد المحاولة.", true);
  } finally {
    if (owner === inputRevision) {
      exportPending = false;
      updateExportState();
    }
  }
}

function O(){resetLabTool();l.files=[{id:"d1",name:"معمل_البرج.xlsx",lab:"borg",sheets:[{name:"S1",matrix:[["م","رقم الساب","الاسم","رقم البطاقة","موبيل","age","gender","موقف تحليل ال fit","موقف استلام انبوبة الfit","موقف تحليل ال PSA","مسؤول العيادة"],[1,"104521","أحمد محمد علي",28005141701234,1012345678,42.7,"Male","مطلوب","نعم","","د. كريم"],[2,"104521","احمد محمد على",28005141701234,1012345678,42.7,"Male","مطلوب","","تم سحب العينه","د. كريم"],[3,"104890","سارة إبراهيم","28811021704562","01122334455",38.4,"Female","مطلوب","نعم","غير مستهدف","د. نهى"],[4,"104890","ساره ابراهيم","28811021704562","01122334455",38.4,"Female","مطلوب","نعم","","د. نهى"],[3,"105999","خالد مصطفى","28507221703319","01099887766",40.3,"Male","لم يحضر","لا","لم يتم","د. نهى"]]}]},{id:"d2",name:"معمل_المختبر.xlsx",lab:"mokhtabar",sheets:[{name:"S1",matrix:[["م","SAP","الاسم","ID","التلفون","السن","النوع","موقف تحليل الfit","موقف استلام انبوبة الfit","موقف تحليل ال PSA","مسئول العيادة"],[1,"201140","إسلام طارق",27904181702211,1555667788,46.1,"ذكر","تم","نعم","تم سحب العينة","د. حسام"],[2,"202310","عمرو حسام","27408101708891","01144556677",54.2,"Male","ملغي","رفض","تم سحب العينه","د. مي"],[3,"202900","ياسر عادل","28312051707781","01277889900",44.4,"Male","لم يحضر","لا","رفض","د. مي"]]}]}],w(),updateUploadState(),B(true)}function I(){const e=c("opmLsSiteBadge"),t=p();e&&(e.textContent="موقف التشغيل: "+t);const n=c("opmLsOrigDesc");n&&(n.textContent=`تشمل كل الحالات وموقف FIT ومسؤول العيادة وموقع ${t}.`);const s=c("opmLsAdminSiteSw");if(s){const e="admin"===d();s.hidden=!e,s.querySelectorAll("[data-ls-site]").forEach((e=>e.classList.toggle("is-active",e.dataset.lsSite===t)))}}function pager(name) {
  return `<nav class="opm-ls-pager" aria-label="${name === "Alerts" ? "صفحات التنبيهات" : "صفحات المعاينة"}">
    <button type="button" id="opmLs${name}Prev" disabled>السابق</button>
    <span id="opmLs${name}Range" role="status"></span>
    <button type="button" id="opmLs${name}Next" disabled>التالي</button>
  </nav>`;
}
function bindLabPaging() {
  c("opmLsResultsPrev").onclick = () => { resultPage--; void T(); };
  c("opmLsResultsNext").onclick = () => { resultPage++; void T(); };
  c("opmLsAlertsPrev").onclick = () => { alertPage--; paintAlerts(); };
  c("opmLsAlertsNext").onclick = () => { alertPage++; paintAlerts(); };
  c("opmLsAlertsBox").ontoggle = () => { if (c("opmLsAlertsBox").open) paintAlerts(); };
}
function R(){const active=document.activeElement;const e=function(){let e=c("opmLabSheetsOverlay");if(e)return e;function t(e,t,n){const s=c(e),o=c(t);["dragenter","dragover"].forEach((e=>s.addEventListener(e,(e=>{e.preventDefault(),s.classList.add("is-over")})))),["dragleave","drop"].forEach((e=>s.addEventListener(e,(e=>{e.preventDefault(),s.classList.remove("is-over")})))),s.addEventListener("drop",(e=>{e.dataTransfer?.files&&S(e.dataTransfer.files,n)})),o.addEventListener("change",(e=>{e.target.files&&(S(e.target.files,n),e.target.value="")}))}return e=document.createElement("dialog"),e.setAttribute("aria-labelledby","opmLsTitle"),e.id="opmLabSheetsOverlay",e.className="opm-ls-overlay",e.dir="rtl",e.hidden=!0,e.innerHTML=`

      <div class="opm-ls-shell">
        <header class="opm-ls-head">
          <div class="opm-ls-head-r">
            <button type="button" id="opmLsCloseBtn" class="opm-ls-back">→ العودة للموقع</button>
            <div class="opm-ls-title">
              <span class="opm-ls-ico">${o}</span>
              <div>
                <h2 id="opmLsTitle">شيتات المعامل</h2>
                <small id="opmLsNextStep" aria-live="polite"></small>
              </div>
            </div>
          </div>
          <div class="opm-ls-head-l">
            <span id="opmLsSiteBadge" class="opm-ls-site-pill">موقف التشغيل: قويسنا</span>
            <div id="opmLsAdminSiteSw" class="opm-ls-site-sw" hidden>
              <button type="button" data-ls-site="قويسنا">قويسنا</button>
              <button type="button" data-ls-site="بنها">بنها</button>
            </div>
            <button type="button" id="opmLsDemoBtn" class="opm-ls-ghost">بيانات تجريبية</button>
            <button type="button" id="opmLsResetBtn" class="opm-ls-ghost is-danger">مسح الملفات</button>
          </div>
        </header>

        <main class="opm-ls-main"><div id="opmLsInlineStatus" class="opm-ls-inline-status" role="status" hidden></div>
          \x3c!-- STEP 1 --\x3e
          <section class="opm-ls-card">
            <div class="opm-ls-sec-hd">
              <div><span class="opm-ls-num">1</span><h3>ملفات المعامل</h3></div>
              <span id="opmLsUploadStatus" class="opm-ls-pulse" hidden>جارٍ قراءة الملفات…</span>
            </div>
            <div class="opm-ls-drop-grid">
              <div id="opmLsDropBorg" class="opm-ls-drop is-borg">
                <div class="opm-ls-drop-top">
                  <span><i></i><b>معمل البرج</b> <em id="opmLsBorgCount">(0 ملف)</em></span>
                  <button type="button" id="opmLsBtnBorg" class="opm-ls-pick is-borg">+ اختر ملفات</button>
                  <input id="opmLsInBorg" type="file" multiple accept=".xlsx,.xls,.xlsb,.csv" hidden>
                </div>
                <div id="opmLsBorgEmpty" class="opm-ls-empty"><span class="opm-ls-drop-art is-borg" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6h10M17 6v9l-7.5 13A4 4 0 0 0 13 34h14a4 4 0 0 0 3.5-6L23 15V6"/><path d="M12.5 25h15" stroke-opacity=".5"/><circle cx="17" cy="29" r="1.4" fill="currentColor" stroke="none"/><circle cx="23" cy="28" r="1.8" fill="currentColor" stroke="none"/></svg></span><b>اسحب شيتات معمل البرج هنا</b><small>أو اضغط لاختيار ملف أو أكثر (XLSX، XLS، XLSB، CSV)</small></div>
                <div id="opmLsBorgList" class="opm-ls-flist" hidden></div>
              </div>
              <div id="opmLsDropMokh" class="opm-ls-drop is-mokh">
                <div class="opm-ls-drop-top">
                  <span><i></i><b>معمل المختبر</b> <em id="opmLsMokhCount">(0 ملف)</em></span>
                  <button type="button" id="opmLsBtnMokh" class="opm-ls-pick is-mokh">+ اختر ملفات</button>
                  <input id="opmLsInMokh" type="file" multiple accept=".xlsx,.xls,.xlsb,.csv" hidden>
                </div>
                <div id="opmLsMokhEmpty" class="opm-ls-empty"><span class="opm-ls-drop-art is-mokh" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="13" y="6" width="14" height="28" rx="7"/><path d="M13 21h14" stroke-opacity=".55"/><path d="M17 13h6M17 17h4"/><circle cx="20" cy="27" r="2.2" fill="currentColor" stroke="none"/></svg></span><b>اسحب شيتات معمل المختبر هنا</b><small>أو اضغط لاختيار ملف أو أكثر (XLSX، XLS، XLSB، CSV)</small></div>
                <div id="opmLsMokhList" class="opm-ls-flist" hidden></div>
              </div>
            </div>
          </section>

          \x3c!-- STEP 2 --\x3e
          <section class="opm-ls-card">
            <div class="opm-ls-run-row">
              <div class="opm-ls-sec-hd" style="margin:0"><div><span class="opm-ls-num">2</span><h3>التاريخ والتجهيز</h3></div></div>
              <div class="opm-ls-run-ctrl">
                <label class="opm-ls-date-box">
                  <span>تاريخ الحضور:</span>
                  <input id="opmLsDateInp" type="date">
                  <span id="opmLsDateTag" class="opm-ls-date-tag"></span>
                </label>
                <button type="button" id="opmLsRunBtn" class="opm-ls-primary" disabled>تجهيز الشيتات</button>
              </div>
            </div>
            <div class="opm-ls-hint-bar">
              <span>ملفات Excel بتنسيق A4 وتشمل الإحصائيات وخانات التوقيع.</span>
              <button type="button" id="opmLsAdvBtn" class="opm-ls-link" aria-controls="opmLsAdvBox" aria-expanded="false">تعديل الأعمدة</button>
            </div>
            <div id="opmLsAdvBox" class="opm-ls-adv" hidden>
              <div class="opm-ls-adv-hd">
                <span>ربط الأعمدة المكتشفة</span>
                <button type="button" id="opmLsApplyMapBtn" class="opm-ls-pick is-borg">تطبيق</button>
              </div>
              <div id="opmLsMapGrid" class="opm-ls-map-grid"></div>
            </div>
          </section>

          \x3c!-- STEP 3 --\x3e
          <section id="opmLsResSec" class="opm-ls-res" hidden>
            <div class="opm-ls-kpis">
              <div class="opm-ls-kpi is-teal"><small>تحاليل FIT (نعم)</small><strong id="opmLsKFit">0</strong></div>
              <div class="opm-ls-kpi is-sky"><small>تحاليل PSA (تم سحب العينة)</small><strong id="opmLsKPsa">0</strong></div>
              <div class="opm-ls-kpi is-hero"><small>الإجمالي (FIT + PSA)</small><strong id="opmLsKTot">0</strong></div>
            </div>

            <div class="opm-ls-card">
              <div class="opm-ls-sec-hd"><div><span class="opm-ls-num">3</span><h3>تصدير Excel</h3></div></div>
              <div class="opm-ls-exp-grid">
                <div class="opm-ls-exp-box">
                  <div>
                    <h4>1) النسخة الأصلية (كل البيانات بدون شروط)</h4>
                    <p id="opmLsOrigDesc">تشمل كل الحالات وموقف FIT ومسؤول العيادة.</p>
                  </div>
                  <button type="button" id="opmLsExpOrig" class="opm-ls-primary" style="width:100%">⬇ تحميل النسخة الأصلية (<span id="opmLsCOrig">0</span>)</button>
                </div>
                <div class="opm-ls-exp-box is-sky">
                  <div>
                    <h4>2) المجمع ونسخ المعامل (مطبق عليها الشروط للطباعة)</h4>
                    <div class="opm-ls-force-row">
                      <span>اسم المعمل:</span>
                      <button type="button" data-ls-force="auto" class="opm-ls-fbtn is-active">عادي (البرج والمختبر)</button>
                      <button type="button" data-ls-force="borg" class="opm-ls-fbtn">الكل برج</button>
                      <button type="button" data-ls-force="mokhtabar" class="opm-ls-fbtn">الكل مختبر</button>
                    </div>
                  </div>
                  <div class="opm-ls-exp-btns">
                    <button type="button" id="opmLsExpBoth" class="opm-ls-dark-btn">المجمع بالشروط + المعملين (<span id="opmLsCMerged">0</span>)</button>
                    <button type="button" id="opmLsExpBorg" class="opm-ls-pick is-borg">البرج (<span id="opmLsCBorg">0</span>)</button>
                    <button type="button" id="opmLsExpMokh" class="opm-ls-pick is-mokh">المختبر (<span id="opmLsCMokh">0</span>)</button>
                  </div>
                </div>
              </div>
            </div>

            <details id="opmLsAlertsBox" class="opm-ls-card opm-ls-alerts" hidden>
              <summary class="opm-ls-alerts-hd">
                <b>تنبيهات الدمج والمكررات (<span id="opmLsAlertTotal">0</span>)</b>
              </summary>
              <div id="opmLsAlertList" class="opm-ls-alist"></div>
              ${pager("Alerts")}
            </details>

            <div class="opm-ls-card" style="padding:0;overflow:hidden">
              <div class="opm-ls-tbl-bar">
                <div class="opm-ls-tabs">
                  <button type="button" data-ls-v="merged" class="opm-ls-pill is-active" aria-pressed="true">المجمع بالشروط (<span id="opmLsTMerged">0</span>)</button>
                  <button type="button" data-ls-v="orig" class="opm-ls-pill" aria-pressed="false">الأصلية (<span id="opmLsTOrig">0</span>)</button>
                  <button type="button" data-ls-v="borg" class="opm-ls-pill" aria-pressed="false">البرج (<span id="opmLsTBorg">0</span>)</button>
                  <button type="button" data-ls-v="mokh" class="opm-ls-pill" aria-pressed="false">المختبر (<span id="opmLsTMokh">0</span>)</button>
                </div>
                <input id="opmLsQBox" type="search" class="opm-ls-search" aria-label="البحث في المعاينة" placeholder="الاسم أو الساب أو أي قيمة">
              </div>
              <div class="opm-ls-tbl-wrap">
                <table class="opm-ls-tbl"><thead id="opmLsTHead"></thead><tbody id="opmLsTBody"></tbody></table>
                <div id="opmLsTEmpty" class="opm-ls-empty" hidden>لا توجد صفوف هنا.</div>
              </div>
              ${pager("Results")}
            </div>
          </section>
        </main>
      </div>
    `,document.body.appendChild(e),bindLabPaging(),l.dateIso=h(),c("opmLsDateInp").value=l.dateIso,c("opmLsDateTag").textContent=f(l.dateIso),c("opmLsDateInp").addEventListener("change",(e=>{l.dateIso=e.target.value||h(),c("opmLsDateTag").textContent=f(l.dateIso),(l.processed||processing)&&B()})),c("opmLsCloseBtn").addEventListener("click",j),e.addEventListener("cancel",event=>{event.preventDefault();j();}),t("opmLsDropBorg","opmLsInBorg","borg"),t("opmLsDropMokh","opmLsInMokh","mokhtabar"),c("opmLsBtnBorg").addEventListener("click",(()=>c("opmLsInBorg").click())),c("opmLsBorgEmpty").addEventListener("click",(()=>c("opmLsInBorg").click())),c("opmLsBtnMokh").addEventListener("click",(()=>c("opmLsInMokh").click())),c("opmLsMokhEmpty").addEventListener("click",(()=>c("opmLsInMokh").click())),["opmLsBorgList","opmLsMokhList"].forEach((e=>c(e).addEventListener("click",(e=>{const t=e.target.closest("button[data-del]");t&&(l.files=l.files.filter((e=>e.id!==t.dataset.del)),invalidateResults(),w(),updateUploadState())})))),c("opmLsRunBtn").addEventListener("click",()=>B(true)),c("opmLsDemoBtn").addEventListener("click",O),c("opmLsResetBtn").addEventListener("click",resetLabTool),c("opmLsAdvBtn").addEventListener("click",(()=>{const map=c("opmLsAdvBox");map.hidden=!map.hidden;c("opmLsAdvBtn").setAttribute("aria-expanded",String(!map.hidden));if(!map.hidden)paintColumnMap()})),c("opmLsApplyMapBtn").addEventListener("click",(()=>{e.querySelectorAll(".opm-ls-msel").forEach((e=>{l.colMap[e.dataset.lab+"|"+e.dataset.o]=e.value})),B()})),e.querySelectorAll("[data-ls-force]").forEach((t=>t.addEventListener("click",(()=>{l.forceLab=t.dataset.lsForce,e.querySelectorAll("[data-ls-force]").forEach((e=>e.classList.toggle("is-active",e===t))),l.processed&&!processing&&(resultRevision++,resultPage=0,C(),$())})))),e.querySelectorAll("[data-ls-v]").forEach((t=>t.addEventListener("click",(()=>{l.view=t.dataset.lsV,resultPage=0,e.querySelectorAll("[data-ls-v]").forEach(e=>{e.classList.toggle("is-active",e===t);e.setAttribute("aria-pressed",String(e===t));}),T()})))),e.querySelectorAll("[data-ls-site]").forEach((e=>e.addEventListener("click",(()=>{document.body.dataset.opmLabSite=e.dataset.lsSite,I(),(l.processed||processing)&&B()})))),c("opmLsQBox").addEventListener("input",(e=>{l.q=e.target.value;resultPage=0;++searchTurn;clearTimeout(searchTimer);searchTimer=setTimeout(T,140)})),c("opmLsExpOrig").addEventListener("click",(()=>D("orig"))),c("opmLsExpBoth").addEventListener("click",(()=>D("both"))),c("opmLsExpBorg").addEventListener("click",(()=>D("borg"))),c("opmLsExpMokh").addEventListener("click",(()=>D("mokh"))),e}();I();
if(e.hidden) e.returnFocus=active;
e.hidden=false;
if(!e.open)e.showModal();
document.body.classList.add("opm-ls-open");
updateUploadState();
c("opmLsCloseBtn").focus();
}
function j(){
  const overlay=c("opmLabSheetsOverlay");
  if(!overlay || overlay.hidden) return;
  overlay.close();
  overlay.hidden=true;
  document.body.classList.remove("opm-ls-open");
  overlay.returnFocus?.focus();
  overlay.returnFocus=null;
}
window.OPMSessionModules.subscribe(I);
document.addEventListener("dashboardRegionChanged",I);
window.OPMLabSheetsTool = Object.freeze({open:R, close:j, reset:resetLabTool});
})();
