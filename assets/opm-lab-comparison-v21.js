!function(){"use strict";if(window.__OPM_GOOGLE_LAB_V39__)return;window.__OPM_GOOGLE_LAB_V39__=!0;const e="1zUal4mM2_m9HKDkku0Efk_zKNbIK5QI65xHt2a3xHP8",t="2026-01-01",n="2026-01-01",o=6e5,R={fromCache:!1,cacheError:!1,loaded:!1,loading:!1,error:"",checked:0,attempted:0,rows:[],auditRows:[],sheetColumns:{},discarded:null,filter:"all",autoFilter:!0,resultFilter:"all",type:"all",labFamily:"all",duplicateFilter:"all",calendarMode:"ours",preset:"all",from:n,to:"",pageSize:75,page:0,cache:null,scopedCache:null,advancedOpen:!1,search:""},s=e=>document.getElementById(e),N="opm:excelsync:2026:v110-confirmed-service:"+e;let K=null,pe=null;function l(e,t,cacheKey=N){return new Promise(((n,o)=>{if(!("indexedDB"in window))return o(Error("IndexedDB unavailable"));let R=!1,K=null,pe=null;const he=setTimeout((()=>l(Error("Cache timeout"))),7e3);function l(e,t){if(!R){R=!0,clearTimeout(he);try{K?.close()}catch(e){}e?o(e):n(t)}}try{const n=indexedDB.open("health-moh-cache",1);n.onupgradeneeded=()=>{const e=n.result;e.objectStoreNames.contains("snapshots")||e.createObjectStore("snapshots")},n.onblocked=()=>l(Error("Cache locked")),n.onerror=()=>l(n.error||Error("Cache open failed")),n.onsuccess=()=>{if(K=n.result,R)K.close();else try{pe=K.transaction("snapshots","read"===e?"readonly":"readwrite");const n=pe.objectStore("snapshots"),o="read"===e?n.get(cacheKey):n.put(t,cacheKey);o.onsuccess=()=>{"read"===e&&(be=o.result)},pe.oncomplete=()=>l(null,"read"!==e||be),pe.onerror=()=>l(pe.error||Error("Cache transaction failed")),pe.onabort=()=>l(pe.error||Error("Cache transaction aborted"))}catch(e){l(e)}}}catch(e){l(e)}let be=null}))}const c=e=>String(e??"").replace(/[&<>"']/g,(e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[e]))),u=e=>String(e??"").replace(/[\u200e\u200f\uFEFF]/g,"").trim(),p=e=>(e=>u(e).replace(/[٠-٩]/g,(e=>String("٠١٢٣٤٥٦٧٨٩".indexOf(e)))).replace(/[۰-۹]/g,(e=>String("۰۱۲۳۴۵۶۷۸۹".indexOf(e)))))(e).normalize("NFKC").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/ـ/g,"").replace(/\s+/g," ").toLowerCase(),opmDigitsOnly=e=>{const n=e.length;let c=e.charCodeAt(0);if(c<49||c>57)return!1;for(let i=1;i<n;i++){c=e.charCodeAt(i);if(c<48||c>57)return!1}return!0},m=e=>typeof e==="string"&&(e===""||opmDigitsOnly(e))?e:window.__opmNormalizeId(e);function b(e){return window.__opmDate.parse(e,"dmy")}const opmTodayFmt=new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Cairo",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});let opmTodayValue="",opmTodayUntil=0;function h(){const now=Date.now();if(now<opmTodayUntil)return opmTodayValue;const e=Object.fromEntries(opmTodayFmt.formatToParts(now).map((e=>[e.type,e.value])));opmTodayValue=e.year+"-"+e.month+"-"+e.day;const left=((23-e.hour)*3600+(59-e.minute)*60+(60-e.second))*1e3-now%1e3;opmTodayUntil=now+Math.max(0,Math.min(1e3,left));return opmTodayValue}const f=(e,t)=>new Date(Date.parse(e+"T12:00:00Z")+864e5*t).toISOString().slice(0,10),w=e=>/^\d{4}-\d{2}-\d{2}$/.test(e||"")?`${e.slice(8)}/${e.slice(5,7)}/${e.slice(0,4)}`:"—";function g(){const e=h()>LAB_LAST_DAY?LAB_LAST_DAY:h(),t=R.from||n,o=R.to||e;return{from:t<n?n:t,to:o>e?e:o}}const y=(e,t)=>{for(const n of t){const t=e.findIndex((e=>p(e)===p(n)));if(t>=0)return t}return-1},_=(e,t,n)=>{const o=y(e,t);return o>=0?o:e.findIndex((e=>n.test(p(e))))},v=(e,t=!1)=>e?t&&null!=e.f?String(e.f):null!=e.v?String(e.v):String(e.f??""):"",S=e=>{const t=p(e);return!/^(?:لم|لا|غير|ليس|not|no)\s*(?:يتم\s*)?(?:يرفض|رفض|refus|declin|reject)/i.test(t)&&/رفض|رافض|امتنع|refus|declin|reject/i.test(t)},x=e=>{const t=p(e).replace(/[\u200b-\u200d\u2060]/g,"").trim();return/^(?:نعم|yes)(?:[\s.،,;:!✔✅✓☑]*|\s*[-–]\s*(?:تم (?:عمل|اجراء|إجراء) التحليل|تم التنفيذ))$/i.test(t)||/^(?:done|completed|تم التحليل|تم عمل التحليل|اجري التحليل|اجراء التحليل|تم اجراء التحليل|تم التنفيذ|تم عمل fit)$/i.test(t)},$=e=>/تسليم.*(انبوب|كوب|كب)|استلام.*(انبوب|كوب|كب)|تم تسليم|تم استلام|handover|tube|cup/i.test(p(e)),L=e=>{const t=p(e);return!/^(?:لم|لا|غير|ليس|not|no)\s*(?:يتم\s*)?(?:سحب|عمل|اجراء|اجري|بدء|بدا|بدأ)/i.test(t)&&(/سحب.*(عين|دم)|تم سحب|تم عمل|تم التحليل|drawn|collected|sample/i.test(t)||x(e))},E=e=>{const t=p(e);return!/^(?:لم|لا |ليس|غير|not |no |لم يتم|لم يبدا)/.test(t)&&/(?:بد[اأء]|بدء|بدأ|started|in progress|in-progress|جاري التنفيذ|جارى التنفيذ|قيد التنفيذ)/i.test(t)&&!/(?:لم يبدا|لم يبدأ|not started|not done|لم يتم)/.test(t)};let excelCellCache = new WeakMap(), excelColumnKey = "";
function A(e){if("error"===e?.status||!e?.table)throw Error("تعذر قراءة Excel_Sync؛ تأكد من صلاحية العرض.");const n=(e.table.cols||[]).map((e=>u(e.label||e.id||""))),o=_(n,["sap","رقم SAP","رقم الساب"],/^(?:رقم\s*)?sap$|^رقم الساب$|كود العامل/),R=_(n,["رقم البطاقة","الرقم القومي","nid"],/رقم.*(?:البطاق|القوم)|national\s*id/),N=_(n,["fullname","اسم العامل","الاسم","اسم الموظف"],/اسم.*(?:عامل|موظف)|^الاسم$/),K=_(n,["تاريخ حضور المعمل","تاريخ حضور العامل للمعمل","تاريخ المعمل","تاريخ التسجيل"],/تاريخ.*(?:حضور|تسجيل|معمل)/),pe=_(n,["موقف تحليل ال fit","موقف تحليل fit","موقف تحليل FIT"],/^(?=.*\bfit\b)(?=.*(?:تحليل|موقف|حاله|status))(?!.*(?:انبوب|استلام|تسليم)).*$/),he=_(n,["موقف استلام انبوبة ال fit","موقف استلام انبوبة fit","استلام انبوبة","تم تسليم الانبوبة"],/^(?=.*(?:انبوب|كوب|استلام|تسليم))(?:(?=.*\bfit\b)|(?=.*انبوب)).*$/),be=_(n,["موقف تحليل ال PSA","موقف تحليل PSA","موقف تحليل psa"],/^(?=.*\bpsa\b)(?=.*(?:تحليل|موقف|حاله|status)).*$/),fe=y(n,["اسم المعمل","المعمل","اسم معمل","اسم المختبر","lab","lab name","laboratory"]),op=_(n,["موقف التشغيل","موقف تشغيل","موقع التشغيل","مكان التشغيل","جهة التشغيل","فرع التشغيل","التشغيل","operating status","employment status","empStatus","emp_status"],/(?:موقف|موقع|مكان|جهه|فرع)\s*(?:ال)?تشغيل|operating\s*status|employment\s*status/);if(o<0&&R<0||K<0||pe<0&&he<0&&be<0)throw Error("الأعمدة الأساسية SAP / التاريخ / FIT / PSA غير مكتملة في Excel_Sync.");const columnKey = [o,R,N,K,pe,he,be,fe,op].join("|");
if (columnKey !== excelColumnKey) { excelColumnKey = columnKey; excelCellCache = new WeakMap(); }
const today = h(), excluded = {badDate:0,badIdentity:0,noAnalysis:0,beforeCoverage:0,beforeHistory:0};
const rows = [], auditRows = [];
for (const [index, row] of e.table.rows.entries()) {
    let cached = excelCellCache.get(row);
    if (!cached) {
        const cells = row.c || [];
        const idAt = column => m(v(cells[column])) || m(v(cells[column], true));
        const date = b(v(cells[K])) || b(v(cells[K], true)) || b(cells[K]?.v) || b(cells[K]?.f);
        const fitValue = u(v(cells[pe], true)), tubeValue = u(v(cells[he], true)), psaValue = u(v(cells[be], true));
        const fitStage = S(fitValue) || S(tubeValue) ? "refused" :
            x(fitValue) || x(tubeValue) ? "done" : $(fitValue) || $(tubeValue) ? "tube" : "";
        const psaStage = S(psaValue) ? "refused" : L(psaValue) ? "drawn" : E(psaValue) ? "started" : "";
        cached = {sap:idAt(o), nid:idAt(R), name:u(v(cells[N], true)), date,
            lab:u(v(cells[fe], true)), operatingStatus:op>=0?u(v(cells[op], true)):"", fitValue, tubeValue, psaValue, fitStage, psaStage};
        excelCellCache.set(row, cached);
    }
    if (!cached.sap && !cached.nid) { excluded.badIdentity++; continue; }
    const {sap, nid, name, date, lab, operatingStatus, fitValue, tubeValue, psaValue, fitStage, psaStage} = cached;
    const dateIssue = !date ? "missing" : date < t ? "before-coverage" : date > today || date > LAB_LAST_DAY ? "future" : "";
    if (dateIssue === "missing") excluded.badDate++;
    if (dateIssue === "before-coverage") excluded.beforeHistory++;
    if (dateIssue === "future") excluded.futureDate = (excluded.futureDate || 0) + 1;
    if (!fitStage && !psaStage) excluded.noAnalysis++;
    if (cached.index !== index || cached.dateIssue !== dateIssue) {
        const person = {sap,nid,name,date,lab,operatingStatus,index,dateIssue,confirmationYear:2026};
        cached.index = index;
        cached.dateIssue = dateIssue;
        cached.audit = {...person,fitValue,tubeValue,psaValue,fitStage,psaStage};
        cached.fit = fitStage ? {...person,type:"FIT",stage:fitStage,
            sourceText:fitValue + (tubeValue ? " | تأكيد الأنبوبة: " + tubeValue : "")} : null;
        cached.psa = psaStage ? {...person,type:"PSA",stage:psaStage,sourceText:psaValue} : null;
    }
    auditRows.push(cached.audit);
    if (cached.fit) rows.push(cached.fit);
    if (cached.psa) rows.push(cached.psa);
}
return {rows, auditRows, columns:{sap:n[o]||"",nid:n[R]||"",fit:n[pe]||"",psa:n[be]||"",tube:n[he]||"",date:n[K]||"",operatingStatus:op>=0?n[op]||"":""}, excluded};
}
function k(fresh,verification){return window.__opmReadGviz("https://docs.google.com/spreadsheets/d/"+e+"/gviz/tq?sheet=Excel_Sync&headers=1&tq="+encodeURIComponent("select *"),{priority:1,fresh:!!fresh,...verification})}function C(){const e=window.__mohLab?.rawRows?.()||[],t=[];for(let n=0;n<e.length;n++){const o=e[n];if(!o)continue;const R=b(o.execDate),N=u(o.type).toUpperCase();!R||"FIT"!==N&&"PSA"!==N||t.push({index:n,sap:m(o._mohSourceSap??o.sap),nid:m(o._mohSourceNid??o.nid),name:u(o.name),date:R,type:N,lab:u(o.labLabel||o.lab),raw:o})}return t}window.__opmRefreshGoogleAttendance=()=>refreshLabGroup(),window.__opmRefreshGoogleAttendanceSoft=()=>refreshLabGroup(),window.__opmConfirmExcelSync=()=>{if(R.loaded&&!R.loading){R.fromCache=false;R.error="";Se()}};window.__opmGoogleAttendanceSource=()=>({loaded:R.loaded,events:R.rows,auditRows:R.auditRows,columns:R.sheetColumns,discarded:R.discarded,checked:R.checked,cached:R.fromCache,error:R.error,loading:R.loading,changedAt:R.changedAt||"",coverageStart:n});
// Source-only reconciliation: do not request or apply identity correction.
function comparisonReady(){return I()}
function comparisonExportReady(){return P()}
function compareLaboratory(rows,labs,period,audit){return opmComparePeriod(rows,labs,period,audit)}

let he = null, cohortFlight = null, cohortError = "", cohortRetryAt = 0;
let verifiedLabPair = null, cohortRestore = null;
const cohortCacheKey = N + ":pair-v7";
const sameLabPair = pair => !!(pair?.excel && pair?.lab && R.hash === pair.excel &&
    window.__mohLab?.info?.().hash === pair.lab);

function notifyLabSnapshot(snapshot) {
    he = snapshot;
    he.labRows = he.labs.map(item => item.raw);
    Pe = _e();
    R.cache = R.scopedCache = null;
    window.__LAB_HANDOVER_REVISION__ = (window.__LAB_HANDOVER_REVISION__ || 0) + 1;
    document.dispatchEvent(new CustomEvent("opmLabSnapshotUpdated", {
        detail:{revision:window.__LAB_HANDOVER_REVISION__}
    }));
}

function D() {
    if (!sameLabPair(verifiedLabPair)) return false;
    const lab = window.__mohLab.info();
    if (!R.loaded || !lab.loaded || R.loading || lab.loading) return false;
    const key = verifiedLabPair.excel + "|" + verifiedLabPair.lab;
    if (he?.key === key) {
        he.excelChecked = R.checked;
        he.labTime = Number(lab.syncedAt || 0);
        return false;
    }
    notifyLabSnapshot({
        key, rows:R.rows, auditRows:R.auditRows, labs:C(),
        excelChecked:R.checked, labTime:Number(lab.syncedAt || 0)
    });
    return true;
}
function I() { return !!he; }
function P() {
    const lab = window.__mohLab?.info?.();
    return !!(he && !cohortFlight && !cohortError && !R.error && !lab?.error &&
        !R.fromCache && !lab?.cached && !verifiedLabPair?.cached && sameLabPair(verifiedLabPair));
}
function M() {
    const info = window.__mohLab?.info?.() || {};
    return {
        ready: I(), fresh:P(),
        excel: {loaded:R.loaded, loading:!!R.loading, error:R.error, cached:R.fromCache,
            at:R.checked, count:R.auditRows.length},
        lab: {loaded:!!info.loaded, loading:!!info.loading, error:info.error || "", cached:!!info.cached,
            at:Number(info.syncedAt || 0), count:window.__mohLab?.rawRows?.()?.length || 0}
    };
}
function F() {
    const info = M();
    if (cohortError || info.excel.error || info.lab.error) {
        return cohortError || info.excel.error || info.lab.error;
    }
    if (cohortFlight || info.excel.loading || info.lab.loading) return he ?
        "جارٍ التحقق من المصدرين · آخر مقارنة مكتملة معروضة." : "جارٍ التحقق من Excel_Sync والمعمل.";
    if (!he) return "بانتظار نسخة متوافقة من Excel_Sync والمعمل.";
    return info.fresh ? "" : "آخر مقارنة مكتملة محفوظة. يُتاح التصدير بعد التحقق من المصدرين.";
}
function restoreLabPair() {
    if (cohortRestore) return cohortRestore;
    cohortRestore = Promise.allSettled([K, window.__mohLab?.restore?.(), l("read", null, cohortCacheKey)])
        .then(results => {
            const saved = results[2].value;
            if (he || !saved || saved.version !== 1 || !saved.pair?.excel || !saved.pair?.lab ||
                !Array.isArray(saved.rows) || !Array.isArray(saved.auditRows) || !Array.isArray(saved.labs)) return;
            if (sameLabPair(saved.pair)) {
                verifiedLabPair = {...saved.pair, cached:true};
                D();
            } else {
                notifyLabSnapshot({key:saved.pair.excel + "|" + saved.pair.lab, rows:saved.rows,
                    auditRows:saved.auditRows, labs:saved.labs, excelChecked:saved.excelChecked, labTime:saved.labTime});
            }
        });
    return cohortRestore;
}
function refreshLabGroup(plan) {
    if (cohortFlight) return cohortFlight;
    if (document.documentElement.classList.contains("el-auth-locked") || navigator.onLine === false) {
        return Promise.resolve(false);
    }
    cohortFlight = Promise.resolve().then(async () => {
        await restoreLabPair();
        const revision = plan?.revision || await window.__opmWorkbookFence(e);
        const planned = plan ? [...plan.receipts.values()] : [];
        const excelReceipt = planned.find(row => row.params.sheet === "Excel_Sync" && row.revision === revision);
        const labReceipt = planned.find(row => row.params.gid === "129733076" && row.revision === revision);
        const lab = window.__mohLab;
        if (!lab?.refresh) throw Error("مصدر المعمل غير متاح.");
        const priorLab = lab.info();
        const reuseExcel = R.loaded && !R.loading && !!R.hash && R.hash === excelReceipt?.hash && excelReceipt.reuse !== false;
        const reuseLab = priorLab.loaded && !priorLab.loading && !!priorLab.hash && priorLab.hash === labReceipt?.hash && labReceipt.reuse !== false;
        const reads = await Promise.allSettled([
            reuseExcel || ge(true, false, {expectedRevision:revision, expectedHash:excelReceipt?.hash}),
            reuseLab || lab.refresh(true, {expectedRevision:revision, expectedHash:labReceipt?.hash})
        ]);
        const failed = reads.find(result => result.status === "rejected");
        if (failed) throw failed.reason;
        const liveLab = lab.info();
        if (!R.loaded || !R.hash || !reuseExcel && (R.error || R.fromCache || R.revision !== revision) ||
            !liveLab.loaded || !liveLab.hash || !reuseLab && (liveLab.error || liveLab.cached || liveLab.revision !== revision)) {
            throw Error(R.error || liveLab.error || "لم تتأكد نسخة متوافقة من Excel_Sync والمعمل.");
        }
        const pair = {excel:R.hash, lab:liveLab.hash, revision};
        if (document.documentElement.classList.contains("el-auth-locked") || !sameLabPair(pair) ||
            R.loading || lab.info().loading) return false;
        cohortError = "";
        cohortRetryAt = 0;
        verifiedLabPair = pair;
        if (reuseExcel) { R.error = ""; R.fromCache = false; }
        if (reuseLab) lab.confirmUnchanged();
        const changed = D();
        if (changed) {
            // Commit both inputs together. A later standalone update must not
            // replace a comparison that users may need while offline.
            l("write", {version:1, pair, rows:he.rows, auditRows:he.auditRows, labs:he.labs,
                excelChecked:he.excelChecked, labTime:he.labTime}, cohortCacheKey).catch(() => {});
            xe();
        }
        return true;
    }).catch(error => {
        cohortError = error.message || "تعذر التحقق من مقارنة المعمل.";
        cohortRetryAt = Date.now() + Math.max(1500, (Number(error.retryAfter) || 6) * 1000);
        return false;
    }).finally(() => {
        cohortFlight = null;
        document.dispatchEvent(new Event("labReviewSourceUpdated"));
        if (Ie()) me(false);
    });
    document.dispatchEvent(new Event("labReviewSourceUpdated"));
    return cohortFlight;
}
window.__opmRefreshLabGroup = refreshLabGroup;
function O(e,n){const o=(e||[]).slice(),R=new Set(o.map((e=>[e.type,m(e.sap)||"",m(e.nid)||"",e.date||"",e.stage||""].join("|"))));for(const e of n||[]){const n=b(e.date);if(!inLabYear(n))continue;const N=[["FIT",e.fitValue,e.tubeValue],["PSA",e.psaValue,""]];for(const[t,K,pe]of N){const N="FIT"===t?S(K)||S(pe)?"refused":x(K)||x(pe)?"done":"":S(K)?"refused":L(K)?"drawn":E(K)?"started":"";if(!["done","drawn"].includes(N))continue;const he=m(e.sap),be=m(e.nid),fe=[t,he,be,n,N].join("|");R.has(fe)||(R.add(fe),o.push({type:t,sap:he,nid:be,date:n,stage:N,name:e.name||"",lab:e.lab||"",operatingStatus:e.operatingStatus||"",index:Number(e.index||0),sourceText:K||"",_fromAudit:!0}))}}return o}window.__opmLabCommitted={key:()=>he?.key||"",rows:()=>he?.labRows||[]},window.__opmLabExecutive={snapshot:()=>he?{key:he.key,events:he.rows,audit:he.auditRows,labs:he.labs,info:M()}:null,compare:(e,t)=>he?opmComparePeriod(he.rows,he.labs,{from:e||"2026-01-01",to:t||h()},he.auditRows):null,hasApprovedResult:e=>H(e)};const opmCompareCache=[];function opmCompareAll(rows,labs,audit){const today=h();for(const c of opmCompareCache)if(c.rows===rows&&c.labs===labs&&c.audit===audit&&c.today===today)return c;const c={rows,labs,audit,today,all:window.__OPM_PERF__?window.__OPM_PERF__.run("lab-compare-full",(()=>z(rows,labs,{from:"0000-00-00",to:"9999-99-99"},audit))):z(rows,labs,{from:"0000-00-00",to:"9999-99-99"},audit),periods:new Map};opmCompareCache.unshift(c);opmCompareCache.length>3&&(opmCompareCache.length=3);return c}// Excel_Sync owns the comparison date. Only a lab-only record uses the lab date.
function opmComparisonDay(item) {
    return item?.excel ? item.excel.doneDate || item.excel.date || "" : item?.lab?.date || "";
}
function opmComparePeriod(rows,labs,period,audit){const c=opmCompareAll(rows,labs,audit),from=period.from,to=period.to,key=from+"|"+to;let list=c.periods.get(key);if(!list){const inside=d=>!!d&&d>=from&&d<=to;list=[];for(const item of c.all){if(!inside(opmComparisonDay(item)))continue;list.push(item)}c.periods.size>64&&c.periods.clear();c.periods.set(key,list)}return list.map(((item,index)=>({...item,index})))}
const LAB_LAST_DAY = "2026-12-31";
const V = value => Date.parse(value + "T12:00:00Z") / 864e5;
const B = (left, right) => Math.abs(V(left) - V(right));
const U = value => /^[23]\d{13}$/.test(m(value)) ? m(value) : "";
const G = value => !!window.__opmLabResultValue(value);
const H = record => !!record?.raw?.approved && G(record.raw.result);
const labResultDate = row => b(row.raw?.resultDate) || "";
const newest = (left, right) => right.date.localeCompare(left.date) || right.index - left.index;
const newestResult = (left, right) =>
    labResultDate(right).localeCompare(labResultDate(left)) || newest(left, right);
const inLabYear = date => !!b(date) && date >= t && date <= LAB_LAST_DAY && date <= h();

function opmDupNote(item) {
    const duplicates = item.duplicates;
    if (!duplicates) return "";
    const notes = [];
    if (duplicates.ours.length) notes.push("تسجيل مكرر عندنا (" + duplicates.ours.length + "): " + duplicates.ours.map(w).join("، "));
    if (duplicates.lab.length) notes.push("تسجيل مكرر بالمعمل (" + duplicates.lab.length + "): " + duplicates.lab.map(w).join("، "));
    return notes.join(" — ");
}
function opmDupBadge(item) {
    return item?.dupNote ? '<span class="opm193-dup" style="display:block;margin-top:2px;font-weight:600;opacity:.8">ⓘ ' +
        c(item.dupNote) + "</span>" : "";
}

function reconcileIdentities(ours, labs) {
    const sapToNid = new Map(), nidToSap = new Map();
    function index(map, key, value) {
        if (!map.has(key)) map.set(key, new Set());
        map.get(key).add(value);
    }
    for (const row of [...ours, ...labs]) {
        const sap = m(row.sap), nid = U(row.nid);
        if (!sap || !nid) continue;
        index(sapToNid, sap, nid);
        index(nidToSap, nid, sap);
    }
    return row => {
        let sap = m(row.sap), nid = U(row.nid);
        const nids = sapToNid.get(sap), saps = nidToSap.get(nid);
        const ambiguous = !sap && (saps?.size || 0) > 1 || !nid && (nids?.size || 0) > 1;
        if (!sap && saps?.size === 1) [sap] = saps;
        if (!nid && nids?.size === 1) [nid] = nids;
        return {
            sap, nid, key: sap || nid ? [row.type, sap, nid].join("|") : "",
            ambiguous: ambiguous || row.raw?.matchState === "identity-conflict",
            conflict: (nids?.size || 0) > 1 || (saps?.size || 0) > 1
        };
    };
}

function labEpisodes(group) {
    const {type, ours, labs} = group;
    if (type !== "PSA" || labs.length < 2) return [{ours, labs}];
    const byDay = new Map(), drawn = new Set(ours.map(row => row.date));
    for (const row of labs) {
        if (!byDay.has(row.date)) byDay.set(row.date, []);
        byDay.get(row.date).push(row);
    }
    const visits = [...byDay.entries()].sort(([a], [b]) => a.localeCompare(b));
    const episodes = [];
    let settledOn = "", previousApproved = null;
    for (const [date, records] of visits) {
        const datedDraw = records.some(row => !row.raw?.dateFromResult);
        const published = records.filter(H).sort(newestResult)[0];
        const resultDay = published && labResultDate(published);
        const confirmedNewVisit = datedDraw && (drawn.has(date) || !!resultDay && resultDay >= date);
        // A later lab entry needs evidence of a second draw after the first
        // result. A later duplicate with an empty result continues its episode.
        const separateDraws = !settledOn && previousApproved && published && datedDraw &&
            drawn.has(previousApproved.date) && drawn.has(date) &&
            !previousApproved.raw?.dateFromResult && u(previousApproved.raw.result) !== u(published.raw.result);
        if (!episodes.length || settledOn && date > settledOn && confirmedNewVisit || separateDraws) {
            episodes.push({ours: [], labs: [], date});
            settledOn = "";
            previousApproved = null;
        }
        const episode = episodes[episodes.length - 1];
        episode.labs.push(...records);
        if (published) previousApproved = published;
        if (resultDay && resultDay >= date && (!settledOn || resultDay < settledOn)) {
            settledOn = resultDay;
            episode.resultDay = resultDay;
        }
    }
    if (episodes.length === 1) return [{ours, labs}];
    const byDrawDate = new Map(episodes.map(episode => [episode.date, episode]));
    const unmatchedDays = new Map();
    for (const row of ours) {
        const sameDay = byDrawDate.get(row.date);
        if (sameDay) sameDay.ours.push(row);
        else {
            if (!unmatchedDays.has(row.date)) unmatchedDays.set(row.date, []);
            unmatchedDays.get(row.date).push(row);
        }
    }
    for (const [date, records] of [...unmatchedDays].sort(([a], [b]) => a.localeCompare(b))) {
        const nearest = episodes.reduce((best, episode) =>
            B(date, episode.date) < B(date, best.date) ? episode : best);
        const next = episodes[episodes.indexOf(nearest) + 1];
        // When the prior draw is linked and its result had already issued,
        // consider a new Excel draw for the next confirmed lab episode.
        const afterConfirmedDraw = next && !next.ours.length && nearest.ours.length &&
            nearest.resultDay && date > nearest.resultDay;
        (afterConfirmedDraw ? next : nearest).ours.push(...records);
    }
    return episodes;
}

function z(registrations, labRecords, period = {from: n, to: h()}, audit = []) {
    const ours = O(registrations, audit).filter(row => ["FIT", "PSA"].includes(row.type) && inLabYear(row.date));
    const labs = labRecords.filter(row => ["FIT", "PSA"].includes(row.type) && inLabYear(row.date));
    const identity = reconcileIdentities(ours, labs), groups = new Map();

    function add(row, source) {
        const person = identity(row);
        if (!person.key && source === "ours") return;
        const key = person.ambiguous || !person.key ? source + "|row:" + row.type + "|" + row.index + "|" + row.date : person.key;
        if (!groups.has(key)) groups.set(key, {type: row.type, person, events: [], ours: [], labs: []});
        const group = groups.get(key);
        if (source === "labs") group.labs.push(row);
        else {
            group.events.push(row);
            if (row.stage === "done" || row.stage === "drawn") group.ours.push(row);
        }
    }
    ours.forEach(row => add(row, "ours"));
    labs.forEach(row => add(row, "labs"));

    const items = [];
    for (const [key, group] of groups) {
        for (const episode of labEpisodes(group)) {
            const {ours, labs} = episode;
            if (!ours.length && !labs.length) continue;
            const own = ours.slice().sort(newest)[0] || null;
            const labResult = labs.filter(H).sort(newestResult)[0] || null;
            const recorded = !labResult ? labs.filter(row => G(row.raw?.result)).sort(newestResult)[0] : null;
            const lab = labResult || recorded || labs.filter(row => row.raw?.approved).sort(newest)[0] ||
                labs.slice().sort(newest)[0] || null;
            const excelOperatingStatus = own ? (u(own.operatingStatus) || u(ours.slice().sort(newest).find(r => u(r.operatingStatus))?.operatingStatus) || u(group.events.slice().sort(newest).find(r => u(r.operatingStatus))?.operatingStatus)) : "";
            const excel = own ? {...own, operatingStatus: excelOperatingStatus, stage:"done", periodStage:"done", periodDate:own.date,
                doneDate: own.date, events: group.events} : null;
            const kind = excel && lab ? (lab.date === excel.date ? "matched" : "other") : excel ? "excelOnly" : "labOnly";
            const identityWarning = group.person.ambiguous || group.person.conflict && kind !== "matched" && kind !== "other";
            const row = {
                kind, excel, lab, labResult, labCount: labs.length, labIdentityKey: key,
                identityWarning, dateDifference: excel && lab ? B(excel.date, lab.date) : null,
                reviewReason: identityWarning ? "تحتاج هوية التسجيل إلى مراجعة قبل ربطها بأحد المصدرين." : "",
                unmatchedReason: kind === "labOnly" && !identityWarning ? "لا يوجد تسجيل مؤهل لنفس التحليل في Excel_Sync." : "",
                duplicateRecords: {ours: ours.filter(row => row !== own), lab: labs.filter(row => row !== lab)}
            };
            row.duplicates = {
                ours: row.duplicateRecords.ours.map(row => row.date).sort(),
                lab: row.duplicateRecords.lab.map(row => row.date).sort()
            };
            row.dupNote = opmDupNote(row);
            const day = opmComparisonDay(row);
            if (day >= period.from && day <= period.to) items.push(row);
        }
    }
    items.sort((left, right) => opmComparisonDay(right).localeCompare(opmComparisonDay(left)) ||
        (left.excel || left.lab).index - (right.excel || right.lab).index);
    return items.map((item, index) => ({...item, index}));
}

  function matchesDuplicate(item){
    const ours=!!item.duplicates?.ours?.length,lab=!!item.duplicates?.lab?.length;
    return R.duplicateFilter==='all'||(R.duplicateFilter==='any'?ours||lab:R.duplicateFilter==='ours'?ours:R.duplicateFilter==='lab'?lab:ours&&lab);
  }
  function duplicateControls(){
    return '<label class="opm56-duplicate-filter">التكرار<select data-gs56-duplicates aria-label="فلترة التسجيلات المكررة">'+[['all','كل التسجيلات'],['any','كل المكررات'],['ours','مكرر في تسجيلنا'],['lab','مكرر في المعمل'],['both','مكرر في المصدرين']].map(([value,label])=>'<option value="'+value+'"'+(R.duplicateFilter===value?' selected':'')+'>'+label+'</option>').join('')+'</select></label>';
  }
  function expectedLabName(item){return u(item.excel?.lab)||'غير محدد في تسجيلنا';}
  function missingLabDetail(item){return 'المعمل المطلوب: '+expectedLabName(item);}
  function duplicateExportRows(items){
    const rows=[['SAP','الاسم','الرقم القومي','التحليل','مصدر التكرار','تاريخ التسجيل المكرر','المعمل','الحالة في المصدر','النتيجة','تاريخ النتيجة','تاريخ التسجيل المعتمد']];
    for(const item of items)for(const source of ['ours','lab'])for(const row of item.duplicateRecords?.[source]||[]){
      const side=item.excel||item.lab;
      rows.push([employeeDisplaySap(item),side.name||'',side.nid||'',side.type||'',source==='ours'?'تسجيلنا — Excel_Sync':'تسجيل المعمل',row.date||'',row.lab||'',source==='ours'?row.sourceText||J(row):row.raw?.status||'',source==='lab'?row.raw?.result||'':'',source==='lab'?b(row.raw?.resultDate)||'':'',source==='ours'?item.excel?.doneDate||item.excel?.date||'':item.lab?.date||'']);
    }
    return rows;
  }
  function personKeyer(items, verifiedOnly = false) {
    const identity = reconcileIdentities(items.flatMap(item => item.excel ? [item.excel] : []),
        items.flatMap(item => item.lab ? [item.lab] : []));
    return side => {
        if (!side) return "";
        const {sap, nid, ambiguous, conflict} = identity(side);
        return !ambiguous && (!verifiedOnly || !conflict) && (sap || nid) ? sap + "|" + nid : "";
    };
}function peopleSummary(items, pick, key = personKeyer(items)) {
        const people = new Map;
        for (const it of items) {
            const side = pick(it);
            if (!side) continue;
            const k = key(side) || side;
            let p = people.get(k);
            p || (p = {
                key: k,
                name: "",
                sap: "",
                nid: "",
                items: [],
                types: new Set
            }, people.set(k, p));
            p.name || (p.name = side.name || it.excel?.name || it.lab?.name || ""), p.sap || (p.sap = m(side.sap) || m(it.excel?.sap) || m(it.lab?.sap) || employeeDisplaySap(it) || ""), 
            p.nid || (p.nid = U(side.nid) || U(it.excel?.nid) || U(it.lab?.nid) || ""), p.items.push(it), 
            p.types.add(side.type || it.excel?.type || it.lab?.type || "");
        }
        return [ ...people.values() ].sort((a, b) => String(a.name).localeCompare(String(b.name), "ar"));
    }function dateDirection(e){if(e.kind!=="other")return e.kind;const t=b(e.excel?.doneDate||e.excel?.date),n=b(e.lab?.date);return t&&n?n<t?"earlier":n>t?"later":"matched":"other"}function matchesRegistration(e,t){return t==="matchedAny"?["matched","other"].includes(e.kind):t==="earlier"||t==="later"?dateDirection(e)===t:e.kind===t}function comparisonScope(items) {
    return items.filter(item => matchesDuplicate(item) &&
        (R.resultFilter === "all" || W(item).status === R.resultFilter));
}

const resultPeopleFilters = new Set(["pending", "partial", "published", "resultIdentity"]);

function pairedRegistrations(items, paired) {
    return paired ? oe(items).filter(row => row.members.length > 1).flatMap(row => row.members) : items;
}

function resultPeopleGroups(items, paired) {
    const buckets = Object.fromEntries([...resultPeopleFilters].map(key => [key, {
        items: [], people: 0, withResult: 0, withoutResult: 0
    }]));
    const keyFor = personKeyer(items, true);
    const inScope = pairedRegistrations(items.filter(item => item.lab), paired);
    const people = new Map();
    const identities = new Map();
    for (const item of inScope) {
        const key = item.identityWarning ? "" : keyFor(item.lab);
        const published = W(item).status === "published";
        identities.set(item, {key, published});
        if (!key) continue;
        const mask = people.get(key) || 0;
        people.set(key, mask | (published ? 1 : 2));
    }
    const stateFor = mask => mask === 3 ? "partial" : mask === 1 ? "published" : "pending";
    for (const mask of people.values()) buckets[stateFor(mask)].people++;
    for (const item of inScope) {
        const {key, published} = identities.get(item);
        const bucket = buckets[key ? stateFor(people.get(key)) : "resultIdentity"];
        bucket.items.push(item);
        bucket[published ? "withResult" : "withoutResult"]++;
    }
    return buckets;
}

function selectedRegistration(items, filter, paired) {
    const selected = items.filter(item => filter === "duplicates" ||
        (filter === "all" ? !!item.excel : matchesRegistration(item, filter)));
    return pairedRegistrations(selected, paired);
}

function X(items, scope = comparisonScope(items), groups) {
    if (R.autoFilter && R.duplicateFilter === "all" && comparisonReady()) {
        R.filter = scope.some(item => item.excel) ? "all" : scope.some(item => item.kind === "labOnly") ? "labOnly" : "all";
    }
    if (resultPeopleFilters.has(R.filter)) {
        const results = groups || resultPeopleGroups(items.filter(matchesDuplicate), R.type === "paired");
        return results[R.filter].items;
    }
    return selectedRegistration(scope, R.filter, R.type === "paired");
}
const fe={matched:"مطابق في نفس اليوم",other:"تاريخ مختلف بين المصدرين",excelOnly:"لا يوجد تسجيل معمل مطابق — حسب آخر تحديث",labOnly:"في المعمل فقط — راجع الربط",review:"تعارض يحتاج مراجعة"};function Z(e){const t=e?.labResult?.raw||(e?.lab?.raw?.approved?e.lab.raw:null);return t?.approved&&G(t.result)?{value:u(t.result),date:b(t.resultDate)||""}:null}function W(item) {
    const approved = Z(item);
    if (approved) return {status:"published", title:"النتيجة ظهرت ومعتمدة", detail:approved.value, date:approved.date};
    const record = item.lab?.raw;
    if (!record) return {status:"no-lab", title:"لا توجد نتيجة من المعمل", detail:"لا يوجد سجل معمل مطابق للطلب.", date:""};
    if (G(record.result)) return {status:"recorded", title:"نتيجة مسجلة بانتظار الاعتماد", detail:u(record.result), date:b(record.resultDate)};
    if (record.approved) return {status:"missing-result", title:"اعتماد بلا قيمة نتيجة", detail:"قيمة النتيجة فارغة في المعمل وتحتاج مراجعة.", date:""};
    return {status:"pending", title:"النتيجة لم تظهر بعد", detail:u(record.status) || "تسجيل معمل بانتظار النتيجة", date:""};
}function J(e){return e?"done"===e.stage?"FIT"===e.type?"نعم FIT":"تم سحب عينة PSA":"refused"===e.stage?"رفض عمل "+(e.type||"التحليل"):"started"===e.stage?"بدأ خدمة PSA":"tube"===e.stage?"تم تسليم أنبوبة FIT":"—":"—"}function Q(e){return e&&e.periodStage?"done"===e.periodStage?"FIT"===e.type?"نعم FIT":"تم سحب عينة PSA":"refused"===e.periodStage?"رفض عمل "+(e.type||"التحليل"):"started"===e.periodStage?"بدأ خدمة PSA":"tube"===e.periodStage?"تم تسليم الأنبوبة":"":""}function Y(e){const t=e.excel||{};if(e.reviewReason)return e.reviewReason;if(e.kind==="excelOnly")return missingLabDetail(e)+" · لا يوجد تسجيل مطابق حسب آخر تحديث";if("other"===e.kind)return t.periodStage&&t.periodStage!==t.stage&&"done"===t.stage?"مكتمل لاحقًا: "+J(t)+" بتاريخ "+w(t.doneDate||t.date)+" · المعمل "+w(e.lab?.date):(dateDirection(e)==="earlier"?"تاريخ سابق — المعمل قبل تسجيلنا (":"تاريخ لاحق — المعمل بعد تسجيلنا (")+e.dateDifference+" يوم): Excel_Sync "+w(t.doneDate||t.date)+" · المعمل "+w(e.lab?.date);if(("tube"===e.kind||"tubeLab"===e.kind)&&t.periodStage&&t.periodStage!==t.stage){if("done"===t.stage)return"ظهر لاحقًا "+J(t)+" بتاريخ "+w(t.doneDate||t.date);if("refused"===t.stage)return"انتهى لاحقًا بالرفض بتاريخ "+w(t.date)}return e.reviewReason||e.unmatchedReason||fe[e.kind]||"مراجعة"}function ee(){if(!comparisonReady())return[];const{from:e,to:t}=g();if(e>t)return[];const n=window.__dataRevision||0,o=[e,t,window.__LAB_HANDOVER_REVISION__||0,n,"lab-anchor-v191"].join("|");if(R.cache?.key===o)return R.cache.items;const N=window.__OPM_PERF__.run("lab-reconcile",(()=>compareLaboratory(he?.rows||R.rows,he?.labs||C(),{from:e,to:t},he?.auditRows||R.auditRows)));for(const e of N)e.searchText=p([e.excel?.name,e.lab?.name,e.excel?.sap,e.lab?.sap,e.excel?.nid,e.lab?.nid,e.lab?.lab].join(" "));return R.cache={key:o,items:N},N}function labFamily(value){
 const text=p(value).replace(/[\u064b-\u065f\u0670]/g,'').replace(/[_–—-]+/g,' ');
 const borg=/(?:^|[^a-z])(?:(?:el|al)\s*)?borg(?:$|[^a-z])/.test(text)||text.includes('البرج');
 const mokhtabar=/(?:^|[^a-z])(?:(?:el|al)\s*)?mokhtab(?:ar|er)(?:$|[^a-z])/.test(text)||text.includes('المختبر');
 return borg&&mokhtabar?'ambiguous':borg?'borg':mokhtabar?'mokhtabar':text?'other':'unknown';
}
function itemLabFamily(item){
 const side=item.lab;return labFamily(side?(side.raw?.lab||side.lab||''):(item.excel?.lab||''));
}
function matchesLabFamily(item){const family=itemLabFamily(item);return R.labFamily==='all'||(R.labFamily==='other'?!['borg','mokhtabar'].includes(family):family===R.labFamily)}
// Display identity only. Source identifiers still drive reconciliation and counts.
let employeeDisplayIndexCache=null,employeeReferenceTask=null,employeeReferenceAttempted=false,employeeReferenceRetryAt=0,employeeReferenceAttempts=0,employeeIdentityRevision=0;
for(const type of ['referenceWorkforceUpdated','lookupUpdated'])document.addEventListener(type,()=>{employeeDisplayIndexCache=null;employeeIdentityRevision++;R.scopedCache=null;if(document.body.dataset.activeTab==='dailyLab')me(false)});
document.addEventListener('elAuthStateChanged',event=>{if(event.detail?.locked){employeeDisplayIndexCache=null;R.scopedCache=null;employeeReferenceAttempted=false;employeeReferenceAttempts=0;employeeReferenceRetryAt=0}});
function ensureEmployeeReference(items){
 // A missing SAP in a lab-only row is not evidence that the workforce snapshot is stale.
 // Never force a full reference reload from a lab render when the reference is ready.
 if(window.__REFERENCE_WORKFORCE_READY__||window.__LOOKUP_STATE__?.loading||employeeReferenceTask||typeof window.loadLookupSheet!=='function'||!items.some(item=>!item.excel?.sap&&!item.lab?.sap&&/^\d{14}$/.test(m(item.lab?.nid))))return;
 if(employeeReferenceAttempted&&(employeeReferenceAttempts>=3||Date.now()<employeeReferenceRetryAt))return;
 const index=employeeDisplayIndex(items),missing=items.some(item=>!item.excel?.sap&&!item.lab?.sap&&!index.identities.has(m(item.lab?.nid)));if(!missing)return;
 employeeReferenceAttempted=true;employeeReferenceAttempts++;employeeReferenceRetryAt=Date.now()+60000;
 // Non-forced loading joins the existing cache/in-flight request. Explicit refresh remains available.
 employeeReferenceTask=Promise.resolve().then(()=>window.loadLookupSheet(false)).catch(()=>{}).finally(()=>{employeeReferenceTask=null;employeeDisplayIndexCache=null;R.scopedCache=null;employeeIdentityRevision++;document.dispatchEvent(new CustomEvent('opmEmployeeIdentityReady'))});
}
function employeeDisplayIndex(items=[]){
 const master=window.__ALL_DATA_MASTER||[],reference=window.__REFERENCE_WORKFORCE__||[],byNid=window.__REFERENCE_BY_NID||null,bySap=window.__REFERENCE_BY_SAP||null;
 const sources=[master,reference,byNid,bySap,items],revision=[window.__dataRevision||0,window.__opmReferenceRevision||0,master.length,reference.length,he?.key].join('|');
 if(employeeDisplayIndexCache?.revision===revision&&sources.every((row,i)=>row===employeeDisplayIndexCache.sources[i]))return employeeDisplayIndexCache;
 const identities=new Map,sapNids=new Map,referenceIdentities=new Map,referenceSapNids=new Map,neededNids=new Set,referenceNids=new Set,fallback=[master,he?.rows,he?.auditRows,he?.labs];
 for(const item of items)if(!item.excel?.sap&&!item.lab?.sap){const nid=m(item.excel?.nid||item.lab?.nid);if(/^\d{14}$/.test(nid))neededNids.add(nid)}
 function add(row,isReference=false){if(!row||typeof row!=='object')return;const nid=m(row.nid??row.nationalId),sap=m(row.sap);if(!neededNids.has(nid)||!sap)return;if(isReference)referenceNids.add(nid);if(!identities.has(nid))identities.set(nid,new Map);const text=u(row.sap).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/^'/,'').replace(/\.0+$/,'');identities.get(nid).set(sap,/^\d+$/.test(text)?text:sap);if(isReference){if(!referenceIdentities.has(nid))referenceIdentities.set(nid,new Map);referenceIdentities.get(nid).set(sap,/^\d+$/.test(text)?text:sap);if(!referenceSapNids.has(sap))referenceSapNids.set(sap,new Set)}}
 if(neededNids.size){
  for(const row of reference)add(row,true);for(const nid of neededNids)for(const row of byNid?.[nid]||[])add(row,true);
  for(const rows of fallback)if(Array.isArray(rows))for(const row of rows)add(row);
  const refSaps=new Set;for(const[nid,entries]of identities)for(const sap of entries.keys()){sapNids.set(sap,new Set);if(referenceNids.has(nid))refSaps.add(sap)}
  function reverse(row,isReference=false){const sap=m(row?.sap),set=sapNids.get(sap);if(!set)return;const nid=m(row.nid??row.nationalId);if(/^\d{14}$/.test(nid)){set.add(nid);if(isReference)referenceSapNids.get(sap)?.add(nid)}}
  for(const row of reference)reverse(row,true);if(byNid)for(const rows of Object.values(byNid))if(Array.isArray(rows))for(const row of rows)reverse(row,true);
  for(const[sap]of sapNids)for(const row of bySap?.[sap]||[]){if(m(row.sap)&&m(row.sap)!==sap){sapNids.get(sap).add('conflict');referenceSapNids.get(sap)?.add('conflict');}reverse(row,true)}
  for(const rows of fallback)if(Array.isArray(rows))for(const row of rows)reverse(row);
 }
 return employeeDisplayIndexCache={sources,revision,identities,sapNids,referenceNids,referenceIdentities,referenceSapNids};
}


function resolvedEmployeeSap(item, prepared, index) {
 const referenceNid=m(item.lab?.nid),reference=index.referenceIdentities.get(referenceNid);
 if(item.kind==='labOnly'&&!item.excel&&!item.lab?.sap&&/^\d{14}$/.test(referenceNid)&&(!prepared?.nid||m(prepared.nid)===referenceNid)&&reference?.size===1){const [sap,display]=reference.entries().next().value,nids=index.referenceSapNids.get(sap);if(nids?.size===1&&nids.has(referenceNid))return display;}

    if (item.excel?.sap || item.lab?.sap || item.identityWarning || item.kind === 'review') return '';
    if (prepared?.matchState === 'identity-conflict' || prepared?.orgIdentityConflict || item.lab?.raw?.matchState === 'identity-conflict') return '';
    const nid = m(item.excel?.nid || item.lab?.nid), other = m(item.lab?.nid);
    if (!/^\d{14}$/.test(nid) || other && other !== nid || prepared?.nid && m(prepared.nid) !== nid) return '';
    const entry = index.identities.get(nid);
    if (entry?.size !== 1) return '';
    const [sap, display] = entry.entries().next().value, nids = index.sapNids.get(sap);
    if (nids?.size !== 1 || !nids.has(nid)) return '';
    for (const candidate of [prepared?.sap, item.lab?.raw?.sap]) if (m(candidate) && m(candidate) !== sap) return '';
    return display;
}
function employeeSapNote(item,prepared,index,sap){
 if(item.excel?.sap||item.lab?.sap)return 'رقم SAP في المصدر';
 if(sap)return index.referenceNids.has(m(item.lab?.nid||item.excel?.nid))?'من البيانات المرجعية بالرقم القومي'+(item.identityWarning||index.identities.get(m(item.lab?.nid))?.size>1?' · مقارنة التسجيل تحتاج مراجعة':' · مطابقة مرجعية مؤكدة'):'من بيانات العمالة · رقم قومي مطابق دون تعارض';
 const nid=m(item.excel?.nid||item.lab?.nid);if(!/^\d{14}$/.test(nid))return 'الرقم القومي غير مكتمل؛ لا يمكن استكمال الساب بأمان';
 const entries=index.identities.get(nid);if(item.identityWarning||item.kind==='review'||prepared?.matchState==='identity-conflict'||prepared?.orgIdentityConflict||item.lab?.raw?.matchState==='identity-conflict'||entries?.size>1||entries?.size===1&&(index.sapNids.get([...entries.keys()][0])?.size||0)>1)return 'تعارض هوية؛ لم يُنسب الساب إلى العامل';
 if(!window.__REFERENCE_WORKFORCE_READY__||window.__LOOKUP_STATE__?.loading)return 'بانتظار تأكيد البيانات المرجعية';if(window.__LOOKUP_STATE__?.error||window.__LOOKUP_STATE__?.cached)return 'تعذر تأكيد المرجع؛ أعد تحديث المصدر';return 'لا توجد مطابقة مؤكدة في بيانات العمالة';
}
function employeeDisplaySap(item) {
    return item?.excel?.sap || item?.lab?.sap || item?.employeeSap || '';
}

let periodScope;
    function te() {
        const {from, to} = g(), items = scopedComparisonRows();
        if (periodScope?.items === items && periodScope.from === from && periodScope.to === to) return periodScope.rows;
        const rows = items.filter(item => {
            const day = opmComparisonDay(item);
            return day >= from && day <= to;
        });
        periodScope = {items, from, to, rows};
        return rows;
    }
function excelOperatingScope(value) {
    const text = p(value)
        .replace(/[\u064b-\u065f\u0670]/g, "")
        .replace(/[ئ]/g, "ي")
        .replace(/[ؤ]/g, "و")
        .replace(/[\-_\/\\.,()\[\]{}:;،؛+|]+/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    if (!text || text === "غير محدد" || text === "—" || text === "-" || text === "لا يوجد") return null;
    const compact = text.replace(/(.)\1+/g, "$1");
    const hasQuesna = /قو?يسن[اه]|قوسين[اه]|قوسن[اه]|قسن[اه]|منوفيه/.test(compact) ||
        /(?:^|[^a-z])(?:qusn|qsn|q[uw]*[aeiy]*sna|k[uw]*[aeiy]*sna|menof[iy]a|menouf[iy]a|monuf[iy]a)(?:$|[^a-z0-9]|\d)/.test(compact);
    const hasBanha = /بنه[اه]|(?:^|\s)(?:ال)?بنه(?=$|\s|\d)/.test(compact) ||
        /(?:^|[^a-z])(?:bnha?|b[ae]nha)(?:$|[^a-z0-9]|\d)/.test(compact);
    const hasQalyoub = /قليوب(?!ي)|(?:^|\s)(?:ال)?قلوب(?=$|\s|\d)/.test(compact) ||
        /(?:^|[^a-z])(?:qlup|qlub|qlb|[qk]al[iy]?o?u?b)(?:$|[^a-z0-9]|\d)/.test(compact);
    const hasQalyoubia = /قليوبيه/.test(compact) || /(?:^|[^a-z])[qk]al[iy]?o?u?bia(?:$|[^a-z])/.test(compact);
    if (hasQuesna && !hasBanha && !hasQalyoub) return { region: "قويسنا", town: "", raw: u(value), norm: text };
    if (hasBanha && hasQalyoub) return { region: "بنها_قليوب", town: "", raw: u(value), norm: text };
    if (hasBanha) return { region: "بنها_قليوب", town: "banha", raw: u(value), norm: text };
    if (hasQalyoub) return { region: "بنها_قليوب", town: "qalyoub", raw: u(value), norm: text };
    if (hasQalyoubia) return { region: "بنها_قليوب", town: "", raw: u(value), norm: text };
    if (hasQuesna) return { region: "قويسنا", town: "", raw: u(value), norm: text };
    return { region: "other", town: "", raw: u(value), norm: text };
}
function matchesLabRegionScope(item, preparedRow) {
    const globalRegion = window.__dashboardRegion || "all";
    const region = (globalRegion === "all" && R.siteFilter && R.siteFilter !== "all") ? R.siteFilter : globalRegion;
    if (region === "all") return true;
    const opScope = excelOperatingScope(item?.excel?.operatingStatus);
    if (!opScope) {
        return !1 !== window.__opmRegionMatches?.(preparedRow, region) && !1 !== window.__townMatches?.(preparedRow);
    }
    const expectedRegion = region === "باقي_المواقع" ? "other" : region;
    if (opScope.region !== expectedRegion) return false;
    if (region === "بنها_قليوب" && window.__singleTown?.()) {
        return opScope.town === (window.__banhaQalyoubSubFilter || "");
    }
    if (region === "باقي_المواقع") {
        const otherSite = p(window.__otherRegionSiteFilter || "");
        if (otherSite && otherSite !== "all") {
            return opScope.norm === otherSite || opScope.norm.includes(otherSite) || otherSite.includes(opScope.norm);
        }
    }
    return true;
}
    function scopedComparisonRows() {
        if (!he) return [];
        const e = opmCompareAll(he.rows, he.labs, he.auditRows).all;
        if (!e.length) return e;
        const t = window.__mohLab?.scope?.() || {}, n = window.__orgFilters?.revision?.("moh-daily") || 0, o = [ he.key, h(), employeeIdentityRevision, window.__dataRevision || 0, window.__dashboardRegion || "all", window.__banhaQalyoubSubFilter || "", window.__otherRegionSiteFilter || "", t.type, t.status, t.provider, t.search, t.workplace, t.employment, n, R.labFamily, R.siteFilter || "all" ].join("|");
        if (R.scopedCache?.key === o) return R.scopedCache.items;
        ensureEmployeeReference(e);
        const identities = employeeDisplayIndex(e);
        const N = e.map((e, t) => {
            const n = e.lab?.raw ? {
                ...e.lab.raw
            } : {}, o = e.excel || {}, R = e.lab || {};
            return Object.assign(n, {
                sap: o.sap || R.sap || n.sap || "",
                nid: o.nid || R.nid || n.nid || "",
                name: o.name || R.name || n.name || "",
                type: o.type || R.type || "",
                execDate: opmComparisonDay(e),
                lab: R.lab || o.lab || n.lab || "",
                __opmItemIndex: t
            }), n.search = p([ n.name, n.sap, n.nid, n.lab, n.search ].join(" ")), n;
        });
        let K = N;
        try {
            const e = window.__mohLab?.prepareRows?.(N);
            Array.isArray(e) && e.length === N.length && (K = e);
        } catch (e) {
            console.warn("[V82] Workforce enrichment", e);
        }
        K.forEach((e, t) => {
            e.__opmItemIndex = t;
        });
        const displayItems = e.map((item, i) => {
            const sap = resolvedEmployeeSap(item, K[i], identities);
            const searchText = p([item.excel?.name,item.lab?.name,item.excel?.sap,item.lab?.sap,
                item.excel?.nid,item.lab?.nid,item.lab?.lab,sap].join(" "));
            return {...item,employeeSap:sap,searchText,employeeSapNote:employeeSapNote(item,K[i],identities,sap)};
        });
        K.forEach((row, i) => {
            row.sap = employeeDisplaySap(displayItems[i]);
            row.search = p([row.name,row.sap,row.nid,row.lab,row.phone,row.job,row.group,row.building,row.department,row.activity,row.org,row.workplace,row.empStatus,row.center,row.governorate,row.provider,row.result].join(' '));
        });
        let pe = K.filter((n, o) => {
            if (!matchesLabFamily(e[o])) return false;
            if (!matchesLabRegionScope(e[o], n)) return !1;
            if (t.workplace && n.workplaceKey !== t.workplace) return !1;
            if (t.employment && n.empStatus !== t.employment) return !1;
            if (t.provider && n.labKey !== t.provider) return !1;
            if ([ "FIT", "PSA" ].includes(t.type) && n.type !== t.type) return !1;
            const R = e[o];
            return !("approved" === t.status && !Z(R) || t.status && "approved" !== t.status && Z(R) || t.search && !p([ n.name, n.sap, n.nid, n.lab, n.search ].join(" ")).includes(p(t.search)));
        });
        try {
            const e = window.__orgFilters?.apply?.("moh-daily", pe);
            Array.isArray(e) && (pe = e);
        } catch (e) {
            console.warn("[V82] Organization filters", e);
        }
        const included = new Set(pe.map(row => row.__opmItemIndex));
        const be = displayItems.filter((item, index) => included.has(index));
        return R.scopedCache = {
            key: o,
            items: be
        }, be;
    }const ae=e=>"all"===R.type||"paired"===R.type||(e.excel?.type||e.lab?.type)===R.type;function ne(e) {
        return !R.focusPerson || [ e.excel, e.lab, e.employeeSap ? {sap:e.employeeSap,nid:e.excel?.nid||e.lab?.nid} : null ].some(e => e && window.__opmIdentityMatch(e, R.focusPerson));
    }

function oe(items) {
    const rows = [], byPerson = new Map();
    const identify = personKeyer(items, true);
    const side = item => item.excel || item.lab;
    const dates = item => [item.excel?.doneDate || item.excel?.date, item.lab?.date].filter(Boolean);
    for (const item of items) {
        const key = item.identityWarning ? "" : identify(side(item));
        const type = side(item)?.type;
        const anchors = dates(item);
        const candidates = key ? byPerson.get(key) || [] : [];
        const pair = candidates.find(group => {
            if (group.members.length !== 1) return false;
            const first = group.members[0], firstType = side(first)?.type;
            return firstType && type && firstType !== type && dates(first).some(day => anchors.includes(day));
        });
        if (pair) {
            pair.members.push(item);
        } else {
            const row = {members:[item]};
            rows.push(row);
            if (key) {
                candidates.push(row);
                byPerson.set(key, candidates);
            }
        }
    }
    for (const row of rows) {
        if (row.members.length > 1 && side(row.members[0])?.type !== "FIT") row.members.reverse();
    }
    return rows;
}

function labCardScope() {
    const search = p(R.search);
    return te().filter(ae).filter(ne).filter(item => !search || item.searchText.includes(search));
}
function se() { return X(labCardScope()); }

const labCardDefinitions = [
    ["all", "تسجيلاتنا في الفترة", "excel", ["review"]],
    ["matchedAny", "تسجيل المعمل المطابق لتسجيلنا", "excel", ["matched", "earlier", "later", "other"]],
    ["excelOnly", "المعمل لم يسجله", "excel", []],
    ["labOnly", "في المعمل فقط", "lab", []]
];

function re(items, resultGroups) {
    const counts = {};
    const key = personKeyer(items), paired = R.type === "paired";
    for (const [filter, , side] of labCardDefinitions) {
        const rows = selectedRegistration(items, filter, paired);
        const people = new Set(rows.map(row => key(row[side]) || row[side]));
        counts[filter] = rows.length;
        counts[filter + "People"] = people.size;
    }
    for (const filter of ["matched", "earlier", "later"]) {
        counts[filter] = selectedRegistration(items, filter, paired).length;
    }
    counts.results = resultGroups;
    counts.pendingEmpty = items.filter(item => W(item).status === "missing-result").length;
    return counts;
}

function ie() {
    if (!R.loaded) return R.error ? "فشل تحميل Excel_Sync: " + R.error : "جارٍ تحميل Excel_Sync…";
    const date = new Date(R.checked).toLocaleString("ar-EG", {timeZone: "Africa/Cairo"});
    return "Excel_Sync · " + (R.fromCache ? "آخر نسخة محفوظة: " : "آخر تحديث ناجح: ") + date +
        (R.error ? " · فشل أحدث تحديث" : "");
}

const labStatusIcons = {
    all: '<circle cx="12" cy="12" r="9"/><path d="m8 12 2.6 2.8L16.5 9"/>',
    matchedAny: '<path d="m4.5 12 4 4 7-8"/><path d="m10 12 4 4 7-8"/>',
    excelOnly: '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
    labOnly: '<path d="M9 3h6M10 3v7l-5.6 8.3A2 2 0 0 0 6.1 21h11.8a2 2 0 0 0 1.7-2.7L14 10V3"/><path d="M7.5 16h9"/>',
    pending: '<path d="M6 3h12M6 21h12M7 3c0 5 5 5 5 9s-5 4-5 9M17 3c0 5-5 5-5 9s5 4 5 9"/>'
};

function labResultCard(groups, num, ready) {
    const selected = resultPeopleFilters.has(R.filter);
    const {pending, published, partial, resultIdentity} = groups;
    const completeTitle = ready ? `${num(published.withResult)} نتيجة مسجّلة لهؤلاء الأشخاص` : "";
    const partialTitle = ready ? `${num(partial.withResult)} نتيجة مسجّلة و${num(partial.withoutResult)} تحليل بانتظار نتيجة` : "";
    const resultFilter = (key, label, value, unit, description) =>
        `<button type="button" class="opm184-chip opm26-result-option" data-gs39-filter="${key}" aria-controls="opm153LabTable"
          aria-pressed="${R.filter===key}"${description?` title="${c(description)}"`:""}>
          <span><i class="opm-lab-chip-check" aria-hidden="true">✓</i>${label}</span>
          <small><bdi>${num(value)}</bdi> ${unit}</small>
        </button>`;
    return `<article class="opm153-status-card opm184-status-card opm153-tone-pending opm26-lab-results${selected?" is-selected":""}"
        aria-labelledby="opm26LabResultTitle">
        <button type="button" class="opm158-card-main opm184-main" data-gs39-filter="pending" aria-controls="opm153LabTable" aria-pressed="${R.filter==="pending"}">
          <span class="opm184-card-heading">
            <span class="opm184-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${labStatusIcons.pending}</svg></span>
            <span class="opm153-card-title" id="opm26LabResultTitle">بانتظار النتيجة</span>
            ${R.filter==="pending"?'<span class="opm-lab-filter-check" aria-hidden="true">✓</span>':""}
          </span>
          <span class="opm153-card-metric"><strong class="opm184-count" dir="ltr">${num(pending.withoutResult)}</strong><small>تحليل بلا نتيجة</small></span>
          <span class="opm153-card-foot"><span>أشخاص بلا نتائج</span><bdi>${num(pending.people)}</bdi></span>
        </button>
        <div class="opm184-result-parts opm26-result-parts" role="group" aria-label="حالات النتائج الأخرى">
          ${resultFilter("published","كل النتائج ظهرت",published.people,"شخص",completeTitle)}
          ${resultFilter("partial","نتائج جزئية",partial.people,"شخص",partialTitle)}
          ${resultIdentity.items.length?resultFilter("resultIdentity","هوية تحتاج مراجعة",resultIdentity.items.length,"سجل",""):""}
        </div>
    </article>`;
}

function labStatusCards(counts, ready) {
    const num = value => ready ? Number(value || 0).toLocaleString("en-US") : "—";
    const chip = (key, label, body) => `<button type="button" class="opm184-chip" data-gs39-filter="${key}" aria-controls="opm153LabTable" aria-pressed="${R.filter === key}"><span><i class="opm-lab-chip-check" aria-hidden="true">✓</i>${label}</span>${body}</button>`;
    const matches = `<div class="opm184-match-parts" role="group" aria-label="تواريخ المطابقة">
        ${[["matched","نفس اليوم"],["earlier","المعمل قبلنا"],["later","المعمل بعدنا"]].map(([key,label]) =>
            chip(key,label,`<b dir="ltr">${num(counts[key])}</b>`)).join("")}
    </div>`;
    const cards = labCardDefinitions.map(([key, title, , related]) => {
        const selected = R.filter === key || related.includes(R.filter);
        return `<article class="opm153-status-card opm184-status-card opm153-tone-${key}${selected ? " is-selected" : ""}">
            <button type="button" data-gs39-filter="${key}" class="opm158-card-main opm184-main" aria-controls="opm153LabTable" aria-pressed="${R.filter === key}">
                <span class="opm184-card-heading"><span class="opm184-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${labStatusIcons[key]}</svg></span><span class="opm153-card-title">${title}</span>${selected ? '<span class="opm-lab-filter-check" aria-hidden="true">✓</span>' : ""}</span>
                <span class="opm153-card-metric"><strong class="opm184-count" dir="ltr">${num(counts[key])}</strong><small>تسجيل تحليل</small></span>
                <span class="opm153-card-foot"><span>عدد الأشخاص</span><bdi>${num(counts[key + "People"])}</bdi></span>
            </button>
            ${key === "matchedAny" ? matches : ""}
        </article>`;
    }).join("");
    return `<section class="opm153-status-panel opm184-status-panel" aria-label="حالات تسجيل المعمل">
        <div class="opm153-card-grid opm158-card-grid opm184-card-grid opm602-lab-cards" role="group" aria-label="فلترة جدول المعمل حسب الحالة">${cards}${labResultCard(counts.results,num,ready)}</div>
    </section>`;
}

function selectComparisonFilter(filter) {
    R.filter = filter;
    R.autoFilter = false;
    if (resultPeopleFilters.has(filter)) R.resultFilter = "all";
    const keepFocus = document.activeElement?.dataset.gs39Filter === filter;
    le(0);
    if (keepFocus) {
        document.querySelector(`#dailyLabDashboard button[data-gs39-filter="${filter}"]`)?.focus({preventScroll: true});
    }
}

function niceChartMax(val) {
    const v = Math.max(2, Number(val) || 0);
    const mag = Math.pow(10, Math.floor(Math.log10(v)));
    const norm = v / mag;
    const step = norm <= 1.2 ? 1.2 : norm <= 1.5 ? 1.5 : norm <= 2 ? 2 : norm <= 3 ? 3 : norm <= 4 ? 4 : norm <= 5 ? 5 : norm <= 6 ? 6 : norm <= 8 ? 8 : 10;
    return Math.ceil((step * mag) / 2) * 2;
}
function shortDateLabel(iso) {
    if (!iso || iso.length < 10) return iso || "";
    return iso.slice(8, 10) + "/" + iso.slice(5, 7);
}
function weekBucketStart(iso) {
    const dt = new Date(iso + "T12:00:00Z");
    if (Number.isNaN(dt.getTime())) return iso;
    dt.setUTCDate(dt.getUTCDate() - ((dt.getUTCDay() + 1) % 7));
    return dt.toISOString().slice(0, 10);
}
function monotoneCurvePath(pts) {
    if (!pts.length) return "";
    if (pts.length === 1) return `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
    const n = pts.length;
    const dx = [], dy = [], m = [];
    for (let i = 0; i < n - 1; i++) {
        dx.push(pts[i + 1].x - pts[i].x);
        dy.push(pts[i + 1].y - pts[i].y);
        m.push(dx[i] ? dy[i] / dx[i] : 0);
    }
    const t = new Array(n).fill(0);
    t[0] = m[0];
    t[n - 1] = m[n - 2];
    for (let i = 1; i < n - 1; i++) {
        t[i] = (m[i - 1] * m[i] <= 0) ? 0 : (m[i - 1] + m[i]) / 2;
    }
    for (let i = 0; i < n - 1; i++) {
        if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; }
        else {
            const a = t[i] / m[i], b = t[i + 1] / m[i], s = a * a + b * b;
            if (s > 9) {
                const k = 3 / Math.sqrt(s);
                t[i] = k * a * m[i];
                t[i + 1] = k * b * m[i];
            }
        }
    }
    let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < n - 1; i++) {
        const h = dx[i] / 3;
        const c1x = pts[i].x + h, c1y = pts[i].y + h * t[i];
        const c2x = pts[i + 1].x - h, c2y = pts[i + 1].y - h * t[i + 1];
        d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${pts[i + 1].x.toFixed(1)},${pts[i + 1].y.toFixed(1)}`;
    }
    return d;
}
const OPM_AR_MONTHS_LAB = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
function opmLabMonthLabel(ym) {
    const m = /^(\d{4})-(\d{2})$/.exec(String(ym || ""));
    if (!m) return String(ym || "");
    const idx = Math.max(0, Math.min(11, Number(m[2]) - 1));
    return OPM_AR_MONTHS_LAB[idx];
}
function buildLabTrendSeries(from, to) {
    const search = p(R.search);
    const allFiltered = scopedComparisonRows()
        .filter(ae)
        .filter(ne)
        .filter(item => !search || item.searchText.includes(search));
    const singleDay = from === to;
    const isFromJan = !singleDay && (R.preset === "all" || (String(from || "").endsWith("-01-01") && String(to || "").slice(0, 7) !== String(from || "").slice(0, 7)));
    const byDate = new Map();
    for (const item of allFiltered) {
        if (item.kind === "review" || !item.excel) continue;
        const d = item.excel.doneDate || item.excel.date;
        if (!d || d > to) continue;
        if (!singleDay && d < from) continue;
        const key = isFromJan ? d.slice(0, 7) : d;
        let rec = byDate.get(key);
        if (!rec) byDate.set(key, rec = { date: key, ours: 0, matched: 0 });
        rec.ours++;
        if (item.lab) rec.matched++;
    }
    let rows = [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
    let modeLabel = "";
    let weekly = false;
    const monthly = isFromJan;
    if (monthly) {
        modeLabel = "شهري · من يناير";
    } else if (singleDay) {
        if (rows.length > 14) rows = rows.slice(-14);
        modeLabel = rows.length > 1 ? `آخر ${rows.length} يوم` : "";
    } else if (rows.length > 31) {
        weekly = true;
        const wk = new Map();
        for (const r of rows) {
            const k = weekBucketStart(r.date);
            let rec = wk.get(k);
            if (!rec) wk.set(k, rec = { date: k, endDate: r.date, ours: 0, matched: 0 });
            if (r.date > rec.endDate) rec.endDate = r.date;
            rec.ours += r.ours;
            rec.matched += r.matched;
        }
        rows = [...wk.values()].sort((a, b) => a.date.localeCompare(b.date));
        modeLabel = "أسبوعي";
    }
    const totalOurs = rows.reduce((s, r) => s + r.ours, 0);
    const totalMatched = rows.reduce((s, r) => s + r.matched, 0);
    const perfectCount = rows.filter(r => r.ours > 0 && r.matched >= r.ours).length;
    return {
        rows,
        weekly,
        monthly,
        activeDate: monthly ? String(to || "").slice(0, 7) : (singleDay ? to : ""),
        modeLabel,
        totalOurs,
        totalMatched,
        perfectCount,
        rate: totalOurs ? Math.round((totalMatched / totalOurs) * 1000) / 10 : 0
    };
}
function renderLabTrendChart(ready, from, to) {
    if (!ready) return "";
    const data = buildLabTrendSeries(from, to);
    if (!data.rows.length) return "";

    const W = 1000, H = 240;
    const padL = 48, padR = 26, padT = 28, padB = 34;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const maxData = Math.max(1, ...data.rows.map(r => r.ours));
    const yMax = niceChartMax(maxData);
    const n = data.rows.length;
    const xAt = idx => n === 1 ? padL + plotW / 2 : padL + (idx / (n - 1)) * plotW;
    const yAt = val => padT + plotH - (val / yMax) * plotH;

    const oursPts = data.rows.map((r, i) => ({ x: xAt(i), y: yAt(r.ours) }));
    const matchPts = data.rows.map((r, i) => ({ x: xAt(i), y: yAt(r.matched) }));
    const oursPath = monotoneCurvePath(oursPts);
    const matchPath = monotoneCurvePath(matchPts);
    const baseY = (padT + plotH).toFixed(1);

    const oursArea = n > 1
        ? `${oursPath} L${oursPts[n - 1].x.toFixed(1)},${baseY} L${oursPts[0].x.toFixed(1)},${baseY} Z`
        : "";
    const matchArea = n > 1
        ? `${matchPath} L${matchPts[n - 1].x.toFixed(1)},${baseY} L${matchPts[0].x.toFixed(1)},${baseY} Z`
        : "";

    const gridSvg = [0, 0.25, 0.5, 0.75, 1].map(frac => {
        const val = Math.round(yMax * frac);
        const y = yAt(val).toFixed(1);
        return `<g class="opm-lt-grid${frac === 0 ? " is-base" : ""}"><line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}"/><text x="${padL - 10}" y="${(Number(y) + 4).toFixed(1)}">${val.toLocaleString("en-US")}</text></g>`;
    }).join("");

    const maxLabels = Math.min(n, 10);
    const labelIndices = new Set([0, n - 1]);
    if (n > 2 && maxLabels > 2) {
        const step = (n - 1) / (maxLabels - 1);
        for (let k = 1; k < maxLabels - 1; k++) labelIndices.add(Math.round(k * step));
    }
    const xLabelsSvg = [...labelIndices].sort((a, b) => a - b).map(idx => {
        const r = data.rows[idx];
        const isCurrent = data.activeDate && r.date === data.activeDate;
        const isPerfect = r.ours > 0 && r.matched >= r.ours;
        const lbl = data.monthly ? opmLabMonthLabel(r.date) : shortDateLabel(r.date);
        return `<text class="opm-lt-xlabel${isCurrent ? " is-active" : ""}${isPerfect ? " is-perfect" : ""}" x="${xAt(idx).toFixed(1)}" y="${H - 9}">${lbl}</text>`;
    }).join("");

    const activeIdx = data.activeDate ? data.rows.findIndex(r => r.date === data.activeDate) : -1;
    const activeGuideSvg = activeIdx >= 0
        ? `<line class="opm-lt-active-guide" x1="${xAt(activeIdx).toFixed(1)}" y1="${padT - 4}" x2="${xAt(activeIdx).toFixed(1)}" y2="${baseY}"/>`
        : "";

    const showNodes = n <= 16;
    const dotsSvg = showNodes ? data.rows.map((r, i) => {
        const x = xAt(i).toFixed(1);
        const yo = yAt(r.ours);
        const ym = yAt(r.matched);
        const isPerfect = r.ours > 0 && r.matched >= r.ours;
        let labels = "";
        if (isPerfect) {
            const badgeY = Math.max(12, yo - 14);
            labels += `<g class="opm-lt-perfect-tag" transform="translate(${x},${badgeY.toFixed(1)})"><rect x="-21" y="-9" width="42" height="16" rx="8"/><text x="0" y="2.5">100% ✓</text></g>`;
        } else if (n <= 12) {
            const close = Math.abs(ym - yo) < 18;
            labels += `<text class="opm-lt-val is-ours" x="${x}" y="${(yo - 9).toFixed(1)}">${r.ours.toLocaleString("en-US")}</text>`;
            if (r.matched !== r.ours) {
                const my = close ? Math.min(padT + plotH - 4, ym + 16) : (ym - 9);
                labels += `<text class="opm-lt-val is-matched" x="${x}" y="${my.toFixed(1)}">${r.matched.toLocaleString("en-US")}</text>`;
            }
        }
        if (isPerfect) {
            return `<circle class="opm-lt-perfect-halo" cx="${x}" cy="${yo.toFixed(1)}" r="9"/>`
                + `<circle class="opm-lt-dot is-perfect" cx="${x}" cy="${yo.toFixed(1)}" r="4.8"/>`
                + labels;
        }
        return `<circle class="opm-lt-dot is-ours" cx="${x}" cy="${yo.toFixed(1)}" r="4"/>`
            + `<circle class="opm-lt-dot is-matched" cx="${x}" cy="${ym.toFixed(1)}" r="3.8"/>`
            + labels;
    }).join("") : "";

    const unmatched = Math.max(0, data.totalOurs - data.totalMatched);
    const pointsAttr = c(JSON.stringify(data.rows.map((r, i) => ({
        x: Number(xAt(i).toFixed(1)),
        yo: Number(yAt(r.ours).toFixed(1)),
        ym: Number(yAt(r.matched).toFixed(1)),
        label: data.monthly ? opmLabMonthLabel(r.date) : (data.weekly && r.endDate && r.endDate !== r.date ? `${w(r.date)} — ${w(r.endDate)}` : w(r.date)),
        ours: r.ours,
        matched: r.matched
    }))));

    return `<div class="opm-lt-bar">
        <div class="opm-lt-heading">
            <strong>مقارنة تسجيلنا بالمطابق</strong>
            ${data.modeLabel ? `<span class="opm-lt-mode">${c(data.modeLabel)}</span>` : ""}
        </div>
        <div class="opm-lt-legend" aria-label="ملخص الرسم البياني">
            ${data.perfectCount > 0 ? `<span class="opm-lt-perfect-chip">✓ تطابق 100%: <b>${data.perfectCount.toLocaleString("en-US")}</b></span>` : ""}
            <span class="opm-lt-item is-ours"><i></i><span>تسجيلنا</span><b><bdi>${data.totalOurs.toLocaleString("en-US")}</bdi></b></span>
            <span class="opm-lt-item is-matched"><i></i><span>المطابق</span><b><bdi>${data.totalMatched.toLocaleString("en-US")}</bdi></b></span>
            <span class="opm-lt-summary">المطابقة <b><bdi>${data.rate.toLocaleString("en-US")}%</bdi></b>${unmatched > 0 ? ` · متبقي <em><bdi>${unmatched.toLocaleString("en-US")}</bdi></em>` : ""}</span>
        </div>
    </div>
    <div class="opm-lt-stage" data-opm-lt-stage data-points="${pointsAttr}">
        <svg class="opm-lt-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="مخطط خطي يقارن تسجيلنا بالمطابق">
            <defs>
                <linearGradient id="opmLtOursGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="var(--lt-ours)" stop-opacity="0.14"/>
                    <stop offset="100%" stop-color="var(--lt-ours)" stop-opacity="0.01"/>
                </linearGradient>
                <linearGradient id="opmLtMatchGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="var(--lt-matched)" stop-opacity="0.12"/>
                    <stop offset="100%" stop-color="var(--lt-matched)" stop-opacity="0.01"/>
                </linearGradient>
            </defs>
            ${gridSvg}
            ${activeGuideSvg}
            ${oursArea ? `<path class="opm-lt-area is-ours" d="${oursArea}"/>` : ""}
            ${matchArea ? `<path class="opm-lt-area is-matched" d="${matchArea}"/>` : ""}
            <path class="opm-lt-line is-ours" d="${oursPath}"/>
            <path class="opm-lt-line is-matched" d="${matchPath}"/>
            ${dotsSvg}
            <g class="opm-lt-hover" hidden>
                <line class="opm-lt-crosshair" x1="0" y1="${padT - 4}" x2="0" y2="${baseY}"/>
                <circle class="opm-lt-focus is-ours" cx="0" cy="0" r="6"/>
                <circle class="opm-lt-focus is-matched" cx="0" cy="0" r="6"/>
            </g>
            ${xLabelsSvg}
        </svg>
        <div class="opm-lt-tip" hidden role="status" aria-live="off"></div>
    </div>`;
}
function syncLabTrendHost() {
    const host = document.getElementById("opmLabTrendHost");
    if (!host) return;
    const { from, to } = g();
    const html = renderLabTrendChart(comparisonReady(), from, to);
    if (host._lastTrendHtml === html) return;
    host._lastTrendHtml = html;
    host.innerHTML = html;
    host.hidden = !html;
}
window.__opmRenderLabTrend = syncLabTrendHost;

function de(e = 0) {
        try {
            const t = function(e = 0) {
                const o = labCardScope(), scope = comparisonScope(o);
                const resultGroups = resultPeopleGroups(o.filter(matchesDuplicate), R.type === "paired");
                const K = X(o, scope, resultGroups), N = re(scope, resultGroups), pe = comparisonReady();
                P();
                const he = oe(K);
                const be = Math.max(1, Math.ceil(he.length / R.pageSize)), fe = Math.min(be - 1, Math.max(0, Number(e) || 0)), we = fe * R.pageSize, ye = he.slice(we, we + R.pageSize), {from: Ee, to: Ce} = g();
                const Te = `<div class="lab54-audit-period" aria-live="polite"><span><b>الفترة:</b> ${Ee === Ce ? "يوم " + w(Ee) : w(Ee) + " — " + w(Ce)}</span><small><b>تاريخ تسجيلنا</b> هو مرجع الفترة. تاريخ المعمل يظهر للمقارنة.</small></div>`, Pe = [ [ "all", "FIT + PSA" ], [ "FIT", "FIT" ], [ "PSA", "PSA" ], [ "paired", "معًا" ] ].map(([e, t]) => `<button type="button" data-gs39-type="${e}" aria-pressed="${R.type === e}" class="gs40-type ${R.type === e ? "active" : ""}">${t}</button>`).join(""), Oe = labStatusCards(N, pe), Be = `<section class="lab58-comparison opm184-lab-comparison" aria-label="نتائج مقارنة Excel_Sync مع المعمل"><div class="opm184-overview"><div class="opm184-overview-title"><span class="opm184-title-mark" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m6 18 3-3"/><path d="M22 22H4"/><path d="M10 19a6 6 0 0 0 6-6V3"/><path d="M13.5 6.5 17 10"/><path d="m17 3 3 3"/><path d="M20 6 14 12"/></svg></span><div><h3>موقف تسجيل المعمل</h3></div></div><div class="opm184-overview-types">${(window.__dashboardRegion || "all") === "all" ? `<div class="opm-lab-site-filter" role="group" aria-label="تصفية حسب الموقع">${[["all","كل المواقع"],["قويسنا","قويسنا"],["بنها_قليوب","بنها وقليوب"]].map(([val,lbl])=>`<button type="button" class="opm-lab-site-btn${(R.siteFilter||"all")===val?" is-active":""}" data-opm-lab-site="${val}" aria-pressed="${(R.siteFilter||"all")===val}">${lbl}</button>`).join("")}</div>` : ""}<div class="gs45-types" aria-label="نوع التحليل">${Pe}</div></div><div class="opm184-overview-info"><span class="opm184-availability"><span class="opm184-info-dot" aria-hidden="true"></span>${pe ? "المصدران متاحان للمقارنة" : "جاري تحميل بيانات المقارنة"}</span><span class="lab58-showing" aria-live="polite"><b>${pe ? he.length.toLocaleString("en-US") : "—"}</b> صف لعدد <b>${pe ? K.length.toLocaleString("en-US") : "—"}</b> تحليل · من <b>${pe ? o.length.toLocaleString("en-US") : "—"}</b> حالة</span></div></div><div class="opm153-status-host">${Te}${Oe}</div></section>`, Ue = ye.map((e, rowIndex) => {
                    const n = e.members, o = n.length > 1, R = n[0], N = R.excel || {}, K = R.lab || {}, pe = `<b class="gs45-name">${c(N.name || K.name || "—")}</b><small>SAP: <span dir="ltr" title="${c(R.employeeSapNote||"رقم SAP في المصدر")}">${c(employeeDisplaySap(R) || "—")}</span></small>${!employeeDisplaySap(R)&&R.kind!=="review"?`<small class="gs45-identity-note">${c(R.employeeSapNote||"لا توجد مطابقة مؤكدة")}</small>`:""}<small>قومي: <span dir="ltr">${c(N.nid || K.nid || "—")}</span></small>`, d = e => "FIT" === String(e || "").toUpperCase() ? " fit" : "PSA" === String(e || "").toUpperCase() ? " psa" : "", he = o ? `<div class="lab78-analysis-head"><span class="lab78-pair-label">معًا</span><div class="lab78-analysis-badges">${n.map(e => `<span class="lab78-test${d(e.excel?.type || e.lab?.type || "")}">${c(e.excel?.type || e.lab?.type || "—")}</span>`).join("")}</div></div>` : `<div class="lab78-analysis-head"><div class="lab78-analysis-badges"><span class="lab78-test${d(R.excel?.type || R.lab?.type || "")}">${c(R.excel?.type || R.lab?.type || "—")}</span></div></div>`, u = (e, t, n, o = "") => `<div class="lab78-mini-card ${o}"><span class="lab78-test${d(e)}">${c(e || "—")}</span><span class="lab78-mini-copy"><b>${c(t || "—")}</b>${n ? `<small>${n}</small>` : ""}</span></div>`, be = `<div class="lab78-stack">${n.map(e => {
                        const t = e.excel || {}, n = t.type || e.lab?.type || "", o = Q(t), R = [];
                        return (t.doneDate || t.date) && R.push(`<span dir="ltr">${w(t.doneDate || t.date)}</span>`), 
                        o && t.periodStage !== t.stage && R.push(`داخل الفترة: ${c(o)}`), u(n, t.stage ? J(t) : "—", R.join(" · "), t.stage || "");
                    }).join("")}</div>`, fe = `<div class="lab78-stack">${n.map(e => {
                        const t = e.excel || {}, n = e.lab || {}, o = t.type || n.type || "", R = n.date ? `<span dir="ltr">${w(n.date)}</span>` : "";
                        return u(o, n.date ? n.lab || t.lab || "مسجل بالمعمل" : expectedLabName(e), n.date ? R : "المعمل المطلوب · لا يوجد تسجيل مطابق", n.date ? "matched" : "no-lab");
                    }).join("")}</div>`, ye = `<div class="lab78-stack">${n.map((e, memberIndex) => {
                        const t = e.excel?.type || e.lab?.type || "", n = {
                            matched: "مطابق",
                            other: dateDirection(e) === "earlier" ? "تاريخ سابق" : "تاريخ لاحق",
                            excelOnly: "المعمل لم يسجله",
                            labOnly: "في المعمل فقط",
                            review: "تحتاج مراجعة"
                        }[e.kind] || "مراجعة";
                        let o = "";
                        return "other" === e.kind ? o = (dateDirection(e) === "earlier" ? "قبل تسجيلنا بـ " : "بعد تسجيلنا بـ ") + (e.dateDifference || 0) + " يوم" : "matched" === e.kind ? o = "نفس الإجراء" : "excelOnly" === e.kind ? o = c(missingLabDetail(e)) : "labOnly" === e.kind ? o = c(e.unmatchedReason || "لا يقابله تسجيلنا") : e.reviewReason && (o = c(e.reviewReason)), 
                        u(t, n, o + opmDupBadge(e), e.kind);
                    }).join("")}</div>`, Ee = `<div class="lab78-stack">${n.map(e => {
                        const t = e.excel?.type || e.lab?.type || "", n = W(e);
                        const o = n.status === "published" ? "النتيجة ظهرت" : n.title;
                        const R = c(n.detail + (n.date ? " · " + w(n.date) : ""));
                        return u(t, o, R, n.status);
                    }).join("")}</div>`;
                    return `<tr data-gs39-row="${c(n.map(e => [ e.excel?.type || e.lab?.type, e.excel?.sap || e.lab?.sap, e.excel?.nid || e.lab?.nid, e.excel?.date || "", e.lab?.date || "" ].join("|")).join(";"))}" data-gs39-status="${o ? "combined" : R.kind}"><td class="gs45-person">${pe}</td><td class="gs45-type">${he}</td><td class="gs45-ours">${be}</td><td class="gs45-lab">${fe}</td><td class="gs45-matchcell">${ye}</td><td class="gs45-resultcell">${Ee}</td><td class="gs45-detail"><button type="button" data-gs39-detail="${we + rowIndex}" class="labx-detail-btn" aria-label="عرض تفاصيل ${c(N.name || K.name || N.sap || K.sap || "الموظف")}">عرض</button></td></tr>`;
                }), ze = F(), qe = `<div class="opm47-status-note" role="status" data-state="${ze ? "warning" : "clear"}"><span title="${c(ze || "المصدران متاحان للمقارنة.")}">${c(ze || "المصدران متاحان للمقارنة.")}</span>${cohortFlight || R.loading || window.__mohLab?.info?.().loading || !R.error && !cohortError && !window.__mohLab?.info?.().error ? "" : '<button type="button" data-opm47-retry>إعادة المحاولة</button>'}</div>`, He = R.discarded || {}, Ge = Number(window.__mohLab?.info?.().rejected || 0), Je = He.badDate || He.futureDate || He.beforeHistory || He.badIdentity || Ge || N.pendingEmpty ? `<details class="opm47-exclusions"><summary>بيانات تحتاج مراجعة: ${(He.badDate || 0) + (He.futureDate || 0) + (He.beforeHistory || 0) + (He.badIdentity || 0) + Ge + (N.pendingEmpty || 0)} <span>عرض الأسباب</span></summary><p>المعمل: ${Ge} سجل مستبعد · ${N.pendingEmpty || 0} اعتماد بلا قيمة نتيجة · Excel_Sync: ${He.badDate || 0} بتاريخ غير صالح، ${He.futureDate || 0} بتاريخ مستقبلي، ${He.beforeHistory || 0} بتاريخ يسبق فترة التسجيل، ${He.badIdentity || 0} بلا هوية. تأكيد التحليل يستبعده من مستهدف الحضور حتى لو تاريخه يحتاج تصحيحًا؛ مقارنة الأيام تتطلب تاريخًا صالحًا.</p></details>` : "";
                return {
                    page: fe,
                    html: `<div class="dl-box moh-results labx-results gs37-main gs39-main gs40-main"><div class="gs40-head"><span>${c(ie())}</span></div>${qe}${Be}<section class="lab138-table-surface"><div class="opm153-table-head" role="status" aria-live="polite"><span>الجدول يعرض</span><strong>${{
                        all: "تسجيلاتنا في الفترة",
                        duplicates: "التسجيلات المكررة",
                        excelOnly: "المعمل لم يسجله",
                        matchedAny: "تسجيل المعمل المطابق لتسجيلنا",
                        matched: "مطابق في نفس اليوم",
                        earlier: "المعمل قبل تسجيلنا",
                        later: "المعمل بعد تسجيلنا",
                        labOnly: "في المعمل فقط",
                        pending: "أشخاص لم تظهر لهم أي نتيجة",
                        partial: "أشخاص ظهرت لهم نتائج جزئية",
                        published: "أشخاص ظهرت كل نتائجهم",
                        resultIdentity: "نتائج تحتاج مراجعة الهوية",
                        other: "تواريخ مختلفة",
                        review: "حالات تحتاج مراجعة"
                    }[R.filter] || "التسجيلات"}</strong><small>${pe ? he.length.toLocaleString("en-US") : "—"} صف</small></div><div class="gs45-subline v120-lab-toolbar"><label class="v120-lab-search" for="mohSearch"><span>بحث</span><input id="mohSearch" type="search" value="${c(R.search)}" placeholder="الاسم أو SAP أو الرقم القومي" autocomplete="off"></label>${duplicateControls()}<button type="button" class="lab113-export psf-export" data-gs39-export="shown" ${comparisonExportReady() ? "" : "disabled"} title="تصدير كل النتائج المطابقة للفلاتر في جميع الصفحات"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3v12m-4-4 4 4 4-4M5 16v5h14v-5"/></svg>تصدير Excel</button><span>${K.length ? `${we + 1}–${Math.min(we + R.pageSize, he.length)} من ${he.length} صف` : "لا توجد حالات بالفلاتر المحددة"}</span><span>اضغط «عرض» لسبب الحالة وتواريخها من المصدرين</span></div><div class="daily-table-wrap"><table id="opm153LabTable" class="daily-table gs45-table" data-lab-review="45" data-export-title="تسجيل المعمل ومقارنة Google Sheets"><thead><tr><th>الموظف</th><th>التحليل</th><th>تسجيلنا</th><th>تسجيل المعمل</th><th>المطابقة</th><th>النتيجة</th><th>التفاصيل</th></tr></thead><tbody>${Ue || (pe ? '<tr><td colspan="7" class="moh-empty">لا توجد حالات مطابقة للفلاتر والفترة المحددة.</td></tr>' : '<tr><td colspan="7" class="moh-empty">بانتظار اكتمال بيانات المعمل والشيت.</td></tr>')}</tbody></table></div>${be > 1 ? `<div class="moh-pager"><button type="button" id="mohPrev" ${0 === fe ? "disabled" : ""}>السابق</button><span>صفحة ${fe + 1} من ${be}</span><button type="button" id="mohNext" ${fe >= be - 1 ? "disabled" : ""}>التالي</button></div>` : ""}</section></div>`
                };
            }(e);
            if (!t || "string" != typeof t.html || !Number.isFinite(t.page)) throw Error("Comparison output was invalid");
            return t;
        } catch (e) {
            return console.error("[OPM V59] Laboratory comparison view", e), window.__OPM_LAB_LAST_ERROR__ = {
                where: "comparison",
                message: String(e?.message || e),
                at: Date.now()
            }, {
                page: 0,
                html: '<section class="lab59-recovery" role="alert"><strong>تسجيل المعمل متاح، وتعذّر عرض جدول المقارنة حاليًا.</strong><p>بيانات التسجيل لم تُحذف. يمكن إعادة تحميل المقارنة بعد اكتمال تحديث المصادر.</p><button type="button" data-lab-v59-retry>إعادة عرض المقارنة</button></section>'
            };
        }
    }function le(e=0){const t=document.activeElement?.id==="mohSearch",n=t?[document.activeElement.selectionStart,document.activeElement.selectionEnd]:null,o=document.querySelector("#dailyLabDashboard .gs39-main");if(!o)return void me(!0);const N=de(e);R.page=N.page;const K=document.createElement("template");K.innerHTML=N.html;const pe=K.content.firstElementChild;if(!pe)return void me(!0);const he=window.__opmLabView.comparison(o.parentElement,N.html);if(!he)return;syncLabTrendHost();const be=s("opm47-selected-date");be&&(be.textContent=window.__labReviewModel?.selectedDayLabel?.()||"");try{const e=he.querySelector("table");e&&window.__orgFilters?.bind&&window.__orgFilters.bind("moh-daily",e,(()=>window.__labReviewModel?.optionRows?.()||[]),(()=>{R.page=0,R.scopedCache=null,le(0)})),e&&requestAnimationFrame((()=>{const e=document.querySelector("#dailyLabDashboard #opmReviewOrg"),t=document.querySelector("#dailyLabDashboard .gs39-main .psf-toolbar");e&&t&&t.parentElement!==e&&e.appendChild(t)}))}catch(e){console.warn("Comparison header filters",e)}if(t){const e=he.querySelector("#mohSearch");if(e?.focus({preventScroll:!0}),e&&n)try{e.setSelectionRange(...n)}catch{}}}function ce(e){const t=m(e);if(!t||!/^[0-9]{1,14}$/.test(t))return'<p class="lab82-audit-alert">أدخل رقم SAP أو الرقم القومي بشكل صحيح (أرقام فقط).</p>';if(!he)return'<p class="lab82-audit-alert">مصدر Excel_Sync والمعمل لم يكتمل تحميلهما. اضغط «تحديث البيانات» أولًا.</p>';const n=he.auditRows||[],o=he.labs||[],R=n.filter((e=>m(e.nid)===t)).length+o.filter((e=>m(e.nid)===t)).length,N=n.filter((e=>m(e.sap)===t)).length+o.filter((e=>m(e.sap)===t)).length,K=t.length===14&&(R>0||!N),pe=K?"nid":"sap",matchRow=e=>m(e?.[pe])===t,matchPair=e=>matchRow(e?.excel)||matchRow(e?.lab),be=n.filter(matchRow),fe=o.filter(matchRow),we=ee().filter(matchPair),ye=te().filter(matchPair),Ee=c,Ce=K?"الرقم القومي":"رقم SAP";let Te=[`<strong>${Ce}: <span dir="ltr">${Ee(t)}</span></strong> · Excel_Sync: ${be.length} صف · المعمل: ${fe.length} سجل · حالات المطابقة ضمن الفترة: ${we.length} · بعد فلاتر النطاق: ${ye.length}`];R&&N&&t.length===14&&Te.push('<p class="lab82-audit-alert">نفس الرقم موجود كرقم قومي وSAP في البيانات؛ تم البحث كرقم قومي. راجع هوية الموظف قبل اعتماد أي ربط.</p>');const Pe=new Set([...be,...fe].map((e=>m(e[K?"sap":"nid"]))).filter(Boolean));Pe.size>1&&Te.push(`<p class="lab82-audit-alert">تنبيه: ${Ce} مرتبط بأكثر من ${K?"رقم SAP":"رقم قومي"} في المصدرين؛ لا تعتمد نتيجة قبل مراجعة الهوية.</p>`),be.length||Te.push(`<p class="lab82-audit-alert">لا يوجد صف بالـ ${Ce} المحدد في Excel_Sync المحمّل؛ راجع المصدر وتاريخ آخر تحديث.</p>`);for(const e of["FIT","PSA"]){const t=be.map((t=>({r:t,raw:e==="PSA"?t.psaValue:t.fitValue,date:b(t.date)}))).filter((t=>t.raw||e==="FIT"&&t.r.tubeValue)),n=fe.filter((t=>t.type===e)),o=[];for(const e of t)for(const t of n){const n=B(e.date,t.date);Number.isFinite(n)&&o.push({gap:n,date:e.date,lab:t.date})}o.sort(((e,t)=>e.gap-t.gap)),Te.push(`<section class="lab82-audit-type"><b>${e}</b> · Excel_Sync: ${Ee(t.map((e=>(e.date||"تاريخ غير مقروء")+" ("+e.raw+")")).join(" | ")||"لا توجد حالة")}<div>المعمل: ${Ee(n.map((e=>e.date)).join(" | ")||"لا يوجد")}</div>`+(o.length?`<div>أقرب فرق تاريخ: ${o[0].gap} يوم (Excel_Sync ${Ee(o[0].date)} / المعمل ${Ee(o[0].lab)})</div>`:"<div>لا توجد تواريخ صحيحة قابلة للمقارنة في السجلات المقروءة.</div>")+"</section>")}return we.length?Te.push(`<p>حالة التصنيف: ${Ee(we.map((e=>(e.excel?.type||e.lab?.type||"")+" — "+("other"===e.kind?(dateDirection(e)==="earlier"?"تاريخ سابق — المعمل قبل تسجيلنا (":"تاريخ لاحق — المعمل بعد تسجيلنا (")+e.dateDifference+" يوم)":e.kind))).join(" | "))}</p>`):Te.push("<p>لم ينتج صف مطابقة في الفترة المختارة؛ جرّب «من يناير» أو غيّر تاريخ النطاق.</p>"),we.length&&!ye.length&&Te.push('<p class="lab82-audit-alert">التسجيل موجود في المقارنة الأساسية لكنه مستبعد بفلاتر المعمل/الموقع/الإدارة؛ جرّب مسح الفلاتر.</p>'),Te.push(`<small>Excel_Sync آخر قراءة: ${new Date(he.excelChecked).toLocaleString("ar-EG",{timeZone:"Africa/Cairo"})} · المعمل: ${new Date(he.labTime).toLocaleString("ar-EG",{timeZone:"Africa/Cairo"})}</small>`),Te.join("")}function ue(e) {
        if (!e) return;
        let t = s("gs39-detail");
        t || (t = document.createElement("dialog"), t.id = "gs39-detail", t.dir = "rtl", 
        t.className = "gs37-dialog", document.body.append(t));
        const n = e.excel || {}, o = e.lab || {}, R = W(e), r = (e, t) => `<div class="gs37-pair"><dt>${c(e)}</dt><dd>${c(t || "—")}</dd></div>`, N = (n.events || []).slice().sort((e, t) => e.date.localeCompare(t.date) || e.index - t.index).map(e => `<li>${w(e.date)} — ${c("done" === e.stage ? "نعم / مكتمل" : "drawn" === e.stage ? "تم سحب العينة" : "refused" === e.stage ? "رفض عمل التحليل" : "started" === e.stage ? "بدأ خدمة PSA" : "تم تسليم الأنبوبة")}</li>`).join(""), K = n.periodStage && n.periodStage !== n.stage ? r("موقفه داخل الفترة المعروضة", Q(n) + (n.periodDate ? ` · ${w(n.periodDate)}` : "")) : "";
        t.innerHTML = `<header><strong>${c(n.name || o.name || "تفاصيل المعمل")}</strong><button type="button" data-gs39-close aria-label="إغلاق">×</button></header><p class="gs37-pill gs37-${e.kind}">${c(Y(e))}</p><dl>${r("SAP", employeeDisplaySap(e))}${e.employeeSap ? r("مصدر رقم SAP", "بيانات العمالة · رقم قومي مطابق دون تعارض") : ""}${r("الرقم القومي", n.nid || o.nid)}${r("نوع التحليل", n.type || o.type)}${r("موقف التحليل النهائي عندنا", J(n))}${K}${r("تاريخ التسجيل عندنا", w(n.doneDate || n.date))}${r("تاريخ المعمل", w(o.date))}${r("المعمل", o.lab || n.lab)}${n.operatingStatus ? r("موقف التشغيل (تسجيلنا)", n.operatingStatus) : ""}${r("الرقم القومي في Excel_Sync", n.nid)}${r("الرقم القومي في المعمل", o.nid)}${r("تنبيه اختلاف هوية", e.identityWarning ? "يوجد تعارض في هوية المصدرين؛ لم تُعتمد المطابقة تلقائيًا." : "لا يوجد تعارض مثبت")}${r("سبب عدم المطابقة", e.unmatchedReason || Y(e))}${r("عدد تسجيلات المعمل", String(e.labCount || 0))}${e.dupNote ? r("ملاحظة التكرار", e.dupNote) : ""}${r("حالة نتيجة المعمل", R.title)}${r("التفسير", R.detail)}${R.date ? r("تاريخ النتيجة", w(R.date)) : ""}</dl><h4>جميع تسجيلات الموظف عندنا</h4><ul>${N || "<li>لا يوجد تسجيل مؤهل في Excel_Sync.</li>"}</ul><p>رفض FIT أو PSA لا يدخل جدول المقارنة، لكنه يُغلق المستهدف المطلوب. تسليم أنبوبة FIT وحده لا يغلق المستهدف.</p>`;
        const pe = document.createElement("button");
        pe.type = "button", pe.className = "secondary", pe.textContent = "عرض العامل في التحاليل", 
        pe.onclick = () => {
            t.close(), window.__openAnalysisPerson?.({
                sap: employeeDisplaySap(e),
                nid: n.nid || o.nid
            }, n.type || o.type);
        }, t.append(pe), t.querySelector("[data-gs39-close]").onclick = () => t.close(), 
        t.showModal ? t.showModal() : t.setAttribute("open", "");
    }window.__opmLabCards={ready:()=>comparisonReady(),items:()=>comparisonScope(labCardScope()),people(kind){const items=this.items(),isResult=resultPeopleFilters.has(kind) && kind!=="resultIdentity",paired=R.type==="paired",list=isResult?resultPeopleGroups(labCardScope().filter(matchesDuplicate),paired)[kind].items:selectedRegistration(items,"all",paired),pick=isResult?e=>e.lab:e=>e.excel;return peopleSummary(list,pick,personKeyer(items)).map((pp=>({name:pp.name,sap:pp.sap,nid:pp.nid,types:[...pp.types].filter(Boolean).sort(),registrations:pp.items.map((it=>{const r=W(it);return{type:it.excel?.type||it.lab?.type||"",ours:it.excel?J(it.excel):"",oursDate:it.excel?.doneDate||it.excel?.date||"",labDate:it.lab?.date||"",lab:it.lab?.lab||it.excel?.lab||"",resultStatus:r.title,result:"published"===r.status?r.detail:"",resultDate:r.date||"",note:"pending"===r.status?r.detail:""}}))})))},period:()=>g(),fmt:w};window.__opmLabV82Diagnose=ce,document.addEventListener("click",(e=>{const t=e.target.closest?.("[data-lab82-check]");if(!t)return;e.preventDefault(),e.stopPropagation();const n=t.closest(".lab82-audit-area"),o=n?.querySelector("[data-lab82-sap]"),R=n?.querySelector("[data-lab82-results]");R&&(R.innerHTML=ce(o?.value||""))}),!0);let we=0;function me(e=!0){if(e)try{window.__mohLab?.repaint?.(!0)}catch(e){console.warn("Lab refresh",e)}else clearTimeout(we),we=setTimeout((()=>{try{window.__mohLab?.repaint?.(!1)}catch(e){console.warn("Lab refresh",e)}}),35)}let ye=null,Ee=0,Ce=0,Te=0;async function ge(e=!1,soft=!1,verification={}){if(!e&&R.loaded)return;const requireFresh=!!e&&!soft;return ye||(!1===navigator.onLine?(R.error="بدون اتصال · آخر بيانات سليمة محفوظة.",void(Ie()&&me(!1))):!e&&Date.now()<Ce||!e&&R.loaded&&!R.fromCache&&Date.now()-R.checked<o||!e&&R.error&&Date.now()-R.attempted<12e4?void 0:(R.attempted=Date.now(),R.loading=!0,R.error="",Ie()&&me(!1),ye=(async()=>{try{const rawReply=await async function(){let e;for(let t=0;t<3;t++){if(!1===navigator.onLine)throw Error("بدون اتصال · آخر بيانات سليمة محفوظة.");try{return await k(requireFresh,verification)}catch(n){if(e=n,n.retryable||2===t||!1===navigator.onLine)break;if(await new Promise((e=>setTimeout(e,1500*2**t+300*Math.random()))),document.documentElement.classList.contains("el-auth-locked"))break}}throw e}();R.changedAt=rawReply?.gw?.changedAt||R.changedAt||"",R.gwMode=rawReply?.gw?.mode||R.gwMode||"";const priorHash=R.hash; if(rawReply?.gw?.hash && rawReply.gw.hash===priorHash&&R.loaded){Ee=0,Ce=0,R.revision=Number(rawReply.gw.verifiedSourceVersion)||0,R.checked=Date.now(),R.loaded=!0,R.fromCache=!1,Se();return}const e=A(rawReply);if(!Array.isArray(e.rows)||!Array.isArray(e.auditRows))throw Error("Excel_Sync returned malformed records");if(!e.auditRows.length&&R.loaded&&R.auditRows.length&&!rawReply?.gw?.confirmedEmpty)throw Error("Excel_Sync أعاد سجلات فارغة؛ تم الاحتفاظ بآخر بيانات سليمة.");if(!e.auditRows.length&&(e.excluded.badIdentity||0)>0)throw Error("Excel_Sync: تعذر قراءة هوية الموظفين من قيم SAP / الرقم القومي الخام. تحقق من تنسيق الأعمدة.");const t=R.auditRows.length!==e.auditRows.length||R.auditRows.some((row,index)=>row!==e.auditRows[index])||
R.rows.length!==e.rows.length||R.rows.some((row,index)=>row!==e.rows[index]);t&&(R.rows=e.rows,R.auditRows=e.auditRows),R.sheetColumns=e.columns,R.discarded=e.excluded,Ee=0,Ce=0,R.checked=Date.now(),R.loaded=!0,R.fromCache=!1,R.hash=rawReply?.gw?.hash||"",R.revision=Number(rawReply?.gw?.verifiedSourceVersion)||0,(t||R.hash!==priorHash)&&function(){if(!R.loaded||!Array.isArray(R.rows))return;const e={schema:110,savedAt:R.checked,hash:R.hash,rows:R.rows,auditRows:R.auditRows,columns:R.sheetColumns,excluded:R.discarded};pe=l("write",e).catch((e=>{R.cacheError=!0,console.warn("Excel_Sync local cache:",e.message)}))}(),t&&(R.cache=null,R.scopedCache=null),Se(),t&&document.dispatchEvent(new CustomEvent("opmExcelSyncUpdated",{detail:{count:R.rows.length,coverageStart:n}}))}catch(e){R.error=e?.message||String(e),Ee=Math.min(Ee+1,4),Ce=Date.now()+Math.min(3e5,3e4*2**(Ee-1))}finally{R.loading=!1,ye=null,D(),document.dispatchEvent(new CustomEvent("labReviewSourceUpdated")),Ie()&&me(!1)}})(),ye))}let Pe=null;function _e(){if(!I())return{ready:!1,keys:new Map,google:[],lab:[]};const e=he.rows.slice(),t=new Map;for(const n of e)if(["done","drawn","started","refused"].includes(n.stage))for(const e of[m(n.sap)&&"sap:"+m(n.sap),m(n.nid)&&"nid:"+m(n.nid)].filter(Boolean)){const o=n.type+"|"+e;t.has(o)||t.set(o,[]),t.get(o).push(n)}return{ready:!0,keys:t,google:e,lab:[]}}function ve(e,t,n){if(!I())return!1;Pe?.ready||(Pe=_e());const o=u(t).toUpperCase(),R=m(e),N=m(n);if(!["FIT","PSA"].includes(o)||!R&&!N)return!1;if((R&&Pe.keys.get(o+"|sap:"+R)||[]).some((e=>!(e.sap!==R||N&&e.nid&&e.nid!==N))))return!0;const K=N&&Pe.keys.get(o+"|nid:"+N)||[],pe=new Set(K.map((e=>e.sap)).filter(Boolean));return pe.size<=1&&K.some((e=>!R||!e.sap||e.sap===R))}function Se(){D()}function xe(){window.renderCombinedAttendance?.()}let opmExportFlight=null;window.__opmPrepareAnalysisExport=function(){if(P())return Promise.resolve(true);if(opmExportFlight)return opmExportFlight;const notify=function(message){try{window.uiToast?.(message)}catch(e){console.warn(message)}};opmExportFlight=async function(){if(navigator.onLine===false){notify("لا يمكن تحديث التصدير دون اتصال. البيانات المحفوظة لم تتغير.");return false}if(typeof window.__mohLab?.refresh!=="function"){notify("مصدر المعمل غير متاح. لم يبدأ التصدير.");return false}notify("يجري تحديث Excel_Sync والمعمل للتصدير، بدون انتظار البيانات المرجعية...");const outcomes=await Promise.allSettled([refreshLabGroup()]);D();if(!P()){const failures=outcomes.filter((x=>x.status==="rejected")).map((x=>String(x.reason?.message||x.reason)));notify("التصدير متوقف لحماية دقة البيانات: "+(failures.join(" | ")||F()||"لم تكتمل القراءة الحديثة."));return false}return true}().catch((function(error){notify("تعذر تجهيز التصدير: "+String(error?.message||error));return false})).finally((function(){opmExportFlight=null}));return opmExportFlight};function $e(){const e=window.__labLedger;e&&(e.has=ve,e.readyForExport=P,e.requireReady=()=>P()||(Me(!0),(window.uiToast||console.warn)("يلزم اكتمال تحديث Excel_Sync والمعمل قبل التصدير. "+F()),!1),e.startDate=(e,t)=>{if(!I())return"";const n=m(e?.sap),o=m(e?.nid),R=u(t).toUpperCase();return[...n&&Pe?.keys.get(R+"|sap:"+n)||[],...o&&Pe?.keys.get(R+"|nid:"+o)||[]].filter((e=>n&&e.sap?e.sap===n:!o||!e.nid||e.nid===o)).map((e=>e.date)).filter((e=>e&&e>="2026-01-01"&&e<=h())).sort()[0]||""},window.__labHandoverHas=ve,window.__OPM_TARGET_V38__={ready:I,has:ve,snapshot:()=>Pe,message:F,diagnostics:M},window.__OPM_TARGET_V39__=window.__OPM_TARGET_V38__,window.__opmEnsureLabSources=()=>refreshLabGroup())}function Le(e) {
        return oe(e).filter(e => "paired" !== R.type || e.members.length > 1).map(e => {
            const t = e.members, n = t[0], o = n.excel || {}, R = n.lab || {}, N = t.length > 1, r = e => t.map(t => {
                const n = t.excel || {}, o = t.lab || {};
                return (N ? (n.type || o.type || "") + ": " : "") + String(e(t) || "—");
            }).join(" | "), i = e => {
                const n = t.map(e).filter(Boolean);
                return n.every(e => e === n[0]) ? n[0] || "" : r(e);
            };
            return [ employeeDisplaySap(n), o.name || R.name || "", o.nid || R.nid || "", t.map(e => e.excel?.type || e.lab?.type || "").join(" + "), r(e => J(e.excel)), i(e => e.excel?.doneDate || e.excel?.date || ""), i(e => e.lab?.date || ""), r(e => e.lab?.lab || e.excel?.lab || ""), r(e => Z(e)?.value || ""), i(e => Z(e)?.date || ""), r(e => Y(e)), r(e => W(e).title), r(e => W(e).status === "recorded" ? W(e).detail : ""), he?.excelChecked ? new Date(he.excelChecked).toLocaleString("ar-EG", {
                timeZone: "Africa/Cairo"
            }) : "", he?.labTime ? new Date(he.labTime).toLocaleString("ar-EG", {
                timeZone: "Africa/Cairo"
            }) : "", i(e => e.dupNote || "") ];
        });
    }const Oe=["SAP","الاسم","الرقم القومي","التحليل","تسجيلنا","تاريخ تسجيلنا","تاريخ المعمل","المعمل","نتيجة المعمل المعتمدة","تاريخ النتيجة","نتيجة المقارنة","حالة النتيجة","نتيجة مسجلة بانتظار الاعتماد","آخر تحديث تسجيلنا","آخر تحديث المعمل","ملاحظة التكرار"];function Ae(){if(!comparisonExportReady())throw Error("حدّث المصدرين وانتظر اكتمال التحقق من الهوية قبل التصدير.");return[Oe,...Le(se())]}async function ke(e){if(!comparisonExportReady())return Me(!0),void(window.uiToast||console.warn)("حدّث تسجيلنا والمعمل قبل تصدير قائمة للمخاطبة؛ المعروض حاليًا قد يكون نسخة محفوظة.");if("missing"===e&&window.__mohLab?.scope?.().provider)return void(window.uiToast||console.warn)("اختر كل المعامل قبل استخراج النواقص حتى لا تختفي الحالات بلا جهة مؤكدة.");const t="missing"===e?te().filter(ae).filter(ne).filter((e=>"excelOnly"===e.kind)):se();if(!t.length)return void(window.uiToast||console.warn)("لا توجد حالات للتصدير في النطاق المختار.");const duplicateData=duplicateExportRows(t),n=[Oe,...Le(t)],{from:o,to:R}=g(),N=("missing"===e?"غير_مسجلين_بالمعمل_":"مقارنة_المعمل_")+o+"_"+R;try{if("function"==typeof window.__ensureExportLibraries&&await window.__ensureExportLibraries(),window.XLSX?.utils?.aoa_to_sheet){const e=window.XLSX.utils.book_new(),t=window.XLSX.utils.aoa_to_sheet(n.map((e=>e.map((e=>String(e??""))))));for(let e=1;e<n.length;e++)for(const o of[0,2]){const R=window.XLSX.utils.encode_cell({r:e,c:o});t[R]&&(t[R].t="s",t[R].v=String(n[e][o]??""),delete t[R].w)}return t["!cols"]=[{wch:18},{wch:36},{wch:22},{wch:14},{wch:24},{wch:20},{wch:20},{wch:24},{wch:30},{wch:18},{wch:55},{wch:26},{wch:25},{wch:26},{wch:26},{wch:36}],t["!views"]=[{RTL:!0}],window.XLSX.utils.book_append_sheet(e,t,"مراجعة_المعمل"),(()=>{const duplicates=duplicateData;if(duplicates.length>1){const sheet=window.XLSX.utils.aoa_to_sheet(duplicates.map(row=>row.map(value=>String(value??''))));sheet['!views']=[{RTL:true}];sheet['!cols']=duplicates[0].map((_,i)=>({wch:i===1?32:24}));window.XLSX.utils.book_append_sheet(e,sheet,"تفاصيل_التكرار");}})(),void("function"==typeof window.__downloadReadyExcel?await window.__downloadReadyExcel(e,N+".xlsx"):window.XLSX.writeFile(e,N+".xlsx"))}}catch(e){console.warn("Excel export fell back to CSV",e)}const K="\ufeff"+n.map((e=>e.map((e=>'"'+(e=>/^[=+@\-]/.test(String(e??""))?"'"+e:String(e??""))(e).replace(/"/g,'""')+'"')).join(","))).join("\r\n"),pe=URL.createObjectURL(new Blob([K],{type:"text/csv;charset=utf-8"})),he=document.createElement("a");he.href=pe,he.download=N+".csv",document.body.append(he),he.click(),he.remove(),setTimeout((()=>URL.revokeObjectURL(pe)),1e3)}let Ne=null;
function calendarDays() {
    const items = scopedComparisonRows();
    const key = [R.type, R.search, R.focusPerson?.sap, R.focusPerson?.nid, h()].join("|");
    if (Ne?.items === items && Ne.key === key) return Ne.days;
    const search = p(R.search), days = new Map();
    function entry(day) {
        if (!days.has(day)) days.set(day, {
            date:day, count:0, oursActualCount:0, labCount:0, matchedCount:0, sameDayCount:0
        });
        return days.get(day);
    }
    for (const item of items) {
        if (!ae(item) || !ne(item) || search && !item.searchText.includes(search)) continue;
        const day = opmComparisonDay(item);
        if (!day) continue;
        const comparison = entry(day);
        if (item.excel) comparison.oursActualCount++;
        comparison.count++;
        if (item.lab) comparison.labCount++;
        if (item.kind === "matched" || item.kind === "other") comparison.matchedCount++;
        if (item.excel && day === item.lab?.date) comparison.sameDayCount++;
    }
    const result = Array.from(days.values()).sort((left, right) => right.date.localeCompare(left.date));
    Ne = {key, items, days:result};
    return result;
}
function Re() {
        const e = window.__labReviewModel;
        if (!e) return !1;
        if (e.tableBox?.__isGs39) return !0;
        const a = e => de(e);
        return a.__isGs39 = !0, e.tableBox = a, e.optionRows = () => te().map((e, t) => ({
            name: e.excel?.name || e.lab?.name,
            sap: employeeDisplaySap(e),
            nid: e.excel?.nid || e.lab?.nid,
            type: e.excel?.type || e.lab?.type,
            execDate: opmComparisonDay(e),
            status: Y(e),
            resultStatus: W(e).title,
            result: W(e).detail,
            _reviewIndex: t
        })), e.exportData = Ae, e.snapshot = () => ({
            loaded: comparisonReady(),
            referenceLoaded: R.loaded,
            labLoaded: !!window.__mohLab?.info?.().loaded,
            loading: R.loading,
            error: R.error,
            items: se(),
            updated: R.checked
        }), e.sourceInfo = () => ({
            loaded: R.loaded,
            referenceLoaded: R.loaded,
            labLoaded: !!window.__mohLab?.info?.().loaded,
            loading: R.loading || !!cohortFlight,
            error: R.error,
            pending: !R.loaded,
            fromCache: R.fromCache || !!verifiedLabPair?.cached || !!he && !sameLabPair(verifiedLabPair),
            checkedAt: R.checked,
            coherent: I(),
            cohortError,
            exportReady: comparisonExportReady(),
            message: F()
        }), e.selectedDayLabel = () => {
            const e = g();
            return e.from > e.to ? "لا توجد فترة صالحة للمقارنة" : "custom" === R.preset && e.from === e.to ? "تاريخ المقارنة: " + w(e.from) : "المقارنة: " + w(e.from) + " – " + w(e.to);
        }, e.prepareUpload = () => {
            s("labRefUploadV31")?.remove();
        }, e.workDays = () => {
            const days = calendarDays();
            return R.calendarMode === "ours" ? days.filter(day => day.oursActualCount > 0) : days;
        }, e.refresh = () => refreshLabGroup(), e.search = () => R.search, e.page = () => R.page, e.viewKey = () => [ employeeIdentityRevision, R.focusPerson?.sap || "", R.focusPerson?.nid || "", R.filter, R.duplicateFilter, R.type, R.labFamily, R.calendarMode, R.resultFilter, R.search, R.preset, R.from, R.to, R.page ].join("|"), 
        e.filter = () => [ R.focusPerson?.sap || "", R.focusPerson?.nid || "", R.filter, R.duplicateFilter, R.type, R.labFamily, R.calendarMode, R.resultFilter, R.search, R.preset, R.from, R.to, R.checked, R.error ].join("|"), 
        !0;
    }let je=!1;function De(e,t={},n=!0){const o=h()>LAB_LAST_DAY?LAB_LAST_DAY:h();let N="",K="";const pe="2026-01-01",d=e=>e<pe?pe:e>o?o:e;if("month"===e){const e=/^\d{4}-\d{2}$/.test(t.month||"")?t.month:o.slice(0,7);N=d(e+"-01"),K=d(f(f(e+"-01",32).slice(0,7)+"-01",-1))}else"day"===e?N=K=d(t.day||o):"custom"===e?(N=d(t.from||pe),K=d(t.to||o)):"firstWeek"===e?(N=pe,K=d(f(pe,6))):"firstMonth"===e?(N=pe,K=d(f(pe,29))):"week"===e?(N=d(f(o,-6)),K=o):"month30"===e?(N=d(f(o,-29)),K=o):(e="all",N=pe,K=o);return N>K&&(N=K),R.preset="all"===e?"all":"week"===e?"week":"month30"===e?"month":"firstWeek"===e?"firstWeek":"firstMonth"===e?"firstMonth":"custom",R.from=N,R.to=K,R.unifiedMonth="month"===e?t.month||o.slice(0,7):"",R.page=0,R.cache=null,je=!0,n&&Ie()&&le(0),{from:N,to:K}}function Ie(){return"dailyLab"===document.body?.dataset.activeTab&&"chronic"!==document.body?.dataset.activeInitiative&&"1"!==document.body?.dataset.checkupsOpen&&!document.documentElement.classList.contains("el-auth-locked")}window.__opmLabPeriod={initialized:()=>je,monthMatches:e=>je&&R.unifiedMonth===e,setMonth:(e,t=!0)=>De("month",{month:e},t),setDay:(e,t=!0)=>De("day",{day:e},t),setCustom:(e,t,n=!0)=>De("custom",{from:e,to:t},n),setPreset:(e,t=!0)=>De(e,{},t),calendarMode:()=>R.calendarMode,setCalendarMode:(value)=>{R.calendarMode=value==='ours'?'ours':'all';Ne=null;return R.calendarMode},labFamily:()=>R.labFamily,setLabFamily:(value,paint=true)=>{const family=['borg','mokhtabar','other'].includes(value)?value:'all';if(family===R.labFamily)return family;R.labFamily=family;window.__mohLab?.holdPeriod?.();R.page=0;R.scopedCache=null;Ne=null;if(paint&&Ie())window.renderDailyLab?.();return family},setType:(e,t=!0)=>{R.type=["FIT","PSA","paired"].includes(e)?e:"all",R.page=0,R.scopedCache=null,R.filter="all",R.duplicateFilter="all",R.autoFilter=!0,R.resultFilter="all",t&&Ie()&&le(0)},reset:()=>{R.labFamily="all",R.type="all",R.search="",R.focusPerson=null,R.filter="all",R.duplicateFilter="all",R.autoFilter=!0,R.resultFilter="all",De("month",{month:window.__mohLab?.scope?.()?.month||h().slice(0,7)},!1)}};function Me(force = false) {
    if (document.documentElement.classList.contains("el-auth-locked") || navigator.onLine === false ||
        !force && (document.hidden || document.body?.dataset.activeTab !== "tests" && !Ie())) return;
    if (force || Date.now() >= cohortRetryAt && (!I() || !sameLabPair(verifiedLabPair))) {
        refreshLabGroup();
    }
}function Fe(){(K||(K=(async()=>{try{const e=await l("read");return!(!(e&&110===e.schema&&Array.isArray(e.rows)&&Number.isFinite(e.savedAt))||R.loaded||R.rows.length||(R.rows=e.rows,R.auditRows=Array.isArray(e.auditRows)?e.auditRows:[],R.sheetColumns=e.columns||{},R.discarded=e.excluded||null,R.checked=e.savedAt,R.hash=e.hash||"",R.loaded=!0,R.fromCache=!0,R.cache=null,R.scopedCache=null,D(),Ie()&&me(!1),0))}catch(e){return R.cacheError=!0,!1}})())).then(()=>restoreLabPair()).then(()=>{D();xe();if(Ie())me(false);}),document.addEventListener("dashboardTabChanged",(()=>{Me(!1),D(),xe()})),document.addEventListener("click",(e=>{const t=e.target.closest?.("[data-opm-lab-type]");t&&(R.focusPerson={sap:t.dataset.opmLabSap,nid:t.dataset.opmLabNid},R.search=t.dataset.opmLabSap||t.dataset.opmLabNid,R.labFamily="all",R.type=t.dataset.opmLabType,R.filter="all",R.duplicateFilter="all",R.autoFilter=!0,R.resultFilter="all",R.preset="all",R.page=0,R.scopedCache=null,window.__mohLab?.focusPerson?.(),window.__mohLab?.setUnifiedPeriod?.("all"),window.openDashboardTab("dailyLab"),Me(!1),me(!1))})),Re(),$e(),s("opmChanges")?.remove();const e=s("dailyLabDashboard");if(e){let t=!1;const a=()=>{t=!1;const{from:n,to:o}=g(),N="custom"===R.preset&&n===o?n:"";e.querySelectorAll("[data-moh-day]").forEach((e=>{const t=!!N&&e.dataset.mohDay===N;e.classList.contains("active")!==t&&e.classList.toggle("active",t),e.getAttribute("aria-pressed")!==String(t)&&e.setAttribute("aria-pressed",String(t))}))};new MutationObserver((()=>{t||(t=!0,requestAnimationFrame(a))})).observe(e,{subtree:!0,childList:!0})}document.addEventListener("click",(e=>{
        if(e.target.closest?.("[data-opm47-retry]"))return e.preventDefault(),e.stopPropagation(),void Me(!0);const t=e.target.closest?.("#mohPrev,#mohNext");if(t&&t.closest(".gs39-main"))return e.preventDefault(),e.stopPropagation(),void le(R.page+("mohNext"===t.id?1:-1));const n=e.target.closest?.("[data-gs39-filter],[data-gs39-type],[data-gs39-preset],[data-gs39-detail],[data-gs39-export],[data-gs40-advanced],[data-gs43-result]");if(n){if(e.preventDefault(),e.stopPropagation(),n.hasAttribute("data-gs43-result"))return R.resultFilter=n.dataset.gs43Result,void le(0);if(n.hasAttribute("data-gs39-filter")){const e=n.dataset.gs39Filter;if(!["all","matched","other","earlier","later","matchedAny","excelOnly","labOnly","review","pending","partial","published","resultIdentity"].includes(e))return;return void selectComparisonFilter(e)}if(n.hasAttribute("data-gs39-type"))return R.type=n.dataset.gs39Type,R.resultFilter="all",R.scopedCache=null,window.__mohLab?.setUnifiedType?.(["FIT","PSA"].includes(R.type)?R.type:"all",!1),void le(0);n.hasAttribute("data-gs39-detail")?function(e){const t=oe(se()).filter((e=>"paired"!==R.type||e.members.length>1))[e];if(!t)return;if(1===t.members.length)return void ue(t.members[0]);const n=t.members,o=n[0].excel||{},R=n[0].lab||{};let N=s("gs39-detail");N||(N=document.createElement("dialog"),N.id="gs39-detail",N.dir="rtl",N.className="gs37-dialog",document.body.append(N));const K=n.map(((e,t)=>{const n=e.excel||{},o=e.lab||{},R=W(e),N=n.type||o.type||"—";return`<section class="lab78-detail-panel"><h4>${c(N)}</h4><dl><div><dt>Excel_Sync</dt><dd>${c(J(n))} · ${w(n.doneDate||n.date)}</dd></div><div><dt>المعمل</dt><dd>${c(o.lab||"—")} · ${w(o.date)}</dd></div><div><dt>المطابقة</dt><dd>${c(Y(e))}</dd></div><div><dt>النتيجة</dt><dd>${c(R.title)}: ${c(R.detail)}</dd></div></dl><button type="button" data-lab78-open="${t}">تفاصيل ${c(N)}</button></section>`})).join("");N.innerHTML=`<header><strong>${c(o.name||R.name||"تفاصيل التحليلين")}</strong><button type="button" data-gs39-close aria-label="إغلاق">×</button></header><p>SAP: ${c(employeeDisplaySap(n[0])||"—")} · الرقم القومي: ${c(o.nid||R.nid||"—")}</p><div class="lab78-details">${K}</div>`,N.querySelector("[data-gs39-close]").onclick=()=>N.close(),N.querySelectorAll("[data-lab78-open]").forEach((e=>e.onclick=()=>{const t=n[Number(e.dataset.lab78Open)];N.close(),ue(t)})),N.showModal?N.showModal():N.setAttribute("open","")}(+n.dataset.gs39Detail):n.hasAttribute("data-gs39-export")&&ke(n.dataset.gs39Export).catch((e=>(window.uiToast||console.warn)("خطأ التصدير: "+e.message)))}}),!0),document.addEventListener("change",(e=>{
        if(e.target.matches?.("[data-gs56-duplicates]")){const value=e.target.value;if(!["all","any","ours","lab","both"].includes(value))return;R.duplicateFilter=value;R.filter=value==="all"?"all":"duplicates";R.autoFilter=false;R.resultFilter="all";le(0);return;}e.target.matches?.("#dailyLabDashboard [data-gs43-result-select]")&&(R.resultFilter=e.target.value,le(0))}),!0);let t=0;document.addEventListener("input",(e=>{"mohSearch"===e.target?.id&&(e.stopImmediatePropagation(),R.focusPerson=null,R.search=e.target.value,clearTimeout(t),t=setTimeout((()=>{le(0);me(false)}),160))}),!0),document.addEventListener("mohLabSettled", () => {
    D();
    if (Ie()) me(false);
    if (!cohortFlight && he && !sameLabPair(verifiedLabPair) && !document.hidden) Me(true);
    else Me(false);
}),document.addEventListener("mohLabUpdated",()=>Me(false)),document.addEventListener("dataUpdated",(()=>{D(),xe()})),document.addEventListener("elAuthStateChanged",(()=>setTimeout((()=>Me(!1)),250))),window.addEventListener("online",(()=>{clearTimeout(Te),Te=setTimeout((()=>Me(!1)),2200)})),document.addEventListener("visibilitychange",(()=>{document.hidden||Me(!1)})),document.addEventListener("click",(e=>{e.target.closest?.('[data-dashboard-tab="dailyLab"],[data-dashboard-tab="tests"]')&&setTimeout((()=>{Re(),Me(!1)}),120)}),!0),setTimeout((()=>{Re(),$e(),Me(!1)}),700),setTimeout((()=>{D()&&xe()}),2600);
    const updateTrendHover=(stage,clientX)=>{
        if(!stage)return;
        let pts=stage._ltPts;
        if(!pts){
            try{pts=JSON.parse(stage.dataset.points||"[]");}catch{pts=[];}
            stage._ltPts=pts;
        }
        if(!pts.length)return;
        const svg=stage.querySelector(".opm-lt-svg");
        const hoverG=stage.querySelector(".opm-lt-hover");
        const tip=stage.querySelector(".opm-lt-tip");
        if(!svg||!hoverG||!tip)return;
        const rect=svg.getBoundingClientRect();
        if(!rect.width)return;
        const svgX=((clientX-rect.left)/rect.width)*1000;
        let best=pts[0],bestDist=Math.abs(pts[0].x-svgX);
        for(let i=1;i<pts.length;i++){
            const d=Math.abs(pts[i].x-svgX);
            if(d<bestDist){best=pts[i];bestDist=d;}
        }
        hoverG.hidden=false;
        const ch=hoverG.querySelector(".opm-lt-crosshair");
        const fo=hoverG.querySelector(".opm-lt-focus.is-ours");
        const fm=hoverG.querySelector(".opm-lt-focus.is-matched");
        if(ch){ch.setAttribute("x1",best.x);ch.setAttribute("x2",best.x);}
        if(fo){fo.setAttribute("cx",best.x);fo.setAttribute("cy",best.yo);}
        if(fm){fm.setAttribute("cx",best.x);fm.setAttribute("cy",best.ym);}
        const gap=Math.max(0,best.ours-best.matched);
        const dayRate=best.ours?Math.round((best.matched/best.ours)*100):0;
        tip.innerHTML=`<div class="opm-lt-tip-date"><bdi>${c(best.label)}</bdi></div><div class="opm-lt-tip-row"><span class="is-ours"><i></i>تسجيلنا</span><strong><bdi>${best.ours.toLocaleString("en-US")}</bdi></strong></div><div class="opm-lt-tip-row"><span class="is-matched"><i></i>المطابق</span><strong><bdi>${best.matched.toLocaleString("en-US")}</bdi></strong></div><div class="opm-lt-tip-gap${gap===0?" is-ok":""}"><span>${gap>0?`متبقي ${gap.toLocaleString("en-US")}`:"مطابق بالكامل"}</span><b><bdi>${dayRate}%</bdi></b></div>`;
        tip.hidden=false;
        const pctX=(best.x/1000)*100;
        tip.style.left=`${Math.min(82,Math.max(18,pctX))}%`;
    };
    document.addEventListener("pointermove",(ev)=>{
        const stage=ev.target.closest?.("[data-opm-lt-stage]");
        if(stage)updateTrendHover(stage,ev.clientX);
    });
    document.addEventListener("pointerleave",(ev)=>{
        const stage=ev.target?.matches?.("[data-opm-lt-stage]")?ev.target:null;
        if(!stage)return;
        const hoverG=stage.querySelector(".opm-lt-hover");
        const tip=stage.querySelector(".opm-lt-tip");
        if(hoverG)hoverG.hidden=true;
        if(tip)tip.hidden=true;
    },!0);
}let Be={rows:null,events:null,bySap:new Map,eventsBySap:new Map};window.__opmExcelSyncExplain=function(e){const t=m(e);if(Be.rows!==R.auditRows||Be.events!==R.rows){const e=new Map,t=new Map;for(const t of R.auditRows)t.sap&&(e.has(t.sap)||e.set(t.sap,[]),e.get(t.sap).push(t));for(const e of R.rows)e.sap&&(t.has(e.sap)||t.set(e.sap,[]),t.get(e.sap).push(e));Be={rows:R.auditRows,events:R.rows,bySap:e,eventsBySap:t}}const n=Be.bySap.get(t)||[],o=Be.eventsBySap.get(t)||[];return{sap:t,loaded:R.loaded,cached:R.fromCache,loading:R.loading,lastRead:R.checked,error:R.error||"",columns:R.sheetColumns,rawRows:n.map((e=>({sap:e.sap,nid:e.nid,date:e.date,fit:e.fitValue,tube:e.tubeValue,psa:e.psaValue,fitStage:e.fitStage||"",psaStage:e.psaStage||"",dateIssue:e.dateIssue||""}))),events:o.map((e=>({type:e.type,stage:e.stage,date:e.date,sourceText:e.sourceText})))}},window.__OPM_GOOGLE_LAB_V39_TEST__={comparisonDay:opmComparisonDay,excelOperatingScope,matchesLabRegionScope,duplicateExportRows,duplicateControls,matchesDuplicate,expectedLabName,labFamily:labFamily,itemLabFamily:itemLabFamily,day:b,dateDirection:dateDirection,matchesRegistration:matchesRegistration,parseSheet:A,reconcile:z,compareLaboratory,counts:re,resultInfo:W,sourceHas:ve,registerMatches:_e,eventStage:function(e){let t=null,n=null,o=null,R=null;for(const N of e)"done"===N.stage||"drawn"===N.stage?(!t||N.date>t.date||N.date===t.date&&N.index>t.index)&&(t=N):"refused"===N.stage?(!n||N.date>n.date||N.date===n.date&&N.index>n.index)&&(n=N):"started"===N.stage?(!o||N.date>o.date||N.date===o.date&&N.index>o.index)&&(o=N):(!R||N.date>R.date||N.date===R.date&&N.index>R.index)&&(R=N);return{stage:t?"done":n?"refused":o?"started":R?"tube":"",chosen:t||n||o||R,done:t,ref:n,started:o,tube:R}},groupEvents:function(e,t){const n=e.filter((e=>e.date<=t)),o=new Map,R=new Map;for(const e of n)if(e.nid&&e.sap){const t=e.type+"|"+e.nid,n=o.get(t);o.set(t,n&&n!==e.sap?"CONFLICT":e.sap)}for(const e of n){const t=e.nid?o.get(e.type+"|"+e.nid):null,n=e.sap||(t&&"CONFLICT"!==t?t:""),N=e.type+"|"+(n?"sap:"+n:"nid:"+e.nid);let K=R.get(N);K||(K={key:N,type:e.type,sap:n,nid:e.nid,name:e.name,events:[],labs:[],conflict:"CONFLICT"===t},R.set(N,K)),("CONFLICT"===t||K.nid&&e.nid&&K.nid!==e.nid)&&(K.conflict=!0),K.events.push(e),K.nid||(K.nid=e.nid),K.name||(K.name=e.name)}const N=new Map,K=new Map;for(const e of R.values()){e.sap&&N.set(e.type+"|"+e.sap,e);for(const t of new Set(e.events.map((e=>e.nid)).filter(Boolean))){const n=e.type+"|"+t,o=K.get(n);K.set(n,o&&o!==e?"CONFLICT":e)}}return{groups:R,bySap:N,byNid:K}},auditBounds:g,ready:I,sourceHas:ve,registerMatches:_e,tableBox:de,periodItems:ee,scoped:te,selected:se,getState:()=>R,exportReady:P,commitSources:D,readinessMessage:F,install:Re,installTargetBridge:$e,exportRows:ke,reconcileTargetLedger:Se},document.addEventListener('click',event=>{const sBtn=event.target.closest?.('[data-opm-lab-site]');if(sBtn){event.preventDefault();event.stopPropagation();R.siteFilter=sBtn.dataset.opmLabSite||'all';R.scopedCache=null;R.cache=null;periodScope=null;R.page=0;me(!0);syncLabTrendHost();return;}if(event.target.closest?.('#mohRefresh')){employeeReferenceAttempted=false;employeeReferenceAttempts=0;employeeReferenceRetryAt=0;employeeDisplayIndexCache=null;}},true);window.addEventListener('online',()=>{employeeReferenceAttempted=false;employeeReferenceAttempts=0;employeeReferenceRetryAt=0;});document.addEventListener('opmEmployeeIdentityReady',()=>{R.scopedCache=null;if(document.body.dataset.activeTab==='dailyLab')me(false)});"loading"===document.readyState?document.addEventListener("DOMContentLoaded",Fe,{once:!0}):Fe()}();
