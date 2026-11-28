!function(){"use strict";const t=document.getElementById("checkupPanel");if(!t)return;window.__CHECKUP_WORKFORCE_SOURCE__={workbook:"MOH",sheet:"البيانات المرجعية",gid:"1641178878",columns:"all; final two columns = residence",role:"MASTER_WORKFORCE"};const i={gid:"502748916",label:"حالة تحديث SAP",query:"select A,B,C,D,E,F,G",range:"A1:G3",minCols:7,headers:[["التقرير"],["آخر تحديث مؤكد (القاهرة)"],["السجلات المؤكدة"],["الجديدة في آخر تشغيل"],["ملف المصدر"],["الحالة"],["السنة"]],positional:!0},g={gid:"1431183742",label:"SAP المبادرة",query:"select A,B where A is not null",minCols:2,dateCols:[1],headers:[["Personnel Number"],["Created On"]],positional:!0},v={gid:"1004543563",label:"كشف السمعيات",query:"select A,B where A is not null",minCols:2,headers:[["الساب","sap"],["موقف السمعيات","الحالة","status"]]},a=t=>String(t??"").replace(/[\u200e\u200f\uFEFF]/g,"").replace(/\s+/g," ").trim(),o=t=>{let i=a(t).replace(/[٠-٩]/g,t=>String("٠١٢٣٤٥٦٧٨٩".indexOf(t)));if(/[eE][+-]?\d+$/.test(i)){const t=Number(i);Number.isFinite(t)&&(i=t.toFixed(0))}return i.replace(/\.0+$/,"").replace(/\D/g,"")},r=t=>o(t).replace(/^0+(?=\d)/,""),s=t=>a(t).replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[t])),c=t=>a(t).normalize("NFKC").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/ـ/g,"").toLowerCase(),d=t=>String(t).padStart(2,"0");function l(){try{return new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Cairo",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date)}catch(t){const i=new Date;return i.getFullYear()+"-"+d(i.getMonth()+1)+"-"+d(i.getDate())}}function u(t,i){return window.__opmDate.parse(t,i||"dmy")}const p=t=>{const i=u(t);return i?i.slice(8,10)+"/"+i.slice(5,7)+"/"+i.slice(0,4):a(t)||"—"},h=t=>Number(t||0).toLocaleString("en-US"),k=[{key:"group",label:"المجموعة",all:"كل المجموعات"},{key:"building",label:"المبنى",all:"كل المباني"},{key:"department",label:"الإدارة",all:"كل الإدارات"},{key:"activity",label:"النشاط",all:"كل الأنشطة"},{key:"section",label:"القسم",all:"كل الأقسام"},{key:"manager",label:"المدير",all:"كل المديرين"}],m={pendingInitiative:"إجمالي المتبقي للمبادرة",pendingPeriodic:"إجمالي المتبقي للكشف الدوري",pendingHearing:"إجمالي المتبقي للسمعيات",target:"المستهدفون اليوم",multi:"أولوية متعددة",initiative:"محتاج مبادرة",periodic:"محتاج كشف دوري",hearing:"محتاج سمعيات",present:"كل الحاضرين",doneInitiative:"تمت المبادرة اليوم",donePeriodic:"تم الدوري اليوم",doneHearing:"منفذ السمعيات",completedInitiative:"منفذ المبادرة · جميع التواريخ",completedPeriodic:"منفذ الكشف الدوري · جميع التواريخ",issues:"مراجعة البيانات",all:"كل العمالة"},y={model:[],mode:"target",userMode:!1,search:"",page:1,pageSize:80,org:{workplace:new Set,building:new Set,department:new Set,group:new Set,activity:new Set,section:new Set,manager:new Set},menu:null,loading:!1,lastBuild:0,metricsCache:null,dateCounts:{initiative:new Map,periodic:new Map},bookingDate:l(),bookingType:"",sources:null,sourcePromise:null,sourceRetryAfter:0,opened:!1};let b=0,f=0,x=0;const S="snapshots",A="sap-execution-2026-v6";let T=null;function E(){return T||(T=new Promise((t,i)=>{try{const g=indexedDB.open("ELARABY_HEALTH_CHECKUP_CACHE_V1",1),v=setTimeout(()=>i(new Error("Cache timeout")),5e3);g.addEventListener("success",()=>clearTimeout(v)),g.addEventListener("error",()=>clearTimeout(v)),g.onupgradeneeded=()=>{const t=g.result;t.objectStoreNames.contains(S)||t.createObjectStore(S)},g.onsuccess=()=>t(g.result),g.onerror=()=>i(g.error||new Error("IDB")),g.onblocked=()=>i(new Error("IDB blocked"))}catch(t){i(t)}}),T)}function _(){return{loaded:!1,loading:!1,error:"",updatedAt:"",checkedAt:"",cacheSavedAt:"",periodic:{ready:!1,bySap:new Map,dateCounts:new Map,bookingDateCounts:new Map,bookingProtocolDates:new Map,rows:0,doneUnique:0},initiative:{ready:!1,bySap:new Map,byNid:new Map,dateCounts:new Map,bookingDateCounts:new Map,rows:0,doneUnique:0},hearing:{ready:!1,bySap:new Map,rows:0,targetUnique:0,doneUnique:0}}}function C(){return window.__REFERENCE_WORKFORCE_READY__&&Array.isArray(window.__REFERENCE_WORKFORCE__)?window.__REFERENCE_WORKFORCE__:[]}function P(){return!!window.__REFERENCE_WORKFORCE_READY__}function M(t){const i=c(t&&t.workplace);return i?"قويسنا"===i||i.includes("araby menofya")||i.includes("menofya")?"قويسنا":"بنها"===i||"قليوب"===i||i.includes("araby qalyoubia")||i.includes("qalyoubia")||i.includes("qalyub")?"بنها_قليوب":"other":"other"}function R(t,i,g){if(!i||!g)return;let v=t.get(i);v||t.set(i,v=new Set),v.add(g)}function D(){const t=y.sources||_();return!!(t.periodic.ready&&t.initiative.ready&&t.hearing.ready)}async function L(config, fresh = false, verification = {}) {
 const url = "https://docs.google.com/spreadsheets/d/1zUal4mM2_m9HKDkku0Efk_zKNbIK5QI65xHt2a3xHP8/gviz/tq?gid=" + encodeURIComponent(config.gid) +
  "&headers=" + (config.headerRows ?? 1) + "&tq=" + encodeURIComponent(config.query) +
  (config.range ? "&range=" + encodeURIComponent(config.range) : "");
 const reply = await window.__opmReadGviz(url, {priority:config.range ? 5 : 3, fresh, timeout:65000, ...verification});
 const gateway = reply?.gw || {};
 if (gateway.stale || gateway.pendingSourceCheck || gateway.refreshing || gateway.fresh === false) {
  const error = new Error("المصدر يعرض نسخة محفوظة؛ لم يتأكد أحدث تحديث");
  error.retryAfter = gateway.retryAfter;
  throw error;
 }
 if (config._cachedHash && config._cachedHash === gateway.hash && Array.isArray(config._cachedRows)) {
  return config._cachedRows;
 }
 const table = reply?.table;
  if (!Array.isArray(table?.rows)) throw new Error("استجابة غير صالحة من " + config.label);
  const cols = Array.isArray(table.cols) ? table.cols : [];
  if (config.minCols && cols.length < config.minCols) throw new Error(config.label + ": عدد الأعمدة أقل من المتوقع");
  const labels = cols.map(col => c(col?.label));
  const missing = config.headers?.filter((allowed, index) => !allowed.some(label =>
   config.positional ? labels[index] === c(label) : labels.some(value => value === c(label) || value.includes(c(label)))));
  if (missing?.length) throw new Error(config.label + ": أعمدة مطلوبة غير موجودة — " + missing.map(labels => labels[0]).join("، "));
 const cache = config._parsedRows ||= new WeakMap();
 const rows = table.rows.map(row => {
  let values = cache.get(row);
  if (values) return values;
  values = (row.c || []).map((cell, index) => {
   if (!cell) return "";
   const formatted = a(cell.f);
   return config.dateCols?.includes(index) && /^\d{4}-\d{2}-\d{2}$/.test(formatted) ? formatted : cell.v ?? "";
  });
  cache.set(row, values);
  return values;
 });
 if (!rows.length && !gateway.confirmedEmpty) throw Error(config.label + " · استجابة فارغة غير مؤكدة");
 rows.__changedAt = gateway.changedAt;
 rows.__hash = gateway.hash;
 config._cachedRows = rows;
 config._cachedHash = gateway.hash;
 return rows;
}y.sources=_(),window.__CHECKUP_EXECUTION_STATE__=y.sources,window.__checkupRegionByWorkplace=M;const B={gid:"1247029273",label:"SAP الدوري",query:"select A,B,C where A is not null",minCols:3,dateCols:[1],headers:[["Person ID"],["Date Perf."],["Health S. protocol"]],positional:!0};function O(t,i){const g=new Map,v=new Map,k=new Map,m=new Map;let y=0;t.forEach(t=>{const i=r(t[0]);if(!i)return;y++;const b=u(t[1],"dmy"),f=function(t){const i=c(t).replace(/[\u2010-\u2015\u2212]/g,"-").replace(/\s*-\s*/g,"-");return"general-per"===i?"periodic":"consul-gen"===i?"repeat":"other"}(t[2]);if(b){R(k,b,"s:"+i);let t=m.get(b);t||(t=new Map,m.set(b,t));let g=t.get(i);g||t.set(i,g=new Set),g.add(f)}if("periodic"!==f)return;let x=g.get(i);x||g.set(i,x={done:!0,date:"",raw:"General-Per",dates:new Set}),b&&(x.dates.add(b),x.date=function(t,i){return t?i&&i>t?i:t:i||""}(x.date,b),R(v,b,i))});const b=new Map;m.forEach((t,i)=>{const g={periodic:new Set,repeat:new Set,other:new Set};t.forEach((t,i)=>t.forEach(t=>g[t].add("s:"+i))),b.set(i,g)}),i.periodic={ready:!0,bySap:g,dateCounts:v,bookingDateCounts:k,bookingProtocolDates:b,rows:y,doneUnique:g.size,dateOrder:"dmy"}}function q(t,i){const g=new Map,v=new Map,k=new Map;let m=0;for(const i of t){const t=r(i[0]);if(!t)continue;m++;const y=u(i[1],"mdy"),b=g.get(t);(!b||y>b.date)&&g.set(t,{done:!0,date:y,raw:"مسجل في SAP"}),R(v,y,t),R(k,y,"s:"+t)}i.initiative={ready:!0,bySap:g,byNid:new Map,dateCounts:v,bookingDateCounts:k,rows:m,doneUnique:g.size}}function F(t,i){const g=new Map;let v=0;t.forEach(t=>{const i=r(t[0]);if(!i)return;v++;const k=a(t[1]),m=c(k);let y=g.get(i);y||g.set(i,y={target:!0,done:!1,raw:"",statuses:new Set}),k&&y.statuses.add(k),"done"===m&&(y.done=!0),y.raw&&"done"!==m||(y.raw=k)});let k=0;g.forEach(t=>{t.done&&k++}),i.hearing={ready:!0,bySap:g,rows:v,targetUnique:g.size,doneUnique:k}}let checkupRecoveryTimer = 0, checkupRecoveryAttempts = 0, sapClockRead = null;
const checkupNames = ["periodic", "initiative", "hearing"];
const checkupBook = "1zUal4mM2_m9HKDkku0Efk_zKNbIK5QI65xHt2a3xHP8";
const committedCheckupRows = new Map();
function mayReadCheckups() {
 const root = document.documentElement;
 return !root.classList.contains("el-auth-locked") && root.dataset.elAuthRole !== "qc";
}
function setCheckupSources(state, event) {
 y.sources = window.__CHECKUP_EXECUTION_STATE__ = state;
 document.dispatchEvent(new CustomEvent(event, {detail: state}));
}
function recoverCheckupSources() {
 clearTimeout(checkupRecoveryTimer);
 if (!y.sources.error || !mayReadCheckups() || document.hidden || navigator.onLine === false) return;
 checkupRecoveryTimer = setTimeout(() => {
  if (!document.hidden && navigator.onLine !== false) H(false);
 }, Math.max(1000, y.sourceRetryAfter - Date.now()));
}
function readCheckupSapClock(fresh = false, plan) {
 if (sapClockRead) return sapClockRead;
 if (!mayReadCheckups() || navigator.onLine === false) return Promise.resolve(false);
 const gatewayPlan = plan && [...plan.receipts.values()].find(receipt => receipt.params.gid === i.gid);
 sapClockRead = L(i, fresh, {expectedHash: gatewayPlan?.hash}).then(rows => {
  if (!mayReadCheckups()) return false;
  window.__checkupSapClockState = {loaded: true};
  const state = y.sources;
  state.sap = rows;
  let changed = false;
  for (const name of checkupNames) {
   const source = state[name];
   if (!source.ready || !source.awaitingSapClock) continue;
   const clock = checkupSapClock(name, source, rows);
   if (!clock) continue;
   source.changedAt = clock;
   source.awaitingSapClock = false;
   changed = true;
  }
  if (changed) setCheckupSources(state, "checkupSourcesStatus");
  return true;
 }).catch(error => {
  window.__checkupSapClockState = {...window.__checkupSapClockState, error: error.message};
  return false;
 }).finally(() => { sapClockRead = null; });
 return sapClockRead;
}
window.__checkupRefreshSapClock = readCheckupSapClock;

async function restoreCheckupSources(configs, build) {
 const db = await E();
 const snapshot = await new Promise((resolve, reject) => {
  const request = db.transaction(S, "readonly").objectStore(S).get(A);
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
 });
 if (!mayReadCheckups() || !Number.isSafeInteger(snapshot?.revision) ||
     !checkupNames.every(name => Array.isArray(snapshot[name]) && snapshot.hashes?.[name])) return;
 const state = {..._(), loaded: true, cached: true, revision: snapshot.revision, sap: snapshot.sap || []};
 for (const [index, name] of checkupNames.entries()) {
  const rows = snapshot[name];
  build[index](rows, state);
  state[name].appliedHash = snapshot.hashes[name];
  state[name].changedAt = snapshot.clocks?.[name] || "";
  state[name].awaitingSapClock = !checkupSapClock(name, state[name], state.sap);
  committedCheckupRows.set(configs[index].gid, rows);
 }
 setCheckupSources(state, "checkupSourcesUpdated");
 if (P()) ge(0);
}

function saveCheckupSources(state, configs) {
 const snapshot = {revision: state.revision, sap: state.sap, hashes: {}, clocks: {}};
 for (const [index, name] of checkupNames.entries()) {
  snapshot[name] = committedCheckupRows.get(configs[index].gid);
  snapshot.hashes[name] = state[name].appliedHash;
  snapshot.clocks[name] = state[name].changedAt;
 }
 E().then(db => db.transaction(S, "readwrite").objectStore(S).put(snapshot, A)).catch(() => {});
}

function H(fresh = false, plan = null) {
 if (!mayReadCheckups()) return Promise.resolve(y.sources);
 if (y.sourcePromise) return y.sourcePromise;
 if (!fresh && (Date.now() < y.sourceRetryAfter || y.sources.loaded && !y.sources.cached && !y.sources.error)) {
  return Promise.resolve(y.sources);
 }
 clearTimeout(checkupRecoveryTimer);
 const configs = [B, g, v], build = [O, q, F];
 y.sourcePromise = (async () => {
  if (!y.sources.loaded && !y.sources.cacheTried) {
   y.sources.cacheTried = true;
   try { await restoreCheckupSources(configs, build); } catch (_) {}
  }
  if (!mayReadCheckups()) return y.sources;
  const previous = y.sources;
  setCheckupSources({...previous, loading: true, error: ""}, "checkupSourcesLoading");
  if (y.opened) ge(0);

  try {
   if (navigator.onLine === false) throw Error("الاتصال منقطع · آخر بيانات مكتملة معروضة");
   const revision = plan?.revision || await window.__opmWorkbookFence(checkupBook);
   const receipts = plan ? [...plan.receipts.values()] : [];
   const reads = configs.map((config, index) => {
    const receipt = receipts.find(item => item.params.book === checkupBook &&
     item.params.gid === config.gid && item.revision === revision);
    const prior = previous[checkupNames[index]], current = committedCheckupRows.get(config.gid);
    if (prior.ready && current && receipt?.hash === prior.appliedHash && receipt.reuse !== false) {
     return Promise.resolve({rows: current, hash: receipt.hash});
    }
    return L(config, fresh, {expectedHash: receipt?.hash, expectedRevision: revision})
     .then(rows => ({rows, hash: rows.__hash}))
     .catch(error => {
      throw Object.assign(Error(config.label + " · " + error.message), {
       retryAfter: error.retryAfter, reasonCode: error.reasonCode
      });
     });
   });
   const results = await Promise.allSettled(reads);
   const failed = results.find(result => result.status === "rejected");
   if (failed) throw failed.reason;
   // Each response or reused receipt has already been verified at this exact
   // revision. A later edit is picked up on the next watcher pass.
   if (!mayReadCheckups()) return previous;
   const staged = results.map(result => result.value);
   const state = {...previous, loading: false, cached: false, error: "", missing: false, loaded: true, revision,
    sap: y.sources.sap || previous.sap};
   // All builders write to this draft only. Any failed validation keeps the
   // old indexes, the old row arrays, and the old counts as one unit.
   let changed = false;
   for (const [index, name] of checkupNames.entries()) {
    const {rows, hash} = staged[index], prior = previous[name];
    if (!hash) throw Error(configs[index].label + " · بصمة المصدر غير متاحة");
    if (prior.ready && hash === prior.appliedHash) continue;
    build[index](rows, state);
    J(name, rows, prior, state.sap, state[name]);
    state[name].appliedHash = hash;
    changed = true;
   }
   for (const [index, config] of configs.entries()) committedCheckupRows.set(config.gid, staged[index].rows);
   state.checkedAt = new Date().toLocaleString("ar-EG");
   checkupRecoveryAttempts = 0;
   y.sourceRetryAfter = 0;
   setCheckupSources(state, changed ? "checkupSourcesUpdated" : "checkupSourcesStatus");
   if (changed || previous.cached) saveCheckupSources(state, configs);
   if (y.opened) ge(0);
   if (!window.__checkupSapClockState?.loaded) readCheckupSapClock();
   return state;
  } catch (error) {
   if (!mayReadCheckups()) return previous;
   const moved = error.reasonCode === "workbook_changed";
   if (!moved) checkupRecoveryAttempts = Math.min(7, checkupRecoveryAttempts + 1);
   y.sourceRetryAfter = Date.now() + (moved ? 1500 : Math.min(180000, Math.max(
    3000 * 2 ** (checkupRecoveryAttempts - 1), (Number(error.retryAfter) || 0) * 1000
   )));
   const state = {...previous, loading: false, error: error.message, missing: !previous.loaded};
   setCheckupSources(state, "checkupSourcesStatus");
   if (y.opened) ge(0);
   return state;
  } finally {
   if (!mayReadCheckups() && y.sources.loading) setCheckupSources(previous, "checkupSourcesStatus");
  }
 })().finally(() => { y.sourcePromise = null; recoverCheckupSources(); });
 return y.sourcePromise;
}
function N(t,i){const g=y.sources,v=r(t.sap),k=(r(t.nid),[]);let m=null,b=null,f=null;g.initiative.ready&&(m=v&&g.initiative.bySap.get(v)||null),g.periodic.ready&&v&&(b=g.periodic.bySap.get(v)||null),g.hearing.ready&&v&&(f=g.hearing.bySap.get(v)||null);const x={known:g.initiative.ready,done:!!g.initiative.ready&&!!m,date:m&&m.date||"",raw:m&&m.raw||"",issues:[]},S={known:g.periodic.ready,done:!!g.periodic.ready&&!!b,date:b&&b.date||"",raw:b&&b.raw||"",issues:[]},A={known:g.hearing.ready,target:g.hearing.ready?!!f:null,done:!(!g.hearing.ready||!f||!f.done),raw:f&&f.raw||"",issues:[]};return x.done&&!x.date&&k.push("مبادرة SAP بدون تاريخ"),S.done&&!S.date&&k.push("General-Per بدون تاريخ"),f&&f.statuses&&f.statuses.has("Done")&&f.statuses.has("Not Done")&&(A.raw="Done"),x.date&&x.date>i&&k.push("تاريخ مبادرة مستقبلي"),S.date&&S.date>i&&k.push("تاريخ دوري مستقبلي"),{initiative:x,periodic:S,hearing:A,issues:k}}function U(t){const i=[];return!0===t.needInitiative&&i.push("مبادرة"),!0===t.needPeriodic&&i.push("دوري"),!0===t.needHearing&&i.push("سمعيات"),i}let checkupModelDeps=null,checkupModelVersion=0,checkupLastPaint='',checkupRenderTicket=0,checkupTableCache=null;
function checkupDependencies(){const a=window.__ATTENDANCE_STATE__||{},s=y.sources||_();return [C(),C().length,window.__opmReferenceRevision||0,window.__dashboardRegion||'all',window.__banhaQalyoubSubFilter||'all',a.ids,a.loaded,a.day,a.dayVerified,a.snapshotSignature,a.count,l(),s.periodic.bySap,s.initiative.bySap,s.hearing.bySap,s.periodic.ready,s.initiative.ready,s.hearing.ready];}
function checkupModelCurrent(deps){return checkupModelDeps&&deps.length===checkupModelDeps.length&&deps.every((v,i)=>v===checkupModelDeps[i]);}
function checkupStateKey(){const sources=y.sources||_();return JSON.stringify([checkupModelVersion,P(),window.__LOOKUP_STATE__?.error,y.mode,y.issueFilter||'',y.search,y.page,y.bookingDate,y.bookingDateTo,y.bookingType,k.map(f=>[f.key,[...y.org[f.key]].sort()]),sources.loading,sources.error,sources.cached,sources.periodic.changedAt,sources.initiative.changedAt,sources.hearing.changedAt]);}
function paintCheckup(html){const key=checkupStateKey(),markup='<div class="ckx-workspace">'+html+'</div>';if(window.__opmStableView?.paint)window.__opmStableView.paint(t,markup,'.ckx-workspace',{viewKey:key});else t.innerHTML=markup;checkupLastPaint=key;}
function bookingCounts(fromDate,toDate){
 const to=toDate||fromDate;
 const out={all:new Set(),periodic:new Set(),repeat:new Set(),initiative:new Set(),other:new Set()};
 for(const person of y.model){if(!j(person,''))continue;const id=r(person.sap)?'s:'+r(person.sap):r(person.nid)?'n:'+r(person.nid):'';if(!id)continue;for(const type of ['periodic','repeat','initiative','other'])if(X(person,type,fromDate,to)){out[type].add(id);out.all.add(id)}}
 return Object.fromEntries(Object.entries(out).map(([key,set])=>[key,set.size]));
}

function z(){const deps=checkupDependencies();if(checkupModelCurrent(deps))return false;const t=function(){const t=window.__ATTENDANCE_STATE__&&window.__ATTENDANCE_STATE__.ids,i=new Set;return t&&"function"==typeof t.forEach&&t.forEach(t=>{const g=r(t);g&&i.add(g)}),i}(),i=l(),g=function(){let t=C();const i=window.__dashboardRegion||"all";return"all"!==i&&t.length?t.filter(function(t){const g=M(t);return"قويسنا"===i?"قويسنا"===g:"بنها_قليوب"===i?"بنها_قليوب"===g&&window.__townMatches(t):"قويسنا"!==g&&"بنها_قليوب"!==g}):t}(),v=new Array(g.length),k=function(){const t=y.sources||_();return{ready:D(),loading:!!t.loading,error:t.error||"",periodic:!!t.periodic.ready,initiative:!!t.initiative.ready,hearing:!!t.hearing.ready}}(),m={total:g.length,present:0,target:k.periodic&&k.initiative&&k.hearing?0:null,multi:k.periodic&&k.initiative&&k.hearing?0:null,pendingI:k.initiative?0:null,pendingP:k.periodic?0:null,pendingH:k.hearing?0:null,needI:k.initiative?0:null,needP:k.periodic?0:null,needH:k.hearing?0:null,doneIToday:k.initiative?0:null,donePToday:k.periodic?0:null,doneI:k.initiative?0:null,doneP:k.periodic?0:null,hearingTargets:k.hearing?0:null,doneH:k.hearing?0:null,issues:0,today:i};for(let k=0;k<g.length;k++){const y=g[k]||{},b=r(y.sap),f=r(y.nid),x=!!(b&&t.has(b)||f&&t.has(f)),S=N(y,i),A=S.initiative.known?!S.initiative.done:null,T=S.periodic.known?!S.periodic.done:null,B=!(!S.hearing.known||!S.hearing.target||S.hearing.done),ae={section:y.section||"",manager:y.manager||"",...window.__opmReferenceOrg?.(y),sap:y.sap||"",name:y.name||"",nid:y.nid||"",job:y.job||"",group:y.group||"",building:y.building||"",department:y.department||"",activity:y.activity||"",org:y.org||"",workplace:y.workplace||"",empStatus:y.status||"",present:x,initiative:S.initiative,periodic:S.periodic,hearing:S.hearing,needInitiative:A,needPeriodic:T,needHearing:B,issues:S.issues,search:"",searchRaw:""},xe=U(ae);ae.pendingCount=xe.length,ae.action=xe.length?xe.join(" + "):!1!==A||!1!==T||ae.hearing.target&&!ae.hearing.done?"غير محدد":"مكتمل",ae.doneInitiativeToday=ae.initiative.done&&ae.initiative.date===i,ae.donePeriodicToday=ae.periodic.done&&ae.periodic.date===i,ae.searchRaw=[ae.sap,ae.name,ae.nid,ae.job,ae.group,ae.building,ae.department,ae.activity,ae.section,ae.manager,ae.org,ae.workplace,ae.empStatus,ae.action,ae.initiative.raw,ae.periodic.raw,ae.hearing.raw,ae.issues.join(" ")].join(" "),x&&m.present++,null!=m.target&&x&&xe.length&&m.target++,null!=m.multi&&x&&xe.length>=2&&m.multi++,null!=m.pendingI&&!0===A&&m.pendingI++,null!=m.pendingP&&!0===T&&m.pendingP++,null!=m.pendingH&&!0===B&&m.pendingH++,null!=m.needI&&x&&!0===A&&m.needI++,null!=m.needP&&x&&!0===T&&m.needP++,null!=m.needH&&x&&!0===B&&m.needH++,null!=m.doneI&&ae.initiative.done&&m.doneI++,null!=m.doneP&&ae.periodic.done&&m.doneP++,null!=m.hearingTargets&&ae.hearing.target&&m.hearingTargets++,null!=m.doneH&&ae.hearing.target&&ae.hearing.done&&m.doneH++,null!=m.doneIToday&&ae.doneInitiativeToday&&m.doneIToday++,null!=m.donePToday&&ae.donePeriodicToday&&m.donePToday++,ae.issues.length&&m.issues++,v[k]=ae}const b=new Map,f=new Map;for(const row of v){if(row.initiative.done&&row.initiative.date)b.set(row.initiative.date,(b.get(row.initiative.date)||0)+1);if(row.periodic.done&&row.periodic.date)f.set(row.periodic.date,(f.get(row.periodic.date)||0)+1)}if(y.model=v,checkupModelDeps=deps,checkupModelVersion++,y.metricsCache=m,y.dateCounts={initiative:b,periodic:f},y.lastBuild=Date.now(),!y.userMode){const t=!!(window.__ATTENDANCE_STATE__||{}).loaded;y.mode=t&&k.periodic&&k.initiative&&k.hearing?"target":"all"}}function j(t,i){for(const g of k){if(g.key===i)continue;const v=y.org[g.key];if(v.size&&!v.has(a(t[g.key])))return!1}return!0}function K(t){switch(y.mode){case"target":return t.present&&t.pendingCount>0;case"multi":return t.present&&t.pendingCount>=2;case"pendingInitiative":return!0===t.needInitiative;case"pendingPeriodic":return!0===t.needPeriodic;case"pendingHearing":return!0===t.needHearing;case"initiative":return t.present&&!0===t.needInitiative;case"periodic":return t.present&&!0===t.needPeriodic;case"hearing":return t.present&&!0===t.needHearing;case"present":return t.present;case"completedInitiative":return t.initiative.done;case"completedPeriodic":return t.periodic.done;case"doneInitiative":return t.doneInitiativeToday;case"donePeriodic":return t.donePeriodicToday;case"doneHearing":return t.hearing.target&&t.hearing.done;case"issues":return t.issues.length>0&&(!y.issueFilter||t.issues.includes(y.issueFilter));default:return!0}}function W(){const t=c(y.search),i=[];for(const g of y.model)if(j(g,"")){if(y.bookingType){if(!X(g))continue}else if(!K(g))continue;t&&(g.search||(g.search=c(g.searchRaw)),!g.search.includes(t))||i.push(g)}return y.bookingType||"target"!==y.mode&&"multi"!==y.mode||i.sort((t,i)=>i.pendingCount-t.pendingCount||String(t.name).localeCompare(String(i.name),"ar")),i}function G(t){const i=l(),g=new Date(i+"T00:00:00Z"),v=[],k=y.dateCounts.initiative||new Map,m=y.dateCounts.periodic||new Map;for(let i=t-1;i>=0;i--){const t=new Date(g);t.setUTCDate(t.getUTCDate()-i);const y=t.toISOString().slice(0,10);v.push({date:y,initiative:k.get(y)||0,periodic:m.get(y)||0})}return v}function X(t,bookingType=y.bookingType,bookingDate=y.bookingDate||l(),bookingDateTo=y.bookingDateTo||bookingDate){if(!bookingType)return!0;const from=bookingDate,to=bookingDateTo>=from?bookingDateTo:from,g=r(t.sap),v=r(t.nid),sKey=g?"s:"+g:"",nKey=v?"n:"+v:"",hasId=set=>!!(set&&((sKey&&set.has(sKey))||(nKey&&set.has(nKey)))),a=(src,k)=>{const m=y.sources&&y.sources[src]||{};const map="periodic"===src&&k&&"all"!==k?(m.bookingProtocolDates||new Map):(m.bookingDateCounts||new Map);if(from===to){const entry=map.get(from);const set="periodic"===src&&k&&"all"!==k?entry?.[k]:entry;return hasId(set);}for(const [d,entry] of map.entries()){if(d<from||d>to)continue;const set="periodic"===src&&k&&"all"!==k?entry?.[k]:entry;if(hasId(set))return!0;}return!1;};return"initiative"===bookingType?a("initiative"):"all"===bookingType?a("periodic")||a("initiative"):a("periodic",bookingType)}function V(){const from=/^\d{4}-\d{2}-\d{2}$/.test(String(y.bookingDate||""))?y.bookingDate:l(),to=/^\d{4}-\d{2}-\d{2}$/.test(String(y.bookingDateTo||""))?y.bookingDateTo:from,effTo=to>=from?to:from,i=y.sources?.periodic||{},v=!!i.ready,k=y.sources?.initiative||{},m=!!k.ready,scoped=bookingCounts(from,effTo),x=v&&m?scoped.all:null,S=v?scoped.periodic:null,A=v?scoped.repeat:null,T=v?scoped.other:null,B=m?scoped.initiative:null,ae=y.bookingType||"",w=(t,i,g,v,k)=>'<button type="button" class="ck6-book-kpi '+k+(ae===t?" active":"")+'" data-ckx-booking="'+t+'" aria-pressed="'+(ae===t?"true":"false")+'"><span>'+i+"</span><strong>"+(null==g?"—":h(g))+"</strong><small>"+v+"</small></button>";return'<div class="ck6-book-bar"><div class="ck6-book-dates"><label><span>من</span><input type="date" id="ckxBookingDate" value="'+s(from)+'"></label><label><span>إلى</span><input type="date" id="ckxBookingDateTo" value="'+s(effTo)+'"></label></div><div class="ck6-book-presets"><button type="button" data-ck6-bpreset="today">اليوم</button><button type="button" data-ck6-bpreset="week">7 أيام</button><button type="button" data-ck6-bpreset="month">الشهر</button></div><button type="button" id="ckxBookingClear" class="ckx-booking-clear" '+(ae?"":"disabled")+'>إلغاء فلتر الجدول</button></div><div class="ck6-book-grid">'+w("all","إجمالي الحجوزات",x,"بدون تكرار","total")+w("periodic","كشف دوري",S,"General-Per","periodic")+w("repeat","تردد",A,"Consul - Gen","repeat")+w("initiative","المبادرة",B,"SAP المبادرة","initiative")+(null!=T&&T>0?w("other","أنواع أخرى",T,"أخرى","other"):"")+'</div>'}function Y(){return y.metricsCache||{total:0,present:0,target:null,multi:null,pendingI:null,pendingP:null,pendingH:null,needI:null,needP:null,needH:null,doneIToday:null,donePToday:null,doneI:null,doneP:null,hearingTargets:null,doneH:null,issues:0,today:l()}}function Z(t){return null==t?"—":h(t)}function $(t,i,g){return'<span class="'+("ok"===i?"ok":"bad"===i?"bad":"wait")+'"><i></i>'+t+(null!=g?" "+h(g):"")+"</span>"}function checkupSapClock(name, source, rows) {
 const label = {periodic:"الدوري", initiative:"المبادرة", hearing:"السمعيات"}[name];
 const report = (rows || []).find(row => a(row[0]) === label);
 return report && report[5] === "تم التحقق من Google Sheets" &&
  String(report[6]) === "2026" && Number(report[2]) === source.rows ? a(report[1]) : "";
}
function J(name, rows, previous, sap, source) {
 const signature = rows.__hash;
 source.signature = signature;
 if (signature === previous?.signature && previous.changedAt) {
  source.changedAt = previous.changedAt;
  source.awaitingSapClock = previous.awaitingSapClock;
  return;
 }
 const stamp = checkupSapClock(name, source, sap);
 const changed = Date.parse(rows.__changedAt || "");
 source.changedAt = stamp || new Date(changed || Date.now()).toLocaleString("ar-EG", {timeZone:"Africa/Cairo"});
 source.awaitingSapClock = !stamp;
}function checkupHeading(){const region=window.__dashboardRegion||'all',label=region==='all'?'كل المواقع':String(region).replace(/_/g,' ');return '<header class="ckx-page-title"><div><small>متابعة الفحوصات</small><h2>🩺 الدوري والمبادرة والسمعيات</h2></div><span class="ckx-page-scope">'+s(label)+'</span></header>'}
function Q(){
 const data=y.sources||_();
 return '<section class="ckx-source-clocks ckx-source-v53" aria-label="آخر تحديث لبيانات الفحوصات">'+
 '<div class="ckx-clock-heading"><b>آخر تحديث</b><small>توقيت القاهرة</small></div>'+
 '<div class="ckx-clock-list">'+[['periodic','الكشف الدوري','SAP'],['initiative','المبادرة','SAP'],['hearing','السمعيات','كشف السمعيات']].map(([key,label,origin])=>{
 const source=data[key]||{},cached=data.cached||!!data.error;
 const stamp=String(source.changedAt||'—');
 const status=source.ready?(cached?'نسخة محفوظة':'المصدر متاح'):(data.loading?'جارٍ التحديث':'بانتظار القراءة');
 return '<div class="ckx-source-clock" data-source="'+key+'"><div class="ckx-source-label"><b>'+label+'</b><span>'+origin+'</span></div><time dir="ltr" title="'+s(stamp)+'">'+s(stamp)+'</time><small class="ckx-source-state '+(cached?'is-cached':source.ready?'is-ready':'is-waiting')+'"><i aria-hidden="true"></i>'+status+'</small></div>';
 }).join('')+'</div></section>';
}
function ee(t,i,g,v,k){const m=y.mode===t&&!y.bookingType;return'<button type="button" class="ckx-kpi '+(k||"")+(m?" active":"")+'" data-ckx-mode="'+t+'" aria-pressed="'+(m?"true":"false")+'" title="عرض الأشخاص: '+s(i)+'">'+function(t){const i={present:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',periodic:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11l2 2 4-4"/><path d="M9 3h6l1 2h3v16H5V5h3l1-2Z"/></svg>',initiative:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="M8.5 12h2l1-2 1.5 4 1-2h1.5"/></svg>',hearing:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 6-5 5-5 10a3 3 0 0 1-6 0"/><path d="M9 8a3 3 0 0 1 6 0c0 3-3 3-3 6"/></svg>',all:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>',target:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M22 12h-3M12 22v-3M2 12h3"/></svg>',multi:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/><circle cx="8" cy="7" r="1"/><circle cx="14" cy="12" r="1"/><circle cx="10" cy="17" r="1"/></svg>',doneInitiative:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/></svg>',donePeriodic:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10v4H7z"/><path d="M5 5h14v16H5z"/><path d="m8 14 2 2 5-5"/></svg>'};return'<span class="ckx-kicon">'+(i[t]||i.all)+"</span>"}(t)+'<span class="ckx-kpi-copy"><span class="ckx-knum">'+Z(g)+"</span><b>"+i+"</b><small>"+v+"</small></span></button>"}let checkupBookingsOpen=false;

function checkupService({key,label,pending,present,executed,target,complete}){
 const rate=executed==null||target==null ? null : target ? Math.round(executed/target*1000)/10 : 0;
 const fill=Math.min(100,rate??0);
 const pendingKey={periodic:"pendingPeriodic",initiative:"pendingInitiative",hearing:"pendingHearing"}[key];
 const active=[pendingKey,key,complete].includes(y.mode)&&!y.bookingType;
 const metric=(mode,title,value)=>`<button type="button" data-ckx-mode="${mode}" aria-controls="ckxPeopleTable"
   aria-pressed="${!y.bookingType&&y.mode===mode}"${value==null?' disabled':''}><span>${title}</span><bdi>${Z(value)}</bdi></button>`;
 return `<article class="ckx-service-panel${active?' active':''}" data-service="${key}" data-modes="${[key,pendingKey,complete].join(' ')}">
  <header><h3>${label}</h3><strong><bdi>${rate==null?'—':rate.toLocaleString('en-US',{maximumFractionDigits:1})+'%'}</bdi></strong></header>
  <div class="ckx-service-rate" role="progressbar" aria-label="نسبة تنفيذ ${label}" aria-valuemin="0" aria-valuemax="100"
   ${rate==null?'':`aria-valuenow="${fill}" aria-valuetext="${rate}%"`}><i style="--ckx-rate:${fill}%"></i></div>
  <div class="ckx-service-counts">
   ${metric(key,'حاضر ومطلوب',present)}
   ${metric(pendingKey,'المتبقي',pending)}
   ${metric(complete,'المنفّذ',executed)}
  </div>
  <footer><span>${key==='hearing'?'المستهدفون':'إجمالي العمالة'}</span><bdi>${Z(target)}</bdi></footer>
 </article>`;
}

function checkupServiceBoard(stats){
 const services=[
  {key:"periodic",label:"🩺 الكشف الدوري",pending:stats.pendingP,present:stats.needP,executed:stats.doneP,target:stats.total,complete:"completedPeriodic"},
  {key:"initiative",label:"🛡️ المبادرة",pending:stats.pendingI,present:stats.needI,executed:stats.doneI,target:stats.total,complete:"completedInitiative"},
  {key:"hearing",label:"🎧 السمعيات",pending:stats.pendingH,present:stats.needH,executed:stats.doneH,target:stats.hearingTargets,complete:"doneHearing"}
 ];
 const multiActive=!y.bookingType&&y.mode==="multi";
 return `<section class="ckx-service-panels" aria-label="موقف كل خدمة">${services.map(checkupService).join("")}</section>
  <div class="ck6-subbar">
   <details class="ckx-bookings"${checkupBookingsOpen?' open':''}><summary>📅 الحجوزات حسب الفترة</summary>
    <div class="ckx-bookings-body">${V()}</div></details>
   <button type="button" class="ck6-multi-btn${multiActive?' active':''}" data-ckx-mode="multi" aria-pressed="${multiActive}" title="الموظفون الحاضرون وعليهم أكثر من فحص مطلوب">
    <span>⚡ أولوية متعددة (أكثر من فحص)</span>
    <strong><bdi>${Z(stats.multi)}</bdi></strong>
   </button>
  </div>`;
}

const ck6FacetSearch={};function ne(t){const sel=y.org[t.key],counts=new Map(),searchMode=c(y.search);for(const row of y.model){if(!j(row,t.key))continue;if(y.bookingType){if(!X(row))continue;}else if(!K(row))continue;if(searchMode){row.search||(row.search=c(row.searchRaw));if(!row.search.includes(searchMode))continue;}const val=a(row[t.key]);if(!val||val==="—")continue;counts.set(val,(counts.get(val)||0)+1);}for(const chosen of sel)if(!counts.has(chosen))counts.set(chosen,0);const entries=[...counts.entries()].sort((a1,b1)=>{const sa=sel.has(a1[0])?1:0,sb=sel.has(b1[0])?1:0;return sb-sa||b1[1]-a1[1]||String(a1[0]).localeCompare(String(b1[0]),"ar");});const fq=String(ck6FacetSearch[t.key]||"").trim();const fqNorm=c(fq);const visible=fqNorm?entries.filter(([name])=>c(name).includes(fqNorm)):entries;const pluralMap={group:"المجموعات",building:"المباني",department:"الإدارات",activity:"الأنشطة",section:"الأقسام",manager:"المديرين"};const colTitle=pluralMap[t.key]||t.label;const itemsHtml=visible.slice(0,120).map(([name,cnt])=>{const active=sel.has(name);return'<button type="button" class="ck6-facet-item'+(active?' is-selected':'')+'" data-ck6-fcol="'+t.key+'" data-ck6-fval="'+s(name)+'" aria-pressed="'+active+'"><span class="ck6-facet-name" title="'+s(name)+'">'+s(name)+'</span><b class="ck6-facet-cnt">'+h(cnt)+'</b></button>';}).join("")||'<div class="ck6-facet-empty">لا توجد نتائج</div>';return'<div class="ck6-facet-col'+(sel.size?' has-sel':'')+'" data-ck6-col="'+t.key+'"><div class="ck6-facet-head"><strong>'+colTitle+'</strong><span class="ck6-facet-meta">'+(sel.size?'<button type="button" class="ck6-facet-clr" data-ck6-fclear="'+t.key+'">مسح ('+h(sel.size)+')</button>':h(entries.length)+' اختيار')+'</span></div><input type="search" class="ck6-facet-search" data-ck6-fsearch="'+t.key+'" value="'+s(fq)+'" placeholder="بحث في '+colTitle+'..." autocomplete="off"><div class="ck6-facet-list">'+itemsHtml+'</div></div>';}function ie(t,i){return t.known?"hearing"!==i||t.target?t.done?'<span class="ckx-pill done">تم</span>':'<span class="ckx-pill pending">مطلوب</span>':'<span class="ckx-pill neutral">غير مستهدف</span>':'<span class="ckx-pill neutral">جارِ الربط</span>'}window.loadCheckupSourceSheets=H;const ae=[["مبادرة SAP بدون تاريخ","المبادرة: تنفيذ بلا تاريخ"],["General-Per بدون تاريخ","الدوري: تنفيذ بلا تاريخ"],["تاريخ مبادرة مستقبلي","المبادرة: تاريخ تنفيذ مستقبلي"],["تاريخ دوري مستقبلي","الدوري: تاريخ تنفيذ مستقبلي"]];function oe(t){return"<tr><td>"+s(t.sap||"—")+'</td><td class="ckx-name">'+s(t.name||"—")+"</td><td>"+s(t.nid||"—")+"</td><td>"+s(t.job||"—")+"</td><td>"+s(t.group||"—")+"</td><td>"+s(t.building||"—")+"</td><td>"+s(t.department||"—")+"</td><td>"+s(t.activity||"—")+"</td><td>"+s(t.org||"—")+"</td><td>"+s(t.workplace||"—")+"</td><td>"+s(t.empStatus||"—")+"</td><td>"+(t.present?'<span class="ckx-pill present">حاضر</span>':'<span class="ckx-pill neutral">غير حاضر</span>')+"</td><td>"+ie(t.initiative,"initiative")+"</td><td>"+p(t.initiative.date)+"</td><td>"+ie(t.periodic,"periodic")+"</td><td>"+p(t.periodic.date)+"</td><td>"+ie(t.hearing,"hearing")+"</td><td>"+function(t){const i=U(t);return i.length?i.length>=2?'<span class="ckx-pill urgent">'+s(i.join(" + "))+"</span>":"مبادرة"===i[0]?'<span class="ckx-pill initiative">مبادرة</span>':"دوري"===i[0]?'<span class="ckx-pill periodic">كشف دوري</span>':'<span class="ckx-pill hearing">سمعيات</span>':'<span class="ckx-pill done">مكتمل</span>'}(t)+(t.issues.length?'<small class="ckx-issue-text">'+s(t.issues.join(" • "))+"</small>":"")+"</td></tr>"}function re(){const tbody=document.getElementById("ckxRows"),key=checkupStateKey();if(checkupTableCache?.body===tbody&&checkupTableCache.key===key)return;checkupTableCache={body:tbody,key};const t=W(),i=Math.max(1,Math.ceil(t.length/y.pageSize));y.page>i&&(y.page=i);const g=(y.page-1)*y.pageSize,v=t.slice(g,g+y.pageSize),k=document.getElementById("ckxRows"),b=document.getElementById("ckxTableMeta"),f=document.getElementById("ckxPager");if(!k)return;k.innerHTML=v.length?v.map(oe).join(""):'<tr><td colspan="18" class="ckx-empty">'+(D()?"لا توجد بيانات مطابقة للفلاتر الحالية.":"المصادر ما زالت تُحمّل؛ لن يتم اعتبار أي عامل «مطلوب» قبل اكتمال مصدره.")+"</td></tr>",b&&(b.textContent=h(t.length)+" سجل مطابق • عرض "+(v.length?h(g+1)+"–"+h(g+v.length):"0")),f&&(f.innerHTML='<button type="button" data-page="prev" '+(y.page<=1?"disabled":"")+">السابق</button><span>صفحة "+h(y.page)+" من "+h(i)+'</span><button type="button" data-page="next" '+(y.page>=i?"disabled":"")+">التالي</button>");const x=document.getElementById("ckxModeTitle");x&&(x.textContent=y.bookingType?({all:"إجمالي حجوزات اليوم",periodic:"الكشف الدوري · General-Per",repeat:"التردد · Consul - Gen",other:"أنواع أخرى",initiative:"حجوزات المبادرة"}[y.bookingType]||"حجوزات اليوم")+" — "+(y.bookingDateTo&&y.bookingDateTo!==y.bookingDate?p(y.bookingDate)+" → "+p(y.bookingDateTo):p(y.bookingDate)):"issues"===y.mode&&y.issueFilter?y.issueFilter:m[y.mode]||"البيانات")}function se(){if(!y.opened)return;const ticket=checkupRenderTicket;f||(f=requestAnimationFrame(()=>{if(!y.opened||ticket!==checkupRenderTicket){f=0;return}if(P())z();if(t.querySelector(".ckx-table-card")&&checkupLastPaint===checkupStateKey()){f=0;return}f=0,function(){const i=t.contains(document.activeElement)?document.activeElement:null,g=i?.id,v=i&&"selectionStart"in i?[i.selectionStart,i.selectionEnd]:null,f=t.querySelector(".ckx-table-wrap"),x=f?[f.scrollLeft,f.scrollTop]:null;"ckxSearch"===g&&(y.search=i.value);const S=Y();const ck6Header=(()=>{const reg=window.__dashboardRegion||'all',regLbl=reg==='all'?'كل المواقع':String(reg).replace(/_/g,' '),srcData=y.sources||_(),cached=srcData.cached||!!srcData.error,issCnt=y.model.filter(x=>x.issues.length).length;const dots=[['periodic','الدوري'],['initiative','المبادرة'],['hearing','السمعيات']].map(([k,lbl])=>{const st=srcData[k]||{},cls=cached?'is-cached':st.ready?'':'is-waiting',tm=String(st.changedAt||'—');return '<span class="ck6-src-dot '+cls+'" title="آخر تحديث '+lbl+': '+s(tm)+'"><i></i>'+lbl+'</span>'}).join('');const issBtn=issCnt?'<button type="button" class="ck6-issues-pill" data-ckx-mode="issues" aria-pressed="'+(!y.bookingType&&y.mode==='issues')+'" title="عرض حالات تحتاج مراجعة التواريخ">ملاحظات تواريخ ('+h(issCnt)+')</button>':'';const presActive=!y.bookingType&&y.mode==='present';const presBtn='<button type="button" class="ck6-present-pill'+(presActive?' active':'')+'" data-ckx-mode="present" aria-pressed="'+presActive+'" title="عرض جميع الحاضرين اليوم"><span>حضور اليوم</span><strong><bdi>'+Z(S.present)+'</bdi></strong></button>';return '<header class="ck6-header"><div class="ck6-title-group"><h2>🩺 الدوري والمبادرة والسمعيات</h2><span class="ck6-scope-pill">'+s(regLbl)+'</span><span class="ck6-date-pill">'+s(S.today)+'</span>'+presBtn+'</div><div class="ck6-header-end">'+dots+issBtn+'</div></header>'})();if(paintCheckup(ck6Header+function(){const t=y.sources,g="";return t.loading?g+'<div class="ckx-schema wait"><b>جاري تحميل بيانات الدوري والمبادرة والسمعيات…</b></div>':t.error?g+'<div class="ckx-schema warn"><b>ملاحظة مصدر:</b> <span>'+s(t.error)+"</span></div>":g}()+checkupServiceBoard(S)+'<section class="ckx-table-card" id="ckxPeopleTable"><div class="ckx-toolbar ckx-toolbar-v53"><div class="ckx-filter-heading"><div><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16l-6 7v6l-4 2v-8z"/></svg><b>فلترة تنظيمية</b><span>اختيار متعدد</span></div><button type="button" data-ckx-mode="all" aria-pressed="'+(y.mode==="all"&&!y.bookingType)+'" class="ckx-show-all">كل العمالة</button></div><div class="ckx-search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="m20 20-4-4"/></svg><input id="ckxSearch" type="search" value="'+s(y.search)+'" placeholder="بحث بالاسم / SAP / الرقم القومي / الوظيفة..."></div><div class="ckx-org-filters psf-fields">'+k.map(ne).join("")+'</div><button type="button" class="ckx-clear" id="ckxClearFilters">مسح الفلاتر</button><button type="button" class="ckx-export" id="ckxExport">Excel</button></div><div class="ckx-results-heading"><div><span>القائمة الحالية</span><h3 id="ckxModeTitle"></h3></div><div id="ckxTableMeta" class="ckx-toolbar-meta" role="status"></div></div><div class="ckx-table-wrap"><table data-checkup-virtual="1"><thead><tr><th>رقم الساب</th><th>الاسم</th><th>الرقم القومي</th><th>الوظيفة</th><th>المجموعة</th><th>المبنى</th><th>الإدارة</th><th>النشاط</th><th>الدرجة الوظيفية</th><th>Work place</th><th>موقف التشغيل</th><th>حضور اليوم</th><th>المبادرة</th><th>تاريخ المبادرة</th><th>الكشف الدوري</th><th>تاريخ الدوري</th><th>السمعيات</th><th>الإجراء</th></tr></thead><tbody id="ckxRows"></tbody></table></div><div class="ckx-pager" id="ckxPager"></div></section>'),function(){const bookings=t.querySelector(".ckx-bookings");if(bookings)bookings.ontoggle=()=>{checkupBookingsOpen=bookings.open};
 t.querySelectorAll("[data-ckx-issue]").forEach(t=>(t["on"+("click")]=()=>{y.bookingType="",y.mode="issues",y.issueFilter=t.dataset.ckxIssue,y.page=1,y.userMode=!0,re(),document.querySelector(".ckx-table-card")?.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"instant":"smooth",block:"start"})})),t.querySelectorAll("[data-ckx-mode]").forEach(t=>(t["on"+("click")]=()=>{y.bookingType="",y.issueFilter="",y.mode=t.dataset.ckxMode,y.userMode=!0,y.page=1,ce(),re(),document.querySelectorAll("#checkupPanel [data-ckx-mode]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.ckxMode===y.mode))),document.querySelectorAll("#checkupPanel .ckx-service-panel").forEach(card=>card.classList.toggle("active",card.dataset.modes.split(" ").includes(y.mode))),document.querySelectorAll("#checkupPanel [data-ckx-booking]").forEach(button=>button.setAttribute("aria-pressed","false")),document.getElementById("ckxBookingClear")?.setAttribute("disabled",""),setTimeout(()=>{const t=document.querySelector("#checkupPanel .ckx-table-card");t&&t.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"instant":"smooth",block:"start"})},90)}));const i=document.getElementById("ckxBookingDate"),n=()=>{if(i.validity.valid&&/^\d{4}-\d{2}-\d{2}$/.test(i.value)&&y.bookingDate!==i.value){y.bookingDate=i.value,y.page=1;const g=t.querySelector(".ckx-booking-kpis");if(g){const t=document.createElement("div");t.innerHTML=V();const i=t.querySelector(".ckx-booking-kpis");i&&(g.innerHTML=i.innerHTML,g.querySelectorAll("[data-ckx-booking]").forEach(t=>(t["on"+("click")]=()=>{y.bookingType=t.dataset.ckxBooking||"all",y.mode="all",y.userMode=!0,y.page=1,se()})))}re()}};if(i)for(const t of["input","change"])(i["on"+(t)]=n);t.querySelectorAll("[data-ckx-booking]").forEach(t=>(t["on"+("click")]=()=>{y.bookingType=t.dataset.ckxBooking||"all",y.mode="all",y.userMode=!0,y.page=1,se(),setTimeout(()=>document.querySelector("#checkupPanel .ckx-table-card")?.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"instant":"smooth",block:"start"}),80)})),t.querySelectorAll("[data-ckx-booking-date]").forEach(t=>(t["on"+("click")]=()=>{y.bookingDate=t.dataset.ckxBookingDate||y.bookingDate,y.page=1,se()})),((document.getElementById("ckxBookingClear")&&(document.getElementById("ckxBookingClear")["on"+("click")]=()=>{y.bookingType="",y.page=1,se()})));const g=document.getElementById("ckxSearch");g&&(g["on"+("input")]=()=>{clearTimeout(b),b=setTimeout(()=>{y.search=g.value,y.page=1,re()},120)});const v=document.getElementById("ckxMode");v&&(v["on"+("change")]=()=>{y.bookingType="",y.mode=v.value,y.userMode=!0,y.page=1,re()}),t.querySelectorAll("[data-ckx-filter]").forEach(t=>(t["on"+("click")]=i=>{i.stopPropagation(),function(t,i){ce();const g=k.find(i=>i.key===t),v=document.createElement("div");v.className="ckx-pop psf-popover",v.setAttribute("role","dialog"),v.setAttribute("aria-label",g.label+" — اختيار متعدد"),i.setAttribute("aria-expanded","true"),v.innerHTML='<div class="ckx-pop-head"><b>'+g.label+' — اختيار متعدد</b><button type="button">×</button></div><input class="ckx-pop-search" type="search" placeholder="بحث داخل '+g.label+'..."><div class="ckx-pop-tools"><button type="button" data-act="all">تحديد الظاهر</button><button type="button" data-act="clear">مسح '+g.label+'</button></div><div class="ckx-pop-list"></div>',document.body.appendChild(v),y.menu={key:t,btn:i,pop:v,search:v.querySelector(".ckx-pop-search"),list:v.querySelector(".ckx-pop-list")},v.querySelector(".ckx-pop-head button").onclick=ce,y.menu.search.oninput=()=>{clearTimeout(y.menuSearchTimer);y.menuSearchTimer=setTimeout(de,80)},v.querySelector('[data-act="clear"]').onclick=()=>{y.org[t].clear(),y.page=1,re(),de(),le()},v.querySelector('[data-act="all"]').onclick=()=>{y.menu.list.querySelectorAll("input").forEach(i=>{y.org[t].add(a(i.value)),i.checked=!0}),y.page=1,re(),le()},de(),ue(),setTimeout(()=>y.menu&&y.menu.search.focus({preventScroll:!0}),0)}(t.dataset.ckxFilter,t)}));const m=document.getElementById("ckxClearFilters");m&&(m["on"+("click")]=()=>{k.forEach(t=>y.org[t.key].clear()),y.search="",Object.keys(ck6FacetSearch).forEach(k=>delete ck6FacetSearch[k]),y.bookingType="",y.page=1,ce(),se()}),((document.getElementById("ckxExport")&&(document.getElementById("ckxExport")["on"+("click")]=pe))),((document.getElementById("ckxRefresh")&&(document.getElementById("ckxRefresh")["on"+("click")]=()=>ve(!0)))),((document.getElementById("ckxPrint")&&(document.getElementById("ckxPrint")["on"+("click")]=he))),((document.getElementById("ckxPager")&&(document.getElementById("ckxPager")["on"+("click")]=t=>{const i=t.target.closest("[data-page]");i&&!i.disabled&&(y.page+="next"===i.dataset.page?1:-1,re(),document.querySelector(".ckx-table-card")?.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"instant":"smooth",block:"start"}))})))}(),re(),x){const i=t.querySelector(".ckx-table-wrap");i&&(i.scrollLeft=x[0],i.scrollTop=x[1])}const A=g&&document.getElementById(g);if(A&&(A.focus({preventScroll:!0}),v&&A.setSelectionRange))try{A.setSelectionRange(...v)}catch(t){}}()}))}function ce(){if(y.menu){try{y.menu.btn.setAttribute("aria-expanded","false");y.menu.pop.remove()}catch(t){}y.menu=null}}function de(){if(!y.menu)return;const t=function(t){const i=new Map,g=c(y.search);return y.model.forEach(v=>{if(!j(v,t)||!(y.bookingType?X(v):K(v)))return;if(g&&(v.search||(v.search=c(v.searchRaw)),!v.search.includes(g)))return;const k=a(v[t]);k&&i.set(k,(i.get(k)||0)+1)}),y.org[t].forEach(t=>{i.has(t)||i.set(t,0)}),i}(y.menu.key),i=c(y.menu.search.value),g=y.org[y.menu.key],v=[...t.keys()].sort((i,g)=>(t.get(g)||0)-(t.get(i)||0)||i.localeCompare(g,"ar",{numeric:!0}));let k="";v.forEach(v=>{(y.menu.key==="manager"&&window.__opmManagerSearch?.matches?!window.__opmManagerSearch.matches(v,y.menu.search.value):i&&!c(v).includes(i))||(k+='<label class="ckx-option"><input type="checkbox" value="'+s(v)+'" '+(g.has(v)?"checked":"")+"><span>"+s(v)+"</span><em>"+h(t.get(v))+"</em></label>")}),y.menu.list.innerHTML=k||'<div class="ckx-pop-empty">لا توجد اختيارات مطابقة</div>',y.menu.list.querySelectorAll("input").forEach(t=>t.addEventListener("change",()=>{t.checked?g.add(a(t.value)):g.delete(a(t.value)),y.page=1,re(),de(),le()}))}function le(){t.querySelectorAll("[data-ckx-filter]").forEach(t=>{const i=t.dataset.ckxFilter,g=k.find(t=>t.key===i),v=y.org[i],m=t.querySelector("b"),b=t.querySelector("em");m&&(m.textContent=v.size?1===v.size?[...v][0]:h(v.size)+" محدد":g.all),b&&(b.textContent=v.size?h(v.size):""),t.classList.toggle("active",!!v.size)})}function ue(){if(!y.menu)return;const t=y.menu.btn.getBoundingClientRect(),i=y.menu.pop,g=Math.min(360,window.innerWidth-16);i.style.width=g+"px",i.style.left=Math.max(8,Math.min(window.innerWidth-g-8,t.right-g))+"px";const v=window.innerHeight-t.bottom-8;i.style.top=(v>300?t.bottom+6:Math.max(8,t.top-390))+"px"}async function pe(){const t=document.getElementById("ckxExport");t&&(t.disabled=!0,t.textContent="جاري التجهيز…");try{if("function"==typeof window.__ensureExportLibraries&&await window.__ensureExportLibraries(),"undefined"==typeof XLSX)throw new Error("أداة Excel غير متاحة");const t=Y(),i=W(),g=XLSX.utils.book_new();[["ملخص تنفيذي",[["متابعة الكشف الدوري والمبادرة والسمعيات"],["تاريخ التقرير",t.today],["إجمالي العمالة",t.total],["حضور اليوم",t.present],["المستهدفون اليوم",Z(t.target)],["أولوية متعددة",Z(t.multi)],["محتاج مبادرة",Z(t.needI)],["محتاج كشف دوري",Z(t.needP)],["محتاج سمعيات",Z(t.needH)],["إجمالي المتبقي للمبادرة",Z(t.pendingI)],["إجمالي المتبقي للكشف الدوري",Z(t.pendingP)],["إجمالي المتبقي للسمعيات",Z(t.pendingH)],["إجمالي مستهدف السمعيات",Z(t.hearingTargets)],["منفذ السمعيات",Z(t.doneH)],[],["مصدر الدوري","كشف الدوري / General-Per"],["مصدر المبادرة","كشف مبادرة الصحة / Done"],["مصدر السمعيات","كشف السمعيات / Done و Not Done"]]],["النتائج الحالية",[["رقم الساب","الاسم","الرقم القومي","الوظيفة","المجموعة","المبنى","الإدارة","النشاط","الدرجة الوظيفية","Work place","موقف التشغيل","حضور اليوم","المبادرة","تاريخ المبادرة","الكشف الدوري","تاريخ الكشف الدوري","مستهدف سمعيات","موقف السمعيات","الإجراء","سبب المراجعة"]].concat(i.map(t=>[t.sap,t.name,t.nid,t.job,t.group,t.building,t.department,t.activity,t.org,t.workplace,t.empStatus,t.present?"حاضر":"",t.initiative.known?t.initiative.done?"تم":"مطلوب":"جارِ الربط",t.initiative.date||"",t.periodic.known?t.periodic.done?"تم":"مطلوب":"جارِ الربط",t.periodic.date||"",t.hearing.known?t.hearing.target?"نعم":"لا":"جارِ الربط",t.hearing.known?t.hearing.target?t.hearing.done?"تم":"مطلوب":"غير مستهدف":"جارِ الربط",t.action,t.issues.join(" • ")]))],["تنفيذ 30 يوم",[["التاريخ","مبادرة","كشف دوري"]].concat(G(30).map(t=>[t.date,t.initiative,t.periodic]))]].forEach(([t,i])=>{const v=XLSX.utils.aoa_to_sheet(i);try{window.__prepareExcelSheet?.(v,i)}catch(t){}XLSX.utils.book_append_sheet(g,v,t)});const v="متابعة_الدوري_والمبادرة_والسمعيات_"+t.today+".xlsx";"function"==typeof window.__downloadReadyExcel?await window.__downloadReadyExcel(g,v):XLSX.writeFile(g,v)}catch(t){window.uiToast?window.uiToast(t.message||"تعذر التصدير"):(window.uiToast||console.warn)(t.message||"تعذر التصدير")}finally{t&&(t.disabled=!1,t.textContent="Excel")}}function he(){document.body.classList.add("ckx-print-exec");const e=()=>document.body.classList.remove("ckx-print-exec");window.addEventListener("afterprint",e,{once:!0}),setTimeout(()=>window.print(),40),setTimeout(e,3e3)}function ge(delay = 60) {
 clearTimeout(x);
 x = setTimeout(() => {
  x = 0;
  if (y.opened) paintCheckupPage();
 }, delay);
}

function paintCheckupPage() {
 if (!y.opened) return;
 if (P()) {
  se();
  return;
 }
 const reference = window.__LOOKUP_STATE__;
 const error = reference?.error && !reference.loading ? reference.error : "";
 const text = error ? '<div class="ckx-schema warn" role="status"><b>تعذر تحميل البيانات المرجعية</b><span>' + s(error) +
  '</span><button type="button" id="ckxRetryMaster">إعادة المحاولة</button></div>' :
  '<div class="ckx-loading-card" role="status"><i></i><b>جارٍ تحميل البيانات المرجعية…</b></div>';
 paintCheckup(checkupHeading() + Q() + text);
 const retry = t.querySelector("#ckxRetryMaster");
 if (retry) retry.onclick = () => ve(true);
}

function ve(fresh = false) {
 if (!mayReadCheckups() || navigator.onLine === false) return;
 const refresh = window.__opmLiveSync?.refreshSource;
 if (!P() || fresh) {
  const reference = refresh ? refresh("reference", null, true) : window.loadLookupSheet?.(fresh);
  Promise.resolve(reference).finally(() => ge(0)).catch(() => {});
 }
 if (!y.sources.loaded || y.sources.cached || y.sources.error || fresh) {
  if (refresh && (fresh || Date.now() >= y.sourceRetryAfter)) refresh("checkup", null, true);
  else H(fresh);
 }
}
function we(t){const i=document.getElementById("ckuBtn");document.querySelectorAll("#initiativeSwitcher .initiative-choice").forEach(g=>{if(g===i||"ckuBtn"===g.id)return g.classList.toggle("active",t),void g.setAttribute("aria-pressed",t?"true":"false");if(t)g.classList.remove("active"),g.setAttribute("aria-pressed","false");else if(g.hasAttribute("data-initiative")){const t=document.body.getAttribute("data-active-initiative")||document.documentElement.getAttribute("data-dashboard-initiative")||"oncology",i=g.getAttribute("data-initiative")===t;g.classList.toggle("active",i),g.setAttribute("aria-pressed",i?"true":"false")}})}function openCheckupPage() {
 if (!mayReadCheckups()) return;
 if (!y.opened) {
  y.opened = true;
  document.body.dataset.checkupsOpen = "1";
  t.hidden = false;
  t.setAttribute("aria-hidden", "false");
  we(true);
 }
 paintCheckupPage();
 ve();
}

function closeCheckupPage() {
 if (!y.opened) return;
 checkupRenderTicket++;
 if (f) cancelAnimationFrame(f);
 f = 0;
 clearTimeout(x);
 y.opened = false;
 delete document.body.dataset.checkupsOpen;
 t.hidden = true;
 t.setAttribute("aria-hidden", "true");
 we(false);
 ce();
}

document.getElementById("ckuBtn")?.addEventListener("click", openCheckupPage);
window.openCheckupOperations = openCheckupPage;
window.closeCheckupOperations = closeCheckupPage;
document.addEventListener("keydown",event=>{if(event.key==="Escape"&&y.menu){const button=y.menu.btn;ce();button.focus({preventScroll:true})}}),document.addEventListener("change",ev=>{const el=ev.target;if(!el)return;if(el.id==="ckxBookingDate"&&/^\d{4}-\d{2}-\d{2}$/.test(el.value)){y.bookingDate=el.value;if(!y.bookingDateTo||y.bookingDateTo<y.bookingDate)y.bookingDateTo=y.bookingDate;y.page=1;se();return;}if(el.id==="ckxBookingDateTo"&&/^\d{4}-\d{2}-\d{2}$/.test(el.value)){y.bookingDateTo=el.value;if(y.bookingDate&&y.bookingDateTo<y.bookingDate)y.bookingDate=y.bookingDateTo;y.page=1;se();return;}});t.addEventListener("click",t=>{const _bp=t.target.closest?.("[data-ck6-bpreset]");if(_bp){const _now=l(),_dt=new Date(_now+"T00:00:00");const _p=_bp.dataset.ck6Bpreset;if(_p==="today"){y.bookingDate=_now;y.bookingDateTo=_now;}else if(_p==="week"){_dt.setDate(_dt.getDate()-6);y.bookingDate=_dt.toISOString().slice(0,10);y.bookingDateTo=_now;}else if(_p==="month"){y.bookingDate=_now.slice(0,8)+"01";y.bookingDateTo=_now;}y.page=1;se();return;}!y.menu||t.target.closest(".ckx-pop")||t.target.closest("[data-ckx-filter]")||ce()}),window.addEventListener("resize",ue,{passive:!0}),window.addEventListener("scroll",ue,{passive:!0,capture:!0}),["dashboardRegionChanged","referenceWorkforceUpdated","lookupUpdated","lookupStatusChanged","attendanceUpdated","checkupSourcesUpdated","checkupSourcesStatus"].forEach(t=>document.addEventListener(t,()=>{y.opened&&ge(70)})),document.addEventListener("elAuthStateChanged",event=>{if(event.detail?.locked){clearTimeout(checkupRecoveryTimer);closeCheckupPage();y.model=[];y.metricsCache=null;checkupModelDeps=null;checkupLastPaint="";checkupTableCache=null;y.userMode=false;y.search="";for(const values of Object.values(y.org))values.clear();t.replaceChildren();}});new MutationObserver(()=>{if(y.opened)ge(0)}).observe(document.body,{attributes:true,attributeFilter:["data-active-region"]});window.addEventListener('online',()=>{if(y.opened)ve();checkupRecoveryAttempts=0;y.sourceRetryAfter=0;if(y.sources.error||y.sources.cached||y.sources.pendingCheck)H(false)});document.addEventListener('visibilitychange',()=>{
 if(document.visibilityState!=="visible")return;
 if(y.opened)ve();
 if(y.sources.error||y.sources.cached){y.sourceRetryAfter=0;H(false)}
});window.__checkupPage={render:se,visibleRows:W,sourceClock:J,isoOf:u,buildModel:z,metrics:Y,loadCheckupSources:H,state:()=>y}}();