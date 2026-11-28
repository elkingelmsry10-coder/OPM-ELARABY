!function(){"use strict";const e=g=>document.getElementById(g),t=g=>String(g??"").trim(),n=g=>t(g).replace(/[&<>"']/g,g=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[g])),s=g=>{const v=t(g);return!(!v||/^(?:null|undefined|none|n\/?a|لا\s*يوجد|لم\s*تظهر\s*النتيجة|لم\s*يبدأ|تم\s*سحب\s*PSA|المريض\s*(?:استلم|سلم)\s*الكب)$/i.test(v)||/^(?:—|-|not\s*(?:done|needed|available)|pending|لا يوجد(?: تحليل)?(?: مطلوب)?|لم\s*(?:يتم|ينفذ|تنفذ|تظهر)|لسه\s*منفذش|مطلوب|قيد\s*التنفيذ|جار(?:ي|ى)?)$/i.test(v))},g=/(?:^|[^a-z])FIT(?:$|[^a-z])/i,v=/(?:^|[^a-z])PSA(?:$|[^a-z])/i,i=(R,L)=>{const D=t(L.required);return("FIT"===R?g:"PSA"===R?v:new RegExp("(?:^|[^a-z])"+R+"(?:$|[^a-z])","i")).test(D)},r=(g,v)=>{const R="FIT"===g?v.fitResult:v.psaResult;return s(R)&&(!window.isBadLabResult||!window.isBadLabResult(R))};function l(g){const v=t((g.labStatus||"")+" "+(g.fitStatus||"")).replace(/[\u064B-\u065F\u0670\u0640\u200E\u200F\u061C\u200B\uFEFF]/g,"").replace(/[أإآ]/g,"ا");return/(?:^|[\s،,؛;])(?:المريض\s*)?سلم\s*(?:الك(?:ا|و)?ب|(?:ال)?عين[ةه])(?=$|[\s،,؛;.])/i.test(v)?"returned":/(?:المريض\s*)?استلم\s*الك(?:ا)?ب/i.test(v)?"received":""}function d(g,v){return"FIT"===g?"returned"===l(v)?"قيد التنفيذ • سلّم الكاب/العينة":"قيد التنفيذ • استلم الكاب":"قيد التنفيذ"}const u=(g,v)=>{if(r(g,v)||/^(?:done|تم التنفيذ|تم التنفيذ وظهرت نتيجة|منفذ)$/i.test(t("FIT"===g?v.fitStatus:v.psaStatus)))return!1;const R=t(v.labStatus)+" "+t(v.fitStatus)+" "+t(v.psaStatus);return"FIT"===g?!!l(v):/تم\s*سحب\s*PSA|سحب\s*PSA/i.test(R)},c=(g,v)=>t("FIT"===g?v.scope:v.prostate);function p(g,v){const R=window.__labLedger?.startDate(v,g);if(R)return R;const L="FIT"===g?["fitStartDate","fitSampleDate","تاريخ بدء FIT","تاريخ سحب FIT"]:["psaStartDate","psaSampleDate","تاريخ بدء PSA","تاريخ سحب PSA"];for(const g of L.concat(["labStartDate","sampleDate","تاريخ بدء التحليل","تاريخ السحب"]))if(null!=v[g]&&""!==t(v[g]))return v[g];return""}const analysisYearFormatter=new Intl.DateTimeFormat("en",{timeZone:"Africa/Cairo",year:"numeric"});function w(g,v){const R=p(g,v);if(R instanceof Date)return Number.isFinite(R.getTime())?Number(analysisYearFormatter.format(R)):0;let L=t(R).replace(/[٠-٩]/g,g=>String("٠١٢٣٤٥٦٧٨٩".indexOf(g))).replace(/[۰-۹]/g,g=>String("۰۱۲۳۴۵۶۷۸۹".indexOf(g)));if(/^\d+(?:\.\d+)?$/.test(L)&&Number(L)>2e4&&Number(L)<1e5)return new Date(Date.UTC(1899,11,30)+864e5*Math.floor(Number(L))).getUTCFullYear();let D,C,I,P=L.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})(?:$|[T\s])/);if(P)D=+P[1],C=+P[2],I=+P[3];else{if(P=L.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})(?:$|[T\s])/),!P)return 0;if(D=+P[3],I=+P[1],C=+P[2],C>12&&I<=12){const g=I;I=C,C=g}}const k=new Date(Date.UTC(D,C-1,I));return D>=1900&&D<=2100&&k.getUTCFullYear()===D&&k.getUTCMonth()===C-1&&k.getUTCDate()===I?D:0}function matchesAnalysisYear(year, filter){
 return filter==="all" || (filter==="unknown" ? !year : filter==="older" ? year>0&&year<2026 : year===Number(filter));
}const R={FIT:{key:"execAll",q:"",site:"",page:1,progressYear:"2026"},PSA:{key:"execAll",q:"",site:"",page:1,progressYear:"2026"}};function f(row){const v=window.__opmLabOutcome.numeric(row.fitResult);return !!v&&['=','>=','>'].includes(v.operator)&&v.value>=117;}function h(row){return r('PSA',row)&&s(row.prostate);}function m(g,v){return r(g,v)||/^(?:done|تم التنفيذ|تم التنفيذ وظهرت نتيجة|منفذ)$/i.test(t("FIT"===g?v.fitStatus:v.psaStatus))}function y(type,row){return m(type,row)&&window.__opmLabOutcome.classify(type,row).status==='suspect';}function S(type,row){return r(type,row)&&window.__opmLabOutcome.classify(type,row).status==='normal';}const L={};function analysisPolicy(type,row,knownDecision){
 const api=window.__opmTargetV44,group=knownDecision?null:api?.groupFor?.(row),rows=group?.rows||[row];
 const decision=knownDecision||api?.decision?.(row,type,rows)||{};
 const grade=t(row.org||row.org_depth)||'غير محدد';
 const grades=window.__V50_TEST__?.state?.grades;
 if(grades?.has(grade))return {code:'grade',label:'درجة وظيفية مستبعدة'};
 if(decision.code==='ministry_fit')return {code:'ministry',label:'فرق الوزارة · FIT'};
 if(decision.state==='refused')return {code:'refused',label:'رفض التحليل'};
 return null;
}
const analysisLedgerCache = new Map();
const analysisLedgerJobs = new Map();
let analysisGroupedPeople = null;
let analysisGroupingWork = null;
let analysisWarmTimer = 0;

function analysisGroupRevision(){
 return [window.__dataRevision||0, window.__opmScopedRevision||0, window.__opmReferenceRevision||0,
  window.__dashboardRegion||"all", window.__banhaQalyoubSubFilter||"all", window.__otherRegionSiteFilter||"all",
  window.__regionBasis||"workplace", DATA.length].join("|");
}

function analysisInputs(){
 const attendance=window.__opmGoogleAttendanceSource?.()||{};
 const identity=analysisGroupRevision();
 const key=[identity,window.__LAB_HANDOVER_REVISION__||0,window.__opmLabCommitted?.key?.()||"",
  attendance.loaded?1:0,attendance.changedAt||"",JSON.stringify([...(window.__V50_TEST__?.state?.grades||[])].sort())].join("|");
 return {source:DATA,key,identity,events:attendance.events,first:DATA[0],last:DATA[DATA.length-1]};
}

function sameAnalysisInputs(a,b,groupOnly=false){
 return !!a && a.source===b.source && a.first===b.first && a.last===b.last &&
  (groupOnly ? a.identity===b.identity : a.key===b.key && a.events===b.events);
}

function* groupAnalysisPeople(source){
 const people=new Map();
 let anonymous=0,index=0;
 for (const row of source) {
  const group=window.__opmTargetV44?.groupFor?.(row);
  const key=group?.key||(t(row.sap)?"sap:"+window.__opmNormalizeId(row.sap):t(row.nid)?"nid:"+window.__opmNormalizeId(row.nid):"row:"+anonymous++);
  if (!people.has(key)) people.set(key,[]);
  people.get(key).push(row);
  if (++index%64===0) yield;
 }
 return people;
}

function* buildAnalysisLedger(type, inputs){
 const buckets=Object.fromEntries(["all","original","excluded","excludedGrade","excludedMinistry","excludedRefused",
  "awaitingResult","done","completed","inprogress","execAll","execNormal","execSuspect","execUnclassified",
  "resultNormal","resultSuspect","resultUnclassified","fitCupReceived","fitSampleReturned","pending","result","follow","highfit","psaProstate"].map(key=>[key,[]]));
 if (!sameAnalysisInputs(analysisGroupedPeople,inputs,true)) {
  if (!sameAnalysisInputs(analysisGroupingWork?.inputs,inputs,true)) {
   analysisGroupingWork={inputs,iterator:groupAnalysisPeople(inputs.source)};
  }
  // Both executions advance the same identity index when opened together.
  while (!sameAnalysisInputs(analysisGroupedPeople,inputs,true)) {
   const next=analysisGroupingWork.iterator.next();
   if (next.done) {
    analysisGroupedPeople={...inputs,people:next.value};
    analysisGroupingWork=null;
   } else yield;
  }
 }
 const groups=analysisGroupedPeople.people;
 let index=0;
 const policyBuckets={grade:"excludedGrade",ministry:"excludedMinistry",refused:"excludedRefused"};
 for (const rows of groups.values()) {
  if (++index%64===0) yield;
  let representative,rank=0,date;
  for (const row of rows) {
   if (!i(type,row)) continue;
   const score=r(type,row)?4:m(type,row)?3:u(type,row)?2:1;
   if (score<rank) continue;
   if (score>rank || !representative) {
    representative=row;
    rank=score;
    date=undefined;
    continue;
   }
   const rowDate=String(p(type,row)||"");
   date ??= String(p(type,representative)||"");
   if (rowDate.localeCompare(date)>0) {
    representative=row;
    date=rowDate;
   }
  }
  if (!representative) continue;
  const person={...representative};
  const decision=window.__opmTargetV44?.decision?.(person,type)||{};
  const policy=analysisPolicy(type,person,decision);
  buckets.original.push(person);
  if (policy) {
   person.__analysisExclusion=policy.label;
   buckets.excluded.push(person);
   buckets[policyBuckets[policy.code]].push(person);
   continue;
  }
  buckets.all.push(person);
  const blocked=["identity_review","new_requirement"].includes(decision.code);
  const rawResult=rank===4, legacyDone=rank>=3;
  const result=!blocked&&rawResult;
  const sampleOnly=["legacy_fit_returned","legacy_psa_drawn"].includes(decision.code);
  const confirmed=decision.closed&&["done","completed"].includes(decision.state)&&!sampleOnly;
  const executed=result||!blocked&&legacyDone||confirmed;
  const started=!blocked&&!executed&&(rank===2||decision.closed&&sampleOnly);
  person.__analysisStage=result?"result":executed?"completed":started?"started":"pending";
  if (blocked) person.__analysisReview=decision.label+(decision.requiredYear?" · "+decision.requiredYear:"");
  if (started) person.__analysisStartYear=w(type,person);
  const outcome=executed&&legacyDone ? window.__opmLabOutcome.classify(type,person).status : "";
  const classification=rawResult&&outcome==="normal"?"Normal":outcome==="suspect"?"Suspect":"Unclassified";
  if (result) {
   buckets.done.push(person);
   buckets.result.push(person);
   buckets["result"+classification].push(person);
  } else {
   buckets.awaitingResult.push(person);
   if (executed) buckets.completed.push(person);
  }
  if (s(c(type,person))) buckets.follow.push(person);
  if (f(person)) buckets.highfit.push(person);
  if (h(person)) buckets.psaProstate.push(person);
  if (started) buckets.inprogress.push(person);
  if (executed||started) buckets.execAll.push(person);
  if (executed) buckets["exec"+classification].push(person);
  if (!executed&&!started) buckets.pending.push(person);
  if (type==="FIT"&&started) buckets[l(person)==="received"?"fitCupReceived":"fitSampleReturned"].push(person);
 }
 return {...inputs,buckets,years:new Map()};
}

function ledgerForYear(entry,year){
 if (year==="all") return entry.buckets;
 if (!entry.years.has(year)) {
  const buckets={...entry.buckets};
  for (const key of ["inprogress","execAll","fitCupReceived","fitSampleReturned"]) {
   buckets[key]=buckets[key].filter(row=>row.__analysisStage!=="started"||matchesAnalysisYear(row.__analysisStartYear,year));
  }
  entry.years.set(year,buckets);
 }
 return entry.years.get(year);
}

function analysisLedger(type){
 const inputs=analysisInputs(),cached=analysisLedgerCache.get(type);
 if (sameAnalysisInputs(cached,inputs)) return cached;
 const iterator=buildAnalysisLedger(type,inputs);
 let next;
 do { next=iterator.next(); } while (!next.done);
 analysisLedgerCache.set(type,next.value);
 return next.value;
}

function analysisYield(background){
 return new Promise(resolve=>{
  if (background&&window.requestIdleCallback) window.requestIdleCallback(resolve,{timeout:120});
  else if (window.scheduler?.yield) window.scheduler.yield().then(resolve,resolve);
  else setTimeout(resolve,0);
 });
}

function prepareAnalysisLedger(type){
 const inputs=analysisInputs(),cached=analysisLedgerCache.get(type),previous=analysisLedgerJobs.get(type);
 if (sameAnalysisInputs(cached,inputs)) return Promise.resolve(true);
 if (sameAnalysisInputs(previous?.inputs,inputs)) return previous.promise;
 const iterator=buildAnalysisLedger(type,inputs),job={inputs};
 analysisLedgerJobs.set(type,job);
 job.promise=(async()=>{
  let next;
  for (;;) {
   if (!$()||analysisLedgerJobs.get(type)!==job||!sameAnalysisInputs(inputs,analysisInputs())) return false;
   const existing=analysisLedgerCache.get(type);
   if (sameAnalysisInputs(existing,inputs)) return true;
   const current=document.documentElement.dataset.analysisWorkspace===type;
   const end=performance.now()+(current?10:5);
   do {
    next=iterator.next();
    if (next.done) {
     analysisLedgerCache.set(type,next.value);
     return true;
    }
   } while (performance.now()<end);
   await analysisYield(!current);
  }
 })().finally(()=>{if(analysisLedgerJobs.get(type)===job)analysisLedgerJobs.delete(type)});
 return job.promise;
}

function queueAnalysisWarmup(){
 clearTimeout(analysisWarmTimer);
 if (!$()||typeof DATA==="undefined"||!DATA.length) return;
 analysisWarmTimer=setTimeout(async()=>{
  if (!$()) return;
  const selected=document.documentElement.dataset.analysisWorkspace;
  for (const type of selected==="PSA"?["PSA","FIT"]:["FIT","PSA"]) {
   if (!$()) return;
   try { if (!await prepareAnalysisLedger(type)) return; }
   catch (error) { console.warn("Analysis precomputation",error?.name); return; }
  }
 },140);
}

window.__queueAnalysisWarmup=queueAnalysisWarmup;
function T(g,v,D,C,I){
 if(g==="PSA"&&["fitCupReceived","fitSampleReturned"].includes(v))v="all";
 const state=R[g],q=t(D).toLowerCase(),site=t(C),ledger=analysisLedger(g),year=state.progressYear||"2026";
 const buckets=ledgerForYear(ledger,year),org=window.__orgFilters,orgKey="analysis:"+g;
 const orgActive=!I&&Object.values(org.state(orgKey)).some(values=>values.size>0);
 if (!q&&!site&&!state.focusPerson&&!orgActive) return buckets[v]||buckets.all;
 const stamp=JSON.stringify([year,q,site,state.focusPerson?.sap,state.focusPerson?.nid,!!I,I?0:org.revision?.(orgKey)||0]);
 const cacheKey=g+(I?":raw":":org");
 let cached=L[cacheKey];
 if (cached?.ledger!==ledger||cached.stamp!==stamp) {
  let rows=buckets.original.filter(row=>(!site||t(row.workplace)===site)&&(!state.focusPerson||window.__opmIdentityMatch(row,state.focusPerson))&&(!q||[row.name,row.sap,row.nid,row.workplace,row.jobAr,row.job,row.lab,row.required,row.fitResult,row.psaResult,row.fitStatus,row.psaStatus,row.labStatus,c(g,row),geoValue(row,1),geoValue(row,0)].map(t).join(" ").toLowerCase().includes(q)));
  if (orgActive) rows=org.apply(orgKey,rows);
  cached=L[cacheKey]={ledger,stamp,allowed:new Set(rows),rows:{}};
 }
 const key=Object.hasOwn(buckets,v)?v:"all";
 return cached.rows[key]??=buckets[key].filter(row=>cached.allowed.has(row));
}

function analysisStatus(type,row){
 if(row.__analysisReview)return row.__analysisReview;
 if(row.__analysisStage==='result')return y(type,row)?'ظهرت النتيجة (اشتباه)':S(type,row)?'ظهرت النتيجة (سليم)':'ظهرت النتيجة (غير مصنفة)';
 if(row.__analysisStage==='completed')return 'تم التنفيذ';
 if(row.__analysisStage==='started')return d(type,row);
 if(row.__analysisStage==='pending')return 'لم يبدأ';
 return r(type,row)?'ظهرت النتيجة':m(type,row)?'تم التنفيذ':u(type,row)?d(type,row):'لم يبدأ';
}



function b(g,v){
 const selected=R[g].key,fmt=n=>Number(n||0).toLocaleString('en-US'),pct=(n,d)=>d?100*n/d:0;
 const rate=pct(v.execTotal,v.req),circ=2*Math.PI*58;
 const icon=key=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${({all:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="m12 12 9-9M17 3h4v4"/>',done:'<path d="M9 3h6M10 3v7L4 20h16l-6-10V3M7 15h10"/>',pending:'<path d="m8 4 12 8-12 8Z"/>',follow:'<rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 3h6v4H9zM9 13l2 2 4-4"/>',execAll:'<path d="m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5"/>'})[key]||'<path d="M9 3h6M10 3v7L4 20h16l-6-10V3M7 15h10"/>'}</svg>`;
 const button=(key,label,count,cls='',sub='')=>`<button type="button" class="v111-stat opm186-stat ${cls} ${selected===key?'active':''}" data-analysis-card="${g}" data-key="${key}" aria-pressed="${selected===key}"><span class="opm186-stat-name">${icon(key)}<span>${label}</span></span><b>${fmt(count)}</b>${sub?`<small>${sub}</small>`:''}</button>`;
 const outcomes=[['resultNormal','سليم',T(g,'resultNormal',R[g].q,R[g].site).length,'normal'],['resultSuspect','اشتباه',T(g,'resultSuspect',R[g].q,R[g].site).length,'suspect'],['resultUnclassified','تحتاج مراجعة',T(g,'resultUnclassified',R[g].q,R[g].site).length,'unknown']];
 const resultKeys=['done','resultNormal','resultSuspect','resultUnclassified'];
 const resultCard=`<article class="opm186-stat opm188-result-card ${resultKeys.includes(selected)?'active':''}" aria-label="ظهرت النتيجة وتفاصيلها"><button type="button" class="opm188-result-total" data-analysis-card="${g}" data-key="done" aria-pressed="${selected==='done'}"><span class="opm186-stat-name">${icon('done')}<span>ظهرت النتيجة</span></span><b>${fmt(v.done)}</b></button><details class="opm189-result-rule"><summary>قاعدة التقييم</summary><p>${n(window.__opmLabOutcome.ruleText(g))}</p></details><div class="opm188-result-breakdown" role="group" aria-label="تفاصيل النتائج المسجلة">${outcomes.filter(([key,label,count])=>key!=='resultUnclassified'||count>0).map(([key,label,count,color])=>`<button type="button" class="${color}" data-analysis-card="${g}" data-key="${key}" aria-pressed="${selected===key}" title="${label}: ${fmt(count)} · ${pct(count,v.done).toFixed(1)}% من النتائج"><span><i aria-hidden="true"></i>${label}</span><b>${fmt(count)}</b></button>`).join('')}</div></article>`;
 return `<div class="v91-exec v111-analysis opm186-analysis" aria-label="مؤشرات ${g}">
  <div class="opm-analysis-period-line"><button type="button" data-analysis-card="${g}" data-key="inprogress" aria-pressed="${selected==='inprogress'}"><span>قيد التنفيذ</span><bdi>${fmt(v.inProgress)}</bdi></button><small>سنة البدء تخص حالات قيد التنفيذ</small></div>
  <div class="opm186-kpis">${button('all','صافي المطلوب',v.req,'required','بعد استبعادات الشروط')}${resultCard}${button('pending','لم يبدأ',v.pending,'pending')}${button('follow','متابعة',v.follow,'follow','قد تتداخل مع حالات التنفيذ')}<button type="button" class="v111-gauge opm186-gauge ${selected==='execAll'?'active':''}" data-analysis-card="${g}" data-key="execAll" aria-pressed="${selected==='execAll'}"><span class="v111-gauge-copy">${icon('execAll')}<small>إجمالي التنفيذ</small><b>${fmt(v.execTotal)}</b><em>يشمل قيد التنفيذ</em></span><span class="v111-gauge-plot"><svg viewBox="0 0 148 148" aria-hidden="true"><circle class="v111-gauge-track" cx="74" cy="74" r="58"/><circle class="v111-gauge-value" cx="74" cy="74" r="58" stroke-dasharray="${circ}" stroke-dashoffset="${circ*(1-rate/100)}"/></svg><span><strong>${rate.toFixed(1)}<small>%</small></strong><em>من صافي المطلوب</em></span></span></button></div></div>`;
}
let D=null;function analysisSites(){const g=window.__dataRevision||0;return D&&D.rows===DATA&&D.rev===g&&D.length===DATA.length||(D={rows:DATA,rev:g,length:DATA.length,values:[...new Set(DATA.map(g=>t(g.workplace)).filter(Boolean))].sort((g,v)=>g.localeCompare(v,"ar"))}),D.values}function A(g){try{"function"==typeof updateTestsSummaryFast?updateTestsSummaryFast():"function"==typeof window.updateTestsSummaryFast&&window.updateTestsSummaryFast()}catch(g){}const v=e("FIT"===g?"fit":"psa");if(!v||"undefined"==typeof DATA)return;const L=R[g],D=e(`${g.toLowerCase()}ProgressYear`);clearTimeout(L.searchTimer);const C=e(`${g.toLowerCase()}DataSearch`),I=document.activeElement===C,P=I?C.selectionStart:null;I&&(L.q=C.value);const k=(L.paint||0)+1;L.paint=k,D&&(D.value=L.progressYear||"2026",D.onchange=()=>{L.progressYear=D.value,L.key="FIT"===g&&["fitCupReceived","fitSampleReturned"].includes(L.key)?L.key:"inprogress",L.page=1,A(g)});const f=v=>T(g,v,L.q,L.site).length,q={req:f("all"),done:f("done"),completed:f("completed"),inProgress:f("inprogress"),pending:f("pending"),follow:f("follow"),cupReceived:"FIT"===g?f("fitCupReceived"):0,sampleReturned:"FIT"===g?f("fitSampleReturned"):0,execNormal:f("execNormal"),execSuspect:f("execSuspect"),execUnclassified:f("execUnclassified"),execTotal:f("execAll")};v.innerHTML=`<div class="analysis-dashboard v91-analysis-dashboard">${b(g,q)}\n      <div class="analysis-data">\n        <div class="analysis-data-head"><div><div class="analysis-data-title">${g} — ${"awaitingResult"===L.key?"تفاصيل المتبقي — لم تظهر نتيجة":"البيانات"}</div><div class="analysis-data-count" id="${g.toLowerCase()}DataCount"></div></div></div>\n        <div class="analysis-tools"><input id="${g.toLowerCase()}DataSearch" placeholder="بحث بالاسم أو SAP أو الموقع"><select id="${g.toLowerCase()}SiteFilter"><option value="">كل المواقع</option></select><button type="button" id="${g.toLowerCase()}DataReset">إعادة ضبط</button></div>\n        <div class="analysis-table-wrap"><table class="analysis-table"><thead><tr><th>الاسم</th><th>رقم التليفون</th><th>نشاط</th><th>القسم</th><th>المدير</th><th>SAP</th><th>الرقم القومي</th><th>الموقع</th><th>قرية السكن</th><th>مركز السكن</th><th>موقف التشغيل</th><th>الوظيفة</th><th>الدرجة الوظيفية</th><th>المطلوب</th><th title="التاريخ من آخر خانة في نفس صف الخدمة بالبيانات الخام">تاريخ فتح الخدمة</th><th>حالة ${g}</th><th>النتيجة</th><th>المعمل</th><th>متابعة</th><th>سبب الاستبعاد</th></tr></thead><tbody id="${g.toLowerCase()}DataRows"></tbody></table></div>\n        <div class="analysis-pager" id="${g.toLowerCase()}Pager"></div>\n      </div></div>`;const E=analysisSites(),M=e(`${g.toLowerCase()}SiteFilter`),O=e(`${g.toLowerCase()}DataSearch`),N=e(`${g.toLowerCase()}DataReset`);M.innerHTML='<option value="">كل المواقع</option>'+E.map(g=>`<option value="${n(g)}">${n(g)}</option>`).join(""),M.value=L.site,O.value=L.q;const F=(v=!0)=>{const R=t(O.value),D=t(M.value);L.q=R,L.site=D;const title=e(g.toLowerCase()).querySelector(".analysis-data-title");if(title)title.textContent=g+("awaitingResult"===L.key?" — لم تظهر نتيجة":L.key==="inprogress"?" — قيد التنفيذ":" — البيانات");const C=e(g.toLowerCase()).querySelector(".v91-exec");if(v&&C){const v={req:"all",done:"done",completed:"completed",inProgress:"inprogress",pending:"pending",follow:"follow",cupReceived:"fitCupReceived",sampleReturned:"fitSampleReturned",execNormal:"execNormal",execSuspect:"execSuspect",execUnclassified:"execUnclassified",execTotal:"execAll"};for(const[L,C]of Object.entries(v))q[L]="PSA"===g&&["cupReceived","sampleReturned"].includes(L)?0:T(g,C,R.toLowerCase(),D).length;C.outerHTML=b(g,q),x()}const I=T(g,L.key,R.toLowerCase(),D),P=Math.max(1,Math.ceil(I.length/50));L.page=Math.min(Math.max(1,L.page),P);const k=Math.min(50*L.page,I.length),E=I.slice(0,k);e(`${g.toLowerCase()}DataCount`).textContent=I.length?`عرض ${k.toLocaleString("en-US")} من ${I.length.toLocaleString("en-US")}`:"لا توجد بيانات",e(`${g.toLowerCase()}DataRows`).innerHTML=E.map(v=>{const R=t("FIT"===g?v.fitResult:v.psaResult),L=analysisStatus(g,v),D=c(g,v);return`<tr><td>${n(v.name)||"—"}</td><td>${n(v.phone)||"—"}</td><td>${n(__activityOf(v)||"—")}</td><td>${n(window.__opmReferenceOrg(v).section)||"—"}</td><td>${n(window.__opmReferenceOrg(v).manager)||"—"}</td><td>${n(v.sap)||"—"}</td><td>${n(v.nid)||"—"}</td><td>${n(v.workplace)||"—"}</td><td>${n(geoValue(v,1))}</td><td>${n(geoValue(v,0))}</td><td>${n(v.empStatus)||"—"}</td><td>${n(v.jobAr||v.job)||"—"}</td><td>${n(v.org||v.org_depth)||"—"}</td><td>${n(v.required)||"—"}</td><td>${n(window.__surveyDateText(v,g))}</td><td><span class="status-pill ${R?"done":u(g,v)?"result":"pending"}">${L}</span></td><td><span class="status-pill ${R?"result":""}">${n(R)||"—"}</span><small class="opm189-result-reason">${n(window.__opmLabOutcome.classify(g,v).reason)}</small></td><td>${n(v.lab)||"—"}${v.sap||v.nid?` <button type="button" class="secondary" data-opm-lab-sap="${n(v.sap||"")}" data-opm-lab-nid="${n(v.nid||"")}" data-opm-lab-type="${g}">موقف المعمل</button>`:""}</td><td>${n(D)||"—"}</td><td>${n(v.__analysisExclusion)||"—"}</td></tr>`}).join("")||'<tr><td colspan="20" class="analysis-empty">لا توجد بيانات مطابقة.</td></tr>';const N=e(`${g.toLowerCase()}Pager`);I.length>k?(N.innerHTML='<button type="button" class="analysis-more" data-more>عرض المزيد</button>',N.querySelector("[data-more]")?.addEventListener("click",()=>{L.page++,F()})):N.innerHTML=""};function x(){v.querySelectorAll("[data-analysis-card]").forEach(R=>{R.onclick=D=>{D.stopPropagation();const preserveFocus=document.activeElement===R;L.key=R.dataset.key;L.page=1;clearTimeout(L.searchTimer);F();if(preserveFocus)v.querySelector('button[data-key="'+L.key+'"]')?.focus({preventScroll:true});requestAnimationFrame(()=>{window.__openAnalysisTable?.(g)})}})}window.__orgFilters.bind("analysis:"+g,v.querySelector("table"),()=>T(g,L.key,t(L.q).toLowerCase(),t(L.site),!0),()=>{L.page=1,A(g)},()=>window.__analysisExport(g)),O.oninput=()=>{L.q=O.value,L.focusPerson=null,L.page=1,clearTimeout(L.searchTimer),L.searchTimer=setTimeout(()=>{L.paint===k&&F()},180)},M.onchange=()=>{L.page=1,F()},N.onclick=()=>{window.__orgFilters.clear("analysis:"+g),L.key="execAll",L.focusPerson=null,L.q="",L.site="",L.page=1,L.progressYear="2026",A(g)},x(),F(!1),I&&requestAnimationFrame(()=>{L.paint===k&&(O.closest("details")?.setAttribute("open",""),O.focus({preventScroll:!0}),O.setSelectionRange(Math.min(P??O.value.length,O.value.length),Math.min(P??O.value.length,O.value.length)))})}window.__analysisExport=async function(g){if(await window.__opmPrepareAnalysisExport?.())try{if("undefined"==typeof XLSX)return void(window.uiToast||console.warn)("أداة Excel لم تكتمل في التحميل، حاول مرة أخرى.");const v=R[g]||{key:"all",q:"",site:""},L=T(g,v.key,t(v.q||""),t(v.site||""));if(!L.length)return void(window.uiToast||console.warn)("لا توجد بيانات مطابقة للتصدير.");const D=L.map(function(v){const R=t("FIT"===g?v.fitResult:v.psaResult),L=analysisStatus(g,v);return{"المبنى":window.__orgFilters.value(v,"building"),"الإدارة":window.__orgFilters.value(v,"department"),"القسم":window.__opmReferenceOrg(v).section,"المدير":window.__opmReferenceOrg(v).manager,"المجموعة":window.__orgFilters.value(v,"group"),"الاسم":v.name||"","رقم التليفون":v.phone||"","نشاط":window.__activityOf(v)||"",SAP:v.sap||"","الرقم القومي":v.nid||"","الموقع":v.workplace||"","قرية السكن":geoValue(v,1)||"","مركز السكن":geoValue(v,0)||"","موقف التشغيل":v.empStatus||"","الوظيفة":v.jobAr||v.job||"","الدرجة الوظيفية":v.org||v.org_depth||"","المطلوب":v.required||"","تاريخ فتح الخدمة":window.__surveyDateText(v,g),"تاريخ بدء التحليل أو السحب":p(g,v)||"",["حالة "+g]:L,"النتيجة":R||"","المعمل":v.lab||"","متابعة":c(g,v)||"","سبب الاستبعاد":v.__analysisExclusion||""}}),C=XLSX.utils.aoa_to_sheet([Object.keys(D[0])].concat(D.map(function(g){return Object.keys(D[0]).map(function(v){return g[v]||""})}))),I=Object.keys(D[0]).map(function(g){let v=g.length;for(let R=0;R<D.length;R++)v=Math.max(v,String(D[R][g]||"").length);return{wch:Math.min(45,Math.max(12,v+4))}});C["!cols"]=I,window.__prepareExcelSheet(C,D);const P=XLSX.utils.book_new();XLSX.utils.book_append_sheet(P,C,g);const k=new Date,_=g=>("0"+g).slice(-2),q=k.getFullYear()+_(k.getMonth()+1)+_(k.getDate())+"_"+_(k.getHours())+_(k.getMinutes());window.__downloadReadyExcel(P,"تحليل_"+g+"_كامل_"+L.length+"_"+q+".xlsx")}catch(g){console.error("Analysis Excel export failed:",g),(window.uiToast||console.warn)("تعذر تصدير الجدول حاليًا. البيانات الأصلية لم تتأثر.")}},window.__exportCombinedTests=async function(){if(await window.__opmPrepareAnalysisExport?.())try{if("undefined"==typeof XLSX)return void(window.uiToast||console.warn)("أداة Excel لم تكتمل في التحميل، حاول مرة أخرى.");if(!("undefined"!=typeof DATA&&Array.isArray(DATA)?DATA:[]).length)return void(window.uiToast||console.warn)("لا توجد بيانات تحاليل متاحة للتصدير.");const g=window.__testsAudit.model(),v=new Map(g.people.map((g,v)=>[v,g.items])),s=(g,v)=>{for(let R=0;R<g.length;R++){const L=v(g[R]);if(t(L))return L}return""},a=(g,v)=>{const R=[];return g.forEach(g=>{const L=t(v(g));L&&!R.includes(L)&&R.push(L)}),R.join(" | ")},o=(g,v)=>"pending"===window.__testsAudit.classify(g,v),R=[];let L=0,D=0,C=0;if(v.forEach(g=>{const v=o(g,"FIT"),I=o(g,"PSA");if(!v&&!I)return;v&&L++,I&&D++,v&&I&&C++;const P=v&&I?"FIT + PSA":v?"FIT":"PSA";R.push({"المبنى":s(g,g=>window.__orgFilters.value(g,"building"))||"","الإدارة":s(g,g=>window.__orgFilters.value(g,"department"))||"","المجموعة":s(g,g=>window.__orgFilters.value(g,"group"))||"","الاسم":s(g,g=>g.name)||"","رقم التليفون":s(g,g=>g.phone)||"","نشاط":s(g,g=>window.__activityOf(g))||"",SAP:s(g,g=>g.sap)||"","الرقم القومي":s(g,g=>g.nid)||"","الموقع":s(g,g=>g.workplace)||"","مكان السكن":s(g,g=>geoValue(g,1))||"","المركز":s(g,g=>geoValue(g,0))||"","موقف التشغيل":s(g,g=>g.empStatus)||"","الوظيفة":s(g,g=>g.jobAr||g.job)||"","الدرجة الوظيفية":s(g,g=>g.org||g.org_depth)||"","التحاليل المطلوب بدءها":P,"حالة الخدمة":"لم يبدأ","المعمل":a(g,g=>g.lab),"موقف جهة التحليل":a(g,g=>g.labStatus)})}),!R.length)return void(window.uiToast||console.warn)("لا توجد حالات حالتها «لم يبدأ» في FIT أو PSA حاليًا.");R.sort((g,v)=>String(g["الموقع"]||"").localeCompare(String(v["الموقع"]||""),"ar")||String(g["الاسم"]||"").localeCompare(String(v["الاسم"]||""),"ar"));const I=XLSX.utils.book_new(),P=[["ملخص الخدمات التي لم تبدأ فقط"],["البند","العدد"],["إجمالي الأشخاص بدون تكرار",R.length],["FIT لم يبدأ",L],["PSA لم يبدأ",D],["FIT + PSA لم يبدأا لنفس الشخص",C],["إجمالي الخدمات المطلوب بدءها",L+D]],k=XLSX.utils.aoa_to_sheet(P);window.__prepareExcelSheet(k,P),k["!cols"]=[{wch:38},{wch:16}],XLSX.utils.book_append_sheet(I,k,"الملخص"),window.__testsAudit.appendSheets(I);const q=Object.keys(R[0]),E=[q].concat(R.map(g=>q.map(v=>g[v]||""))),M=XLSX.utils.aoa_to_sheet(E);M["!cols"]=q.map(g=>{let v=String(g).length;for(let L=0;L<R.length;L++)v=Math.max(v,String(R[L][g]||"").length);return{wch:Math.min(45,Math.max(12,v+3))}}),window.__prepareExcelSheet(M,E),XLSX.utils.book_append_sheet(I,M,"لم_يبدأ_FIT_PSA");const O=new Date,h=g=>("0"+g).slice(-2),N=O.getFullYear()+h(O.getMonth()+1)+h(O.getDate())+"_"+h(O.getHours())+h(O.getMinutes());window.__downloadReadyExcel(I,"لم_يبدأ_FIT_PSA_بدون_تكرار_"+R.length+"_شخص_"+N+".xlsx")}catch(g){console.error("Not-started FIT/PSA export failed:",g),(window.uiToast||console.warn)("تعذر تصدير الحالات التي لم تبدأ حاليًا. البيانات الأصلية لم تتأثر.")}},window.__openAnalysisPerson=function(g,v){if(!R[v])return!1;const L=t(g.sap||g.nid);return!!L&&(R[v].focusPerson={sap:g.sap,nid:g.nid},R[v].q=L,R[v].site="",R[v].key="all",R[v].page=1,window.__orgFilters.clear("analysis:"+v),window.openDashboardTab("tests"),window.__setAnalysisWorkspace?.(v),window.__scheduleTestsRender(!0),!0)},window.__analysisView91={rows:T,state:R,prepare:prepareAnalysisLedger,normal:S,suspect:y,unclassified:function(g,v){return m(g,v)&&!S(g,v)&&!y(g,v)}},window.renderAnalysisPage=A,window.__analysisSemantic={meaningful:s,resultBy:r,requiredBy:i,routeBy:(g,v)=>{const R="FIT"===g?v.fitResult:v.psaResult,L="FIT"===g?v.fitStatus:v.psaStatus;return i(g,v)||s(R)||/FIT|PSA/i.test(t(L))&&new RegExp(g,"i").test(t(L))},startedBy:u,fitCupStage:l,analysisStartYear:w};for(const event of ["mohLabUpdated","labHandoverUpdated","opmLabSnapshotUpdated","referenceWorkforceUpdated"])document.addEventListener(event,()=>{F();if($())window.__scheduleTestsRender()});document.addEventListener("elAuthStateChanged",event=>{if(event.detail?.locked){analysisLedgerCache.clear();analysisLedgerJobs.clear();analysisGroupedPeople=null;analysisGroupingWork=null;clearTimeout(analysisWarmTimer);for(const key of Object.keys(L))delete L[key];}});const C=window.render;function $(){return!document.hidden&&!document.documentElement.classList.contains("el-auth-locked")&&document.body.dataset.activeTab==="tests"&&document.body.dataset.activeInitiative!=="chronic"&&document.body.dataset.checkupsOpen!=="1"}function F(){window.__testsRenderDirty=!0,window.__testsRenderRevision=(window.__testsRenderRevision||0)+1}const I=new Map;function paintKey(g){const v=typeof DATA!=="undefined"?DATA:[];return[v,v.length,v[0],v[v.length-1],window.__testsRenderRevision||0,window.__dataRevision||0,window.__LAB_HANDOVER_REVISION__||0,window.__dashboardRegion||"all",window.__banhaQalyoubSubFilter||"all",window.__opmReferenceRevision||0,JSON.stringify([...(window.__V50_TEST__?.state?.grades||[])].sort()),window.__orgFilters?.revision?.("analysis:"+g)||0,R[g].progressYear,analysisLedgerCache.get(g)]}if(window.__markTestsDirty=F,window.__testsRenderDirty=!0,window.__testsRenderRevision=window.__testsRenderRevision||0,window.__scheduleTestsRender=function(g){g&&F(),$()&&!window.__testsRenderQueued&&(window.__testsRenderQueued=!0,requestAnimationFrame(()=>requestAnimationFrame(async()=>{if(window.__testsRenderQueued=!1,!$())return;
 const g=document.documentElement.dataset.analysisWorkspace||"attendance";
 if(g==="attendance"){window.renderCombinedAttendance?.();queueAnalysisWarmup();return;}
 const host=e(g.toLowerCase());
 if(host&&!host.firstElementChild){
  host.innerHTML='<p class="opm-analysis-load" role="status">جارٍ تجهيز مؤشرات <bdi>'+g+'</bdi>…</p>';
 }
 try{
  if(!await prepareAnalysisLedger(g)||!$()||document.documentElement.dataset.analysisWorkspace!==g)return;
 }catch(error){
  console.error("Analysis preparation",{name:error?.name});
  if(host?.querySelector(".opm-analysis-load"))
   host.innerHTML='<p class="opm-analysis-load" role="status">تعذّر تجهيز مؤشرات التحليل <button type="button">إعادة المحاولة</button></p>';
  host?.querySelector(".opm-analysis-load button")?.addEventListener("click",()=>window.__scheduleTestsRender(true),{once:true});
  return;
 }
 queueAnalysisWarmup();const v=paintKey(g),R=I.get(g),L=document.getElementById(g.toLowerCase());if(!(L?.firstElementChild&&R&&v.every((g,v)=>g===R[v])))try{window.__OPM_PERF__.run("tests-"+g.toLowerCase(),()=>A(g)),I.set(g,v),window.__testsRenderDirty=!1}catch(g){console.error("Analysis render",g),window.uiToast?.("تعذر إكمال عرض التحليل؛ حاول مرة أخرى.")}})))},document.addEventListener("dataUpdated",function(){try{window.__analysisStatsCache=null}catch(g){}F(),$()&&window.__scheduleTestsRender(),queueAnalysisWarmup()}),document.addEventListener("attendanceUpdated",function(){F(),$()&&window.__scheduleTestsRender(),queueAnalysisWarmup()}),"function"==typeof C&&!C.__analysisCanonical){const e=function(){const g=C.apply(this,arguments);try{window.__analysisStatsCache=null}catch(g){}return $()&&window.__scheduleTestsRender(),g};e.__analysisCanonical=!0,window.render=e}document.addEventListener("visibilitychange",()=>{if($())window.__scheduleTestsRender()});document.addEventListener("DOMContentLoaded",function(){$()&&window.__scheduleTestsRender(!0),queueAnalysisWarmup()},{once:!0}),window.renderAnalysisPage=function(g){const v=g||"FIT";if(v===document.documentElement.dataset.analysisWorkspace)return window.__scheduleTestsRender()},function(){var g=window.openDashboardTab;"function"!=typeof g||g.__analysisLazy||(window.openDashboardTab=function(v){var R=g.apply(this,arguments);return"tests"===v&&"function"==typeof window.__scheduleTestsRender&&window.__scheduleTestsRender(),R},window.openDashboardTab.__analysisLazy=!0,window.showTab=window.openDashboardTab)}()}();