(()=>{"use strict";const panel=document.getElementById("opmTeamWork");const nav=document.getElementById("opmTeamWorkNav");const region=document.getElementById("dailyRegionalOperationsPanel");if(!panel||!nav||!region)return;const D=window.OPMTeamData;const ui=Object.fromEntries(Array.from(panel.querySelectorAll("[data-team]"),n=>[n.dataset.team,n]));const escape=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);const number=new Intl.NumberFormat("ar-EG",{maximumFractionDigits:2}).format;const pctFmt=new Intl.NumberFormat("ar-EG",{maximumFractionDigits:1}).format;const rateFmt=new Intl.NumberFormat("ar-EG",{minimumFractionDigits:1,maximumFractionDigits:1}).format;const hoursFormat=new Intl.NumberFormat("ar-EG",{minimumFractionDigits:2,maximumFractionDigits:2}).format;const dateFmt=new Intl.DateTimeFormat("ar-EG",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"});const monthFmt=new Intl.DateTimeFormat("ar-EG",{month:"short",timeZone:"UTC"});const dateText=x=>dateFmt.format(new Date(x+"T00:00:00Z"));const monthText=x=>monthFmt.format(new Date(x+"-01T00:00:00Z"));const roleNames={nurse:"التمريض",admin:"الإداريون",doctor:"الأطباء",unknown:"وظائف غير محددة"};const roleBadges={nurse:"تمريض",admin:"إداري",doctor:"طبيب",supervisor:"إشراف تمريض",unknown:"الوظيفة غير محددة"};const roleIcons={nurse:"🩺",admin:"📋",doctor:"👨‍⚕️"};const trackDefaults={all:"totalAll",lab:"labActions",periodic:"responsible",initiative:"surveys",notes:"noteRecords"};const noteStatuses=["مؤكد","مشترك","مرجح","مشترك / مرجح","متابعة سابقة","غير منسوب","خارج القائمة","سياق السجل","جزء من إجمالي السجل"];const sourceNames={periodic:"الكشف الدوري",initiative:"المبادرات",lab:"المعمل",notes:"الملاحظات · أعمال إضافية"};const pillarMeta=[{key:"lab",label:"المعمل",icon:"🧪"},{key:"periodic",label:"الكشف الدوري",icon:"🩺"},{key:"initiative",label:"المبادرات",icon:"📋"},{key:"notes",label:"الملاحظات · أعمال إضافية",icon:"📝"}];const allowed=()=>document.documentElement.dataset.elAuthRole==="admin"&&!document.documentElement.classList.contains("el-auth-locked")&&Boolean(window.__opmAuthToken?.());const session=()=>allowed()?String(window.__opmAuthSid?.()||window.__opmAuthToken()):"";const regional=()=>document.body.dataset.activeTab==="regionalDaily"&&document.body.dataset.activeInitiative!=="chronic"&&document.body.dataset.checkupsOpen!=="1";const active=()=>allowed()&&regional()&&!panel.hidden;const dateOK=s=>typeof s==="string"&&s>=D.start&&s<=D.end&&D.isoDate({v:s})===s;const nonnegative=n=>Number.isFinite(n)&&n>=0;const unknownSite=site=>!site||/^(?:المقر )?غير (?:محدد|مسجل)$/.test(D.normalize(site));const siteLabel=site=>!site?"كل المراكز":unknownSite(site)?"المقر غير مسجّل":site;let data=null,live={},status={},controller=null,currentSession="",selection=0;let from=D.start,to=D.end,role="all",site="",track="all",metric="totalAll",sortBy="score",opened="",showAll=false,staff=[],compareIds=[];const effective=()=>({...data?.sources,...live});const effectiveNotes=()=>live.notes?.notes??data?.notes??[];const hasAnyNotes=()=>Boolean(live.notes||data?.hasNotes);const noteLabels={previousCommittee:"لجنة عجز بحجز سابق",bookingReview:"مراجعة أعداد الحجز",attendanceDesk:"المشاركة في التردد",nursingDuty:"تكليف تمريض",previousAttendance:"توقيت التردد",bookingContext:"ملاحظة على الحجز",other:"ملاحظة تحتاج تصنيف"};const noteStates=new Set(noteStatuses);function readNotes(payload,people){if(payload?.status!=="ok"||payload.schema!=="opm-team-notes-v1"||!Array.isArray(payload.records)||payload.gw?.fresh!==true||payload.gw.rows!==payload.records.length||!payload.records.length&&!payload.gw.confirmedEmpty)throw Error("notes_response");const roster=new Set(people.map(person=>person.id));const review=payload.records.map(row=>{const label=(D.indicators[row.key]?.[2]==="notes"?D.indicators[row.key][0]:null)||(Object.hasOwn(noteLabels,row.key)?noteLabels[row.key]:null);if(!label||!dateOK(row.date)||!Number.isSafeInteger(row.row)||row.row<2||!noteStates.has(row.status)||!Array.isArray(row.people)||!row.people.every(id=>typeof id==="string"&&/^\d+$/.test(id))||row.count!==null&&(!Number.isSafeInteger(row.count)||row.count<0))throw Error("notes_schema");const matched=[...new Set(row.people.filter(id=>roster.has(id)))];return{date:row.date,row:row.row,key:row.key,label,count:row.count,status:row.people.length&&!matched.length?"خارج القائمة":row.status,people:matched};});const notes=review.flatMap(({people:ids,...row})=>ids.map(id=>({...row,id})));return{review,notes};}function pillarKeyFor(person,pillar){if(pillar==="lab")return["labActions"];if(pillar==="periodic")return person.role==="doctor"?["doctor"]:["responsible"];if(pillar==="initiative")return["surveys","chronic"];if(pillar==="notes")return["noteRecords"];return[];}const canRank=person=>person.role!=="supervisor"&&person.role!=="unknown";const cachedPillarTotals=new WeakMap();function pillarTotals(person){const prior=cachedPillarTotals.get(person);if(prior)return prior;const out={lab:0,periodic:0,initiative:0,notes:0,shared:0,total:0};for(const pKey of["lab","periodic","initiative","notes"]){let s=0,sh=0;for(const mKey of pillarKeyFor(person,pKey)){const v=person.values[mKey];if(!v)continue;s+=v.solo||0;sh+=v.shared||0;}out[pKey]=s;out.shared+=sh;out.total+=s;}cachedPillarTotals.set(person,out);return out;}function score(person,key){if(key==="totalAll")return pillarTotals(person).total;return person.values[key]?.solo||0;}function sharedScore(person,key){if(key==="totalAll")return pillarTotals(person).shared;return person.values[key]?.shared||0;}function dailyRate(person,key){const days=person.attendance?.days||0;return days>0?score(person,key)/days:0;}function metricInfo(key){if(key==="totalAll")return["إجمالي الأعمال الفردية الموثّقة","نشاط","all"];return D.indicators[key]||["المؤشر","نشاط",track];}function personMonthlySeries(person,key){const months={};for(let m=Number(from.slice(5,7));m<=Number(to.slice(5,7));m++){months["2026-"+String(m).padStart(2,"0")]=0;}const keys=key==="totalAll"?[...pillarKeyFor(person,"lab"),...pillarKeyFor(person,"periodic"),...pillarKeyFor(person,"initiative"),...pillarKeyFor(person,"notes")]:[key];for(const k of keys){for(const[m,v]of Object.entries(person.values[k]?.months||{})){if(m in months)months[m]+=v;}}return months;}const rankings=new WeakMap();function peerRankInfo(person,peers,key){if(!rankings.has(peers))rankings.set(peers,new Map());const metrics=rankings.get(peers);if(!metrics.has(key)){const eligible=peers.filter(canRank);const values=new Map();let active=0;for(const p of eligible){const value=score(p,key);if(!value)continue;values.set(value,(values.get(value)||0)+1);active++;}let rank=1;const byScore=new Map();for(const value of[...values.keys()].sort((a,b)=>b-a)){const count=values.get(value);byScore.set(value,{rank,total:eligible.length,active,tie:count>1,supervisor:false});rank+=count;}metrics.set(key,{byScore,total:eligible.length,active});}const{byScore,total,active}=metrics.get(key);const supervisor=person.role==="supervisor";return canRank(person)&&byScore.get(score(person,key))||{rank:0,total,active,tie:false,supervisor};}function checkFile(pack){if(pack.schema!=="opm-annual-team-v1"||pack.start!==D.start||pack.end!==D.end)throw Error();const people=D.prepareRoster({schema:"opm-team-roster-v1",people:pack.people}).people;const ids=new Set(people.map(p=>p.id));const attendance=pack.attendance||{},sources=pack.sources||{},notes=pack.notes||[],noteReview=pack.noteReview;for(const[id,a]of Object.entries(attendance)){if(!ids.has(id)||!Number.isInteger(a.days)||!nonnegative(a.days)||!nonnegative(a.hours))throw Error();if(a.daily){if(!Array.isArray(a.daily))throw Error();const dates=new Set();let days=0,hours=0;for(const[d,day,h]of a.daily){if(!dateOK(d)||dates.has(d)||![0,1].includes(day)||!nonnegative(h))throw Error();dates.add(d);days+=day;hours+=h;}if(days!==a.days||Math.abs(hours-a.hours)>.00501)throw Error();}}for(const[key,s]of Object.entries(sources)){if(!Object.hasOwn(D.sources,key)||!Array.isArray(s.entries)||!s.daily||!Array.isArray(s.available))throw Error();for(const[date,n]of Object.entries(s.daily))if(!dateOK(date)||!Number.isSafeInteger(n)||n<1)throw Error();for(const[date,id,k,shared,n]of s.entries)if(!dateOK(date)||!ids.has(id)||D.metrics[k]?.[2]!==key||![0,1].includes(shared)||!Number.isSafeInteger(n)||n<1)throw Error();if(s.firstAction&&!dateOK(s.firstAction))throw Error();for(const[date,k,members,n]of s.joint||[]){if(!dateOK(date)||D.metrics[k]?.[2]!==key||!Array.isArray(members)||!members.length||!members.every(id=>ids.has(id))||!Number.isSafeInteger(n)||n<1)throw Error();}}const validNote=n=>dateOK(n.date)&&Number.isSafeInteger(n.row)&&n.row>=2&&typeof n.label==="string"&&noteStatuses.includes(n.status)&&(n.count===null||Number.isSafeInteger(n.count)&&n.count>=0);if(!Array.isArray(notes)||!notes.every(n=>ids.has(n.id)&&validNote(n)))throw Error();if(noteReview!==undefined&&(!Array.isArray(noteReview)||!noteReview.every(n=>validNote(n)&&Array.isArray(n.people)&&n.people.every(id=>ids.has(id)))))throw Error();return{people,attendance,sources,notes,noteReview,hasNotes:Array.isArray(pack.notes)};}// This workbook was approved for the evaluation period even though it has no date row.
const approvedAttendanceDigest = "9ffafcd0d3e9acc33b5eb4f75e3169dd54e9996294a1fd632cd197a7f784521e";
async function isApprovedAttendance(file) {
  if(!window.crypto?.subtle)return false;
  const hash=await crypto.subtle.digest("SHA-256",await file.arrayBuffer());
  const hex=Array.from(new Uint8Array(hash),byte=>byte.toString(16).padStart(2,"0")).join("");
  return hex===approvedAttendanceDigest;
}
async function readExcel(file) {
  const sheets = await window.__opmReadTeamWorkbook(file, ["ملخص الموظفين", "الحضور اليومي"]);
  const rows = sheets["ملخص الموظفين"] || [];
  const aliases = [
    ["الرقم الوظيفي", "SAP", "رقم الموظف"],
    ["اسم الموظف", "الاسم"],
    ["الوظيفة / الموقع", "الوظيفة/الموقع", "الوظيفة", "المسمى الوظيفي"],
    ["أيام الحضور"],
    ["ساعات العمل الفعلية", "الساعات الفعلية"],
    ["المقر", "الموقع", "المركز"]
  ].map(list => list.map(D.normalize));
  const header = rows.findIndex(row => aliases.slice(0, 3).every(list =>
    row.some(value => list.includes(D.normalize(value)))));
  if (header < 0) throw Error("roster");
  const fields = aliases.map(list => rows[header].findIndex(value => list.includes(D.normalize(value))));
  const people = [];
  const attendance = Object.create(null);
  const summary = Object.create(null);
  const datePresent = (label, iso) => {
    const [year, month, day] = iso.split("-");
    return [iso, day + "/" + month + "/" + year].some(date => label.includes(date));
  };
  const approved = await isApprovedAttendance(file);
  const fullPeriod = approved || rows.slice(0, header).some(row => {
    const label = row.map(D.normalize).join(" ");
    return datePresent(label, D.start) && datePresent(label, D.end);
  });
  for (const row of rows.slice(header + 1)) {
    const [idValue, nameValue, description, dayValue, hourValue, siteValue] = fields.map(index => row[index]);
    const id = D.normalizeCode(idValue);
    const name = String(nameValue ?? "").trim();
    if (!id || !name || /^الاجمالي|^اجمالي الفريق/.test(D.normalize(id))) continue;
    const desc = D.normalize(description);
    const job = /مشرف/.test(desc) ? "supervisor" : /تمريض|ممرض/.test(desc) ? "nurse"
      : /طبيب|دكتور/.test(desc) ? "doctor" : /ادار/.test(desc) ? "admin" : "unknown";
    const siteText = String(siteValue ?? "").trim() || String(description ?? "")
      .replace(/(?:^|\s)(?:مشرف(?:ة|ه)?|تمريض|ممرض(?:ة|ه)?|طبيب(?:ة|ه)?|دكتور(?:ة|ه)?|[اأإ]داري(?:ة|ه)?|منتدب(?:ة|ه)?)(?=\s|$|[/–—-])/gu, " ")
      .replace(/[/–—]/g, " ").replace(/^[\s-]+|[\s-]+$/g, "").trim();
    const site = siteText && !unknownSite(siteText) ? canonicalSite(siteText) : "غير محدد";
    people.push({id, name, role:job, site, labExcluded:/^ابراهيم طارق(?: |$)/.test(D.cleanName(name))});
    const days = Number(D.normalize(dayValue));
    const hours = Number(D.normalize(hourValue));
    if (String(dayValue ?? "").trim() && String(hourValue ?? "").trim() &&
        Number.isInteger(days) && nonnegative(days) && nonnegative(hours)) {
      summary[id] = {days, hours: approved ? Math.round(hours*100)/100 : hours};
    }
  }
  const dailyRows = sheets["الحضور اليومي"];
  if (fullPeriod) Object.assign(attendance, summary);
  if (dailyRows?.length) readAttendanceDays(dailyRows, attendance, new Set(people.map(person => person.id)));
  const pack = checkFile({schema:"opm-annual-team-v1", start:D.start, end:D.end, people, attendance});
  pack.unconfirmedAttendance = fullPeriod ? {} : Object.fromEntries(
    Object.entries(summary).filter(([id]) => !Object.hasOwn(attendance, id)));
  pack.approvedAttendance = approved;
  return pack;
}
function canonicalSite(site){const name=site.replace(/^(?:(?:مركز|منطقة|عيادة|مجمع)\s+)+/u,"").trim();return["بنها","قويسنا","قليوب","العباسية","بني سويف"].find(s=>D.normalize(s)===D.normalize(name))||name;}function readAttendanceDays(rows,attendance,ids){const labels=["الرقم الوظيفي","التاريخ","يوم حضور","ساعات فعلية"].map(D.normalize);const header=rows.findIndex(row=>labels.every((v,i)=>D.normalize(row[i])===v));if(header<0)throw Error("attendance");const daily={};for(const[rawId,date,day,rawHours]of rows.slice(header+1)){if(!String(rawId??"").trim())continue;const id=D.normalizeCode(rawId);if(!ids.has(id)||!String(day??"").trim()||!String(rawHours??"").trim())throw Error("attendance");(daily[id]||=[]).push([D.isoDate({v:/^\d{5}$/.test(date)?Number(date):date}),Number(day),Number(rawHours)]);}for(const[id,days]of Object.entries(daily)){const totals=days.reduce((out,[,day,h])=>({days:out.days+day,hours:out.hours+h}),{days:0,hours:0});attendance[id]={...totals,hours:Math.round(totals.hours*100)/100,daily:days};}}let sourceRevision=0;
let model=null;
let displayedGroup=null;
let pendingPaint=0;
let retryAfterReconnect=false;
const activitySources=[...Object.keys(D.sources),"notes"];

function sourceAvailable(key) {
  return key==="notes"?hasAnyNotes():Boolean(live[key]||data?.sources[key]);
}
function haveAllSources() {
  return activitySources.every(sourceAvailable);
}
function releaseSourcePaint() {
  if(pendingPaint)cancelAnimationFrame(pendingPaint);
  pendingPaint=0;
}
function repaintSources(request) {
  if(request.signal.aborted||!active()||pendingPaint)return;
  pendingPaint=requestAnimationFrame(()=>{
    pendingPaint=0;
    if(controller===request&&active())render();
  });
}

function teamSourceParams(key) {
  if(key==="notes")return {op:"teamNotesV1"};
  const {book,gid,sheet,query}=D.sources[key];
  return {op:"q",book,...(gid?{gid}:{sheet}),headers:"1",tq:query||"select *",fresh:"1"};
}
function sourceFailure(reason) {
  if(["bad_op","unknown_op","invalid_op","unsupported"].includes(reason))return "unsupported";
  if(["schema","schema_invalid","notes_schema","notes_response"].includes(reason))return "schema";
  if(["forbidden","unauthorized"].includes(reason))return "forbidden";
  return navigator.onLine===false?"offline":"failed";
}

async function readActivitySource(key,request,roster) {
  const current=()=>controller===request&&!request.signal.aborted&&allowed()&&data?.people===roster;
  try {
    const url=new URL(window.OPM_GATEWAY_URL||window.OPM_CONFIG.gateway);
    url.search=new URLSearchParams(teamSourceParams(key));
    const raw=await window.__opmReadGvizDirect(url.href,{
      format:"api",priority:4,timeout:25000,signal:request.signal
    });
    if(!current())return;
    if(raw?.status!=="ok"){
      status[key]=sourceFailure(raw?.gw?.reasonCode||raw?.errors?.[0]?.reason);
      return;
    }
    if(key==="notes"){
      live.notes=readNotes(raw,roster);
      sourceRevision++;
      status.notes="live";
      return;
    }
    if(raw.gw?.rows!=null&&Number(raw.gw.rows)!==raw.table?.rows?.length)throw Error("schema");
    const source=D.prepareSource(key,raw);
    const next=D.attribute(key,source,roster);
    const previous=live[key]||data.sources[key];
    const oldDates=Object.keys(previous?.daily||{}).sort();
    const missingMetrics=previous?.available.some(metric=>!next.available.includes(metric));
    if(missingMetrics||oldDates.length&&(!source.first||source.first>oldDates[0]||source.last<oldDates.at(-1))){
      status[key]="partial";
      return;
    }
    if(!source.stale||!previous||previous.stale){
      live[key]=next;
      sourceRevision++;
    }
    status[key]=source.stale?"cached":"live";
  }catch(error){
    if(current())status[key]=sourceFailure(error?.message);
  }finally{
    if(current())repaintSources(request);
  }
}

function paintRefreshState() {
  const busy=Boolean(controller);
  ui.refresh.disabled=busy;
  ui.refresh.textContent=busy?"جارٍ تحديث الأعمال…":"↻ تحديث الأعمال";
  ui.refresh.setAttribute("aria-busy",String(busy));
}
function paintSourceStatus() {
  const missing=activitySources.filter(key=>!sourceAvailable(key));
  const needsReview=activitySources.some(key=>["failed","offline","forbidden","schema","unsupported","partial"].includes(status[key]));
  let caption="";
  if(controller&&activitySources.some(key=>status[key]==="loading")){
    caption="جارٍ قراءة بيانات الأعمال من المصادر.";
  }else if(missing.length&&needsReview){
    caption=missing.length===activitySources.length
      ?"تعذّرت قراءة بيانات الأعمال. جرّب تحديث الأعمال."
      :"الأرقام المعروضة من المصادر المتاحة. باقي المصادر لم تكتمل قراءتها.";
  }else if(needsReview){
    caption="تعذّر تحديث بعض المصادر. الأرقام المعروضة من آخر قراءة متاحة.";
  }
  ui.sourceStatus.hidden=!caption;
  if(ui.sourceStatus.textContent!==caption)ui.sourceStatus.textContent=caption;
}
async function refresh({onlyIncomplete=false}={}) {
  if(!active()||!data||controller)return;
  const roster=data.people;
  const sources=onlyIncomplete?activitySources.filter(key=>status[key]!=="live"):activitySources;
  if(!sources.length)return;
  const request=new AbortController();
  controller=request;
  try {
    for(const key of sources)status[key]="loading";
    paintRefreshState();
    paintTracks(displayedGroup?.group||[]);
    paintSourceStatus();
    await Promise.all(sources.map(key=>readActivitySource(key,request,roster)));
  }finally{
    if(controller===request){
      controller=null;
      releaseSourcePaint();
      paintRefreshState();
      const reconnect=retryAfterReconnect;
      retryAfterReconnect=false;
      if(active()){
        render();
        if(reconnect)requestActivityRefresh({onlyIncomplete:true});
      }
    }
  }
}
function requestActivityRefresh(options) {
  void refresh(options).catch(()=>{
    if(!active())return;
    ui.sourceStatus.hidden=false;
    ui.sourceStatus.textContent="تعذّر عرض تحديث الأعمال. جرّب تحديث الأعمال مرة أخرى.";
  });
}
function paintSites(members){const locations=[...new Set(members.map(p=>p.site))];locations.sort((a,b)=>{const order=["بنها","قويسنا"];return(order.includes(a)?order.indexOf(a):a==="غير محدد"?3:2)-(order.includes(b)?order.indexOf(b):b==="غير محدد"?3:2)||a.localeCompare(b,"ar");});if(!locations.includes(site))site="";ui.sites.innerHTML=[["","كل المراكز"],...locations.map(s=>[s,siteLabel(s)])].map(([k,l])=>'<button type="button" data-site="'+escape(k)+'" aria-pressed="'+(site===k)+'">'+escape(l)+" <bdi>"+number(members.filter(p=>!k||p.site===k).length)+"</bdi></button>").join("");}function totals(group,key){return group.reduce((n,p)=>n+score(p,key),0);}function trackMetric(){if(track==="all")return"totalAll";return track==="periodic"&&role==="doctor"?"doctor":trackDefaults[track];}function sourceStatusLabel(key) {
  return {
    loading:"جارٍ القراءة…",
    offline:"الاتصال مقطوع",
    forbidden:"تعذّر الوصول للمصدر",
    schema:"أعمدة المصدر تحتاج مراجعة",
    unsupported:"نشر البوابة يحتاج تحديثًا",
    failed:"تعذّر التحديث",
    partial:"الرد غير مكتمل"
  }[status[key]] || "في انتظار قراءة المصدر";
}
function paintTracks(group) {
  const ready=activitySources.filter(sourceAvailable);
  for(const button of ui.tracks.querySelectorAll("button")) {
    const key=button.value;
    button.setAttribute("aria-pressed",String(track===key));
    const label=button.querySelector("span");
    if(key==="all"){
      button.dataset.sourceState=ready.length===activitySources.length?"ready":ready.length?"partial":controller?"loading":"waiting";
      label.textContent=ready.length
        ?number(totals(group,"totalAll"))+" نشاط موثّق"+(ready.length===activitySources.length?"":" · من المصادر المتاحة")
        :controller?"جارٍ قراءة المصادر…":"في انتظار بيانات الأعمال";
      continue;
    }
    button.dataset.sourceState=sourceAvailable(key)?status[key]==="live"?"ready":"saved":status[key]||"waiting";
    if(!sourceAvailable(key)){
      label.textContent=sourceStatusLabel(key);
      continue;
    }
    const currentMetric=key==="periodic"&&role==="doctor"?"doctor":trackDefaults[key];
    const complete=key==="notes"||key==="lab"
      ?key==="notes"||D.labMetrics.every(metric=>(live.lab||data.sources.lab)?.available.includes(metric))
      :(live[key]||data.sources[key])?.available.includes(currentMetric);
    if(!complete){
      label.textContent="المؤشر غير متاح في المصدر";
      continue;
    }
    const suffix=status[key]==="live"?"":status[key]==="loading"?" · جارٍ التحديث":" · آخر قراءة متاحة";
    label.textContent=number(totals(group,currentMetric))+" "+D.indicators[currentMetric][1]+" فردي"+suffix;
  }
}
function stats(group){const present=group.filter(p=>p.attendance);const days=present.reduce((n,p)=>n+p.attendance.days,0);const hours=present.reduce((n,p)=>n+p.attendance.hours,0);const fmt=(label,v,hint,accent="")=>'<div class="tw-kpi'+(accent?" "+accent:"")+'"><span>'+label+"</span><strong>"+v+"</strong><small>"+hint+"</small></div>";const attHint=present.length===group.length?"للفترة المحددة":present.length?"متاح لـ "+number(present.length)+" من "+number(group.length):"التفصيل اليومي غير متاح";ui.stats.hidden=false;if(track==="all"){const loaded=activitySources.some(sourceAvailable);const totalSolo=totals(group,"totalAll");const totalShared=group.reduce((n,p)=>n+sharedScore(p,"totalAll"),0);const activeCount=group.filter(p=>score(p,"totalAll")>0).length;ui.stats.innerHTML=fmt("إجمالي الأعمال الفردية",loaded?number(totalSolo):"—",loaded?(totalShared?"+ "+number(totalShared)+" مشترك · ":"")+(haveAllSources()?"ضمن النطاق المحدد":"من المصادر المتاحة"):"في انتظار بيانات الأعمال","is-primary")+fmt("الأفراد النشطون",loaded?number(activeCount)+" / "+number(group.length):"—",loaded?"وفق البيانات المقروءة":"في انتظار بيانات الأعمال")+fmt("إجمالي أيام الحضور",present.length?number(days):"—",attHint)+fmt("ساعات العمل الفعلية",present.length?hoursFormat(hours):"—",attHint);return;}if(track==="lab"){ui.stats.innerHTML=D.labMetrics.map(k=>fmt(D.indicators[k][0],effective().lab?.available.includes(k)?number(totals(group,k)):"—","مسجّل باسم منفّذ واحد")).join("")+fmt("إجمالي إجراءات المعمل",effective().lab?number(totals(group,"labActions")):"—","مجموع مراحل FIT وPSA الفردية","is-primary");return;}const count=totals(group,metric);const canRead=track==="notes"?hasAnyNotes():Boolean(effective()[track]?.available.includes(metric));ui.stats.innerHTML=fmt(metricInfo(metric)[0],canRead?number(count):"—","نشاط فردي موثّق","is-primary")+fmt("الأفراد المساهمون",number(group.filter(p=>score(p,metric)>0).length)+" / "+number(group.length),"من إجمالي أفراد النطاق")+fmt("أيام الحضور",present.length?number(days):"—",attHint)+fmt("ساعات العمل الفعلية",present.length?hoursFormat(hours):"—",attHint);}function options(){if(track==="all"){metric="totalAll";if(ui.metricWrap)ui.metricWrap.hidden=true;return;}if(ui.metricWrap)ui.metricWrap.hidden=false;const source=effective()[track];const keys=Object.keys(D.indicators).filter(k=>D.indicators[k][2]===track);const usedNotes=new Set(effectiveNotes().map(n=>n.key));const usable=keys.filter(k=>k===trackMetric()||k===metric||(track==="notes"?usedNotes.has(k):source?.available.includes(k)));if(!usable.includes(metric))metric=trackMetric();ui.metric.replaceChildren(...usable.map(k=>new Option(D.indicators[k][0],k)));ui.metric.value=metric;}function labCoverage(group){const lab=effective().lab;if(!lab)return"سجلات المعمل في انتظار الاتصال أو استيراد ملف التفاصيل.";const whom=new Set(group.filter(p=>!p.labExcluded).map(p=>p.id));const joint=Array.isArray(lab.joint)?lab.joint.reduce((sum,[date,,ids,n])=>sum+(date>=from&&date<=to&&ids.some(id=>whom.has(id))?n:0),0):null;const parts=[];if(joint!==null)parts.push(number(joint)+" إجراء مشترك يُحسب مرة واحدة في هذا الملخص");else parts.push("التفاصيل المشتركة ظاهرة بجانب كل منفّذ");if(lab.firstAction)parts.push("أول إجراء في السجل "+dateText(lab.firstAction));parts.push("كل مرحلة من FIT وPSA إجراء مستقل على تاريخ السجل");if(!live.lab)parts.push("أرقام من ملف التفاصيل");else if(live.lab.stale)parts.push("آخر قراءة محفوظة");return parts.join(" · ");}function charts(group,scopeLabel){const[label,unit]=metricInfo(metric);ui.chartScope.textContent=label+" · الفردي · "+siteLabel(site);const rows=Object.entries(roleNames).map(([key,name])=>{const peers=staff.filter(p=>D.family(p)===key&&(!site||p.site===site));return{key,name,count:peers.reduce((s,p)=>s+score(p,metric),0),people:peers.length};}).filter(r=>r.people).sort((a,b)=>b.count-a.count);const totalAllRoles=rows.reduce((s,r)=>s+r.count,0)||1;const high=Math.max(...rows.map(r=>r.count),1);const ranked=rows.filter(r=>r.key!=="unknown"&&r.count>0);const leaders=ranked.filter(r=>r.count===ranked[0]?.count);const compare=ranked.length>1;ui.roleChart.innerHTML=rows.map(r=>{const leading=compare&&leaders.includes(r);const share=r.count?pctFmt(r.count/totalAllRoles*100)+"%":"0%";return'<div class="tw-hbar" data-job="'+r.key+'" data-leading="'+leading+'"><div><span>'+r.name+" <small>("+number(r.people)+")</small>"+(leading?"<b>"+(leaders.length>1?"الأعلى بالتعادل":"الأعلى")+"</b>":"")+"</span><strong>"+(r.count?number(r.count)+" <small>"+share+"</small>":"—")+'</strong></div><div class="tw-track"><i style="width:'+100*r.count/high+'%"></i></div></div>';}).join("");ui.trendScope.textContent=scopeLabel+" · "+label;const months={};for(let m=Number(from.slice(5,7));m<=Number(to.slice(5,7));m++)months["2026-"+String(m).padStart(2,"0")]=0;for(const p of group){const ser=personMonthlySeries(p,metric);for(const[m,v]of Object.entries(ser))months[m]+=v;}const max=Math.max(1,...Object.values(months));ui.trend.innerHTML='<div class="tw-columns" role="group" aria-label="'+escape(label)+'">'+Object.entries(months).map(([m,v])=>{const exact=v?number(v)+" "+unit:"لا يوجد نشاط مطابق";return'<button type="button" data-month="'+m+'" aria-label="'+monthText(m)+"، "+exact+'" title="'+monthText(m)+" · "+exact+'">'+'<span class="tw-column-number">'+(v?number(v):"—")+'</span><span class="tw-column-track"><i style="height:'+100*v/max+'%"></i></span><span>'+monthText(m)+"</span></button>";}).join("")+"</div>";}function medalFor(rank){if(rank===1)return{icon:"🥇",cls:"is-gold"};if(rank===2)return{icon:"🥈",cls:"is-silver"};if(rank===3)return{icon:"🥉",cls:"is-bronze"};return{icon:"",cls:""};}function renderPersonDossier(person,peers){const pt=pillarTotals(person);const att=person.attendance;const avgDay=att?.days?rateFmt(pt.total/att.days):"—";const overallRank=peerRankInfo(person,peers,"totalAll");const activeRank=peerRankInfo(person,peers,metric);const roleTotalAll=peers.filter(canRank).reduce((s,p)=>s+score(p,"totalAll"),0)||1;const shareAll=!canRank(person)?"—":pt.total?pctFmt(pt.total/roleTotalAll*100)+"%":"0%";const jobLabel=roleNames[D.family(person)]||"";const ser=personMonthlySeries(person,metric);const maxM=Math.max(1,...Object.values(ser));const sparkHTML=Object.entries(ser).map(([m,v])=>'<div class="tw-spark-col" title="'+monthText(m)+": "+number(v)+'">'+'<span class="tw-spark-v">'+(v?number(v):"")+"</span>"+'<span class="tw-spark-bar"><i style="height:'+100*v/maxM+'%"></i></span>'+'<span class="tw-spark-m">'+monthText(m)+"</span>"+"</div>").join("");const groupedHTML=pillarMeta.map(pil=>{const mKeys=Object.keys(person.values).filter(k=>D.indicators[k]?.[2]===pil.key&&!["labActions","noteRecords"].includes(k)&&((person.values[k]?.solo||0)>0||(person.values[k]?.shared||0)>0)).sort((a,b)=>(person.values[b].solo||0)-(person.values[a].solo||0));const pilSolo=pt[pil.key];const pilRank=pil.key==="lab"?peerRankInfo(person,peers,"labActions"):pil.key==="periodic"?peerRankInfo(person,peers,person.role==="doctor"?"doctor":"responsible"):pil.key==="initiative"?peerRankInfo(person,peers,"surveys"):peerRankInfo(person,peers,"noteRecords");const itemsHTML=mKeys.map(k=>{const v=person.values[k];const[mName,mUnit]=D.indicators[k];const rk=peerRankInfo(person,peers,k);const rkBadge=rk.rank&&rk.active>1?'<span class="tw-m-rank'+(rk.rank<=3?" is-top":"")+'">#'+number(rk.rank)+" من "+number(rk.active)+"</span>":"";return'<li>'+'<div class="tw-m-head"><span>'+escape(mName)+"</span>"+rkBadge+"</div>"+'<div class="tw-m-val"><b>'+(v.solo?number(v.solo)+" "+mUnit:"0")+"</b>"+(v.shared?'<small class="tw-m-shared">+ '+number(v.shared)+" مشترك</small>":"")+"</div>"+'<small class="tw-m-dates">'+dateText(v.first)+(v.last!==v.first?" – "+dateText(v.last):"")+"</small>"+"</li>";}).join("");const emptyNote=pil.key==="lab"&&person.labExcluded?'<p class="tw-pillar-empty">خارج نطاق إسناد حركات المعمل.</p>':'<p class="tw-pillar-empty">لا يوجد نشاط مسجّل في هذا المسار خلال الفترة.</p>';return'<div class="tw-pillar-box'+(mKeys.length?"":" is-empty")+'">'+'<div class="tw-pillar-head">'+'<strong>'+pil.icon+" "+pil.label+"</strong>"+'<span class="tw-pillar-sum">'+(pilSolo?number(pilSolo)+" فردي":"—")+(pilRank.rank&&pilRank.active>1?" · المركز #"+number(pilRank.rank):"")+"</span>"+"</div>"+(itemsHTML?"<ul>"+itemsHTML+"</ul>":emptyNote)+"</div>";}).join("");const notesHTML=person.notes.slice().sort((a,b)=>a.date.localeCompare(b.date)||a.row-b.row).map(n=>"<li><span>"+escape(n.label)+"</span><b>"+(n.count==null?"دون عدد":number(n.count))+" · "+escape(n.status)+"</b><small>"+dateText(n.date)+" · صف "+number(n.row)+(n.info?" · "+escape(n.info):"")+"</small></li>").join("");return'<div class="tw-detail">'+'<div class="tw-dossier-summary">'+'<div><span>الترتيب الشامل في '+jobLabel+'</span><strong>'+(overallRank.supervisor?"إشراف تمريض":overallRank.rank?"#"+number(overallRank.rank)+" من "+number(overallRank.total):"—")+'</strong><small>'+(metric!=="totalAll"&&activeRank.rank?"المركز #"+number(activeRank.rank)+" على المؤشر الحالي":"بناءً على إجمالي الأعمال الفردية")+"</small></div>"+'<div><span>إجمالي الأعمال الفردية</span><strong>'+number(pt.total)+'</strong><small>حصة '+shareAll+" من إجمالي "+jobLabel+(pt.shared?" · + "+number(pt.shared)+" مشترك":"")+"</small></div>"+'<div><span>أيام وساعات الحضور</span><strong>'+(att?number(att.days)+" يوم":"—")+'</strong><small>'+(att?hoursFormat(att.hours)+" ساعة فعلية":"التفصيل غير متاح")+"</small></div>"+'<div><span>معدل الإنجاز اليومي</span><strong>'+avgDay+'</strong><small>نشاط فردي / يوم حضور</small></div>'+"</div>"+'<div class="tw-spark-wrap"><h5>التوزيع الشهري الشخصي · '+escape(metricInfo(metric)[0])+'</h5><div class="tw-spark">'+sparkHTML+"</div></div>"+'<h5 class="tw-dossier-h">ملف الأعمال الكامل حسب المسارات الـ 4</h5>'+'<div class="tw-pillar-grid">'+groupedHTML+"</div>"+(notesHTML?'<details class="tw-evidence"><summary>سجل ملاحظات الكشف ومراجع الصفوف ('+number(person.notes.length)+")</summary><ul>"+notesHTML+"</ul></details>":"")+"</div>";}function highlight(person,peers){if(track==="lab"&&person.labExcluded)return"خارج نطاق تقييم المعمل";const eligible=Object.keys(D.indicators).filter(key=>(track==="all"||D.indicators[key][2]===track)&&score(person,key)>0&&!["labActions","noteRecords"].includes(key));const results=eligible.map(key=>{const val=score(person,key);const rk=peerRankInfo(person,peers,key);return{key,val,rank:rk.rank||999,tie:rk.tie,comparable:!rk.supervisor&&rk.active>1};}).sort((a,b)=>b.comparable-a.comparable||(a.comparable?a.rank-b.rank:0)||b.val-a.val);const best=results[0];if(!best)return sharedScore(person,metric)>0?"مشاركة موثّقة في أعمال مشتركة":"لا يوجد نشاط فردي مسجّل في الفترة";return(best.comparable&&best.rank===1?best.tie?"🏆 الأعلى بالتعادل: ":"🏆 الأعلى في ":"أبرز إنجاز: ")+D.indicators[best.key][0]+" ("+number(best.val)+")";}function sortPeers(list,key){return list.slice().sort((a,b)=>{const supDiff=(a.role==="supervisor")-(b.role==="supervisor");if(supDiff)return supDiff;if(sortBy==="name")return a.name.localeCompare(b.name,"ar");if(sortBy==="days")return(b.attendance?.days||0)-(a.attendance?.days||0)||score(b,key)-score(a,key);if(sortBy==="rate")return dailyRate(b,key)-dailyRate(a,key)||score(b,key)-score(a,key);return score(b,key)-score(a,key)||sharedScore(b,key)-sharedScore(a,key)||a.name.localeCompare(b.name,"ar");});}function personWorkChart(person) {
  const totals = pillarTotals(person);
  const highest = Math.max(1, ...pillarMeta.map(pillar => totals[pillar.key]));
  return '<ul class="tw-work-profile" aria-label="الأعمال الفردية حسب المسار">' +
    pillarMeta.map(pillar => {
      const value = totals[pillar.key];
      const label = pillar.key === "notes" ? "أعمال إضافية" : pillar.label;
      return '<li data-track="' + pillar.key + '">' +
        '<span>' + label + '</span><strong>' + number(value) + '</strong>' +
        '<span class="tw-profile-track" aria-hidden="true"><i style="inline-size:' +
        (100 * value / highest).toFixed(2) + '%"></i></span></li>';
    }).join("") + '</ul>';
}
function paintPeople(group,scopeLabel){const q=D.cleanName(ui.search.value);const possible=q?D.makeLookup(group)(q).people.map(p=>p.id):[];const visible=group.filter(p=>!q||D.cleanName(p.name).includes(q)||p.id.includes(q)||possible.includes(p.id));ui.rankScope.textContent=scopeLabel+" · "+number(visible.length)+" فرد";const multiple=role==="all";const key=metric;const[,unit]=metricInfo(key);const sections=(multiple?Object.keys(roleNames):[role]).map(job=>{const peers=group.filter(p=>D.family(p)===job);const matches=sortPeers(visible.filter(p=>D.family(p)===job),key);const limit=multiple?6:12;const list=showAll||q?matches:matches.filter((person,index)=>index<limit||compareIds.includes(person.id)||person.id===opened);if(!list.length)return"";const nonSupPeers=peers.filter(canRank);const high=Math.max(1,...nonSupPeers.map(p=>score(p,key)));const roleTotal=nonSupPeers.reduce((s,p)=>s+score(p,key),0)||1;const leaders=!q&&sortBy==="score"?list.filter(person=>peerRankInfo(person,peers,key).rank>0).slice(0,3):[];
const leaderIds=new Set(leaders.map(person=>person.id));
const others=list.filter(person=>!leaderIds.has(person.id));const headerHTML='<div class="tw-role-banner" data-job="'+job+'">'+'<div class="tw-role-title"><span class="tw-role-ico" aria-hidden="true">'+(roleIcons[job]||"👥")+"</span>"+"<h4>"+roleNames[job]+"</h4>"+'<span class="tw-role-count">'+number(peers.length)+" فرد</span>"+"</div>"+'<div class="tw-role-meta">إجمالي الوظيفة: <strong>'+number((job==="unknown"?peers:nonSupPeers).reduce((s,p)=>s+score(p,key),0))+" "+unit+"</strong></div>"+"</div>";const renderCard=p=>{const v=score(p,key);const sh=sharedScore(p,key);const rk=peerRankInfo(p,peers,key);const med=medalFor(rk.rank);const share=v&&canRank(p)?pctFmt(v/roleTotal*100)+"%":"";const rate=p.attendance?.days&&v?rateFmt(v/p.attendance.days):"";const isOpen=p.id===opened;return'<details class="tw-person '+med.cls+(rk.supervisor?" is-supervisor":"")+'" data-id="'+p.id+'"'+(isOpen?" open":"")+"><summary>"+'<div class="tw-place '+med.cls+'" aria-label="'+(rk.rank?"المركز "+rk.rank+" من "+rk.total:rk.supervisor?"إشراف":"بدون ترتيب")+'">'+(rk.rank?'<span class="tw-place-num">'+("#"+number(rk.rank))+"</span><small>"+(rk.tie?"بالتعادل":"من "+number(rk.total))+"</small>":rk.supervisor?'<span class="tw-place-num">★</span><small>إشراف</small>':'<span class="tw-place-num">—</span>')+"</div>"+'<div class="tw-main">'+'<div class="tw-id-row">'+"<strong>"+escape(p.name)+"</strong>"+'<span class="tw-badge-role" data-job="'+job+'">'+escape(roleBadges[p.role]||roleNames[job])+"</span>"+'<span class="tw-badge-site">'+escape(siteLabel(p.site))+"</span>"+'<span class="tw-badge-sap" dir="ltr">#'+escape(p.id)+"</span>"+'<button type="button" class="tw-cmp-btn'+(compareIds.includes(p.id)?" is-picked":"")+'" data-tw-compare="'+p.id+'" title="مقارنة مباشرة مع زميل في نفس الوظيفة">'+(compareIds.includes(p.id)?"✓ في المقارنة":"⚖ مقارنة")+"</button>"+"</div>"+'<div class="tw-best-line">'+escape(highlight(p,peers))+"</div>"+personWorkChart(p)+"</div>"+'<div class="tw-score-col">'+'<div class="tw-score-top"><b>'+(v?number(v):"—")+"</b>"+(share?'<span class="tw-share-pill">'+share+"</span>":"")+"</div>"+'<span class="tw-track"><i style="width:'+Math.min(100,100*v/high)+'%"></i></span>'+'<small>'+(sh?"+ "+number(sh)+" مشترك":unit+" فردي")+(rate?" · "+rate+"/يوم":"")+"</small>"+"</div>"+'<div class="tw-att-col">'+'<span><b>'+(p.attendance?number(p.attendance.days):"—")+"</b><small>يوم حضور</small></span>"+'<span><b>'+(p.attendance?hoursFormat(p.attendance.hours):"—")+"</b><small>ساعة</small></span>"+"</div>"+'<span class="tw-chevron" aria-hidden="true">'+(isOpen?"⌃":"⌄")+"</span>"+"</summary>"+(isOpen?renderPersonDossier(p,peers):"")+ "</details>";
    };
    const bySite = new Map();
    for (const person of others) {
      const location = siteLabel(person.site);
      if (!bySite.has(location)) bySite.set(location, []);
      bySite.get(location).push(person);
    }
    const cards = [...bySite].map(([location, people]) =>
      '<section class="tw-site-section">' +
        (leaders.length || bySite.size > 1 ? '<h5>' + escape(location) + '</h5>' : '') +
        '<div class="tw-cards-list">' + people.map(renderCard).join("") + '</div></section>'
    ).join("");
    const leading = leaders.length
      ? '<section class="tw-leaders" aria-label="المراكز الأولى في '+roleNames[job]+'"><h5>المراكز الأولى</h5><div class="tw-cards-list">'+leaders.map(renderCard).join("")+'</div></section>' : "";
    return '<section class="tw-role-section">' + headerHTML + leading + cards + '</section>';}).join("");const cmpHTML=(()=>{const picked=compareIds.map(id=>staff.find(p=>p.id===id)).filter(Boolean);if(!picked.length)return"";if(picked.length===1)return'<div class="tw-compare-bar"><span>⚖ تم اختيار <b>'+escape(picked[0].name)+'</b> — اختر شخصاً ثانياً بالضغط على «⚖ مقارنة» للمقارنة المباشرة.</span><button type="button" data-tw-compare-clear>إلغاء</button></div>';const[a,b]=picked,pa=pillarTotals(a),pb=pillarTotals(b);const row=(lbl,va,vb)=>{const wa=va>vb?" is-win":"",wb=vb>va?" is-win":"";return"<tr><td class=\"tw-c-v"+wa+"\">"+number(va)+"</td><th>"+lbl+"</th><td class=\"tw-c-v"+wb+"\">"+number(vb)+"</td></tr>";};return'<div class="tw-compare-panel"><div class="tw-compare-head"><strong>⚖ مقارنة مباشرة بين فردين</strong><button type="button" data-tw-compare-clear>إغلاق المقارنة ✕</button></div><table class="tw-compare-tbl"><thead><tr><th>'+escape(a.name)+" <small>("+escape(roleBadges[a.role]||"")+" · "+escape(siteLabel(a.site))+")</small></th><th>البند</th><th>"+escape(b.name)+" <small>("+escape(roleBadges[b.role]||"")+" · "+escape(siteLabel(b.site))+")</small></th></tr></thead><tbody>"+row("⭐ إجمالي الأعمال الفردية",pa.total,pb.total)+row("🧪 المعمل",pa.lab,pb.lab)+row("🩺 الكشف الدوري",pa.periodic,pb.periodic)+row("📋 المبادرات",pa.initiative,pb.initiative)+row("📝 الملاحظات · أعمال إضافية",pa.notes,pb.notes)+row("🤝 الأعمال المشتركة",pa.shared,pb.shared)+row("📅 أيام الحضور",a.attendance?.days||0,b.attendance?.days||0)+"</tbody></table></div>";})();ui.people.innerHTML=cmpHTML+(sections||'<p class="tw-blank">لا توجد أسماء مطابقة للبحث أو الفلاتر الحالية.</p>');const limitCheck=multiple?6:12;ui.more.hidden=Boolean(q)||(multiple?Object.keys(roleNames).every(job=>visible.filter(p=>D.family(p)===job).length<=limitCheck):visible.length<=limitCheck);ui.more.textContent=showAll?"اختصار القائمة":"عرض كل الأفراد ("+number(visible.length)+")";}function exportCSV(){if(!staff.length)return;const members=staff.filter(p=>role==="all"||D.family(p)===role).filter(p=>!site||p.site===site);const headers=["الوظيفة","المركز في الوظيفة","الرقم الوظيفي","الاسم","المقر","إجمالي الأعمال الفردية","الأعمال المشتركة","حصة الوظيفة %","المعمل (إجمالي)","تسليم أنبوبة FIT","استلام عينة FIT","سحب PSA","الكشف الدوري","المبادرات (مراجعة + مزمنة)","استبيانات جديدة","أعمال الملاحظات المؤكدة","أيام الحضور","ساعات العمل الفعلية","متوسط الإنجاز / يوم"];const rows=[headers];const sources=effective(),full=haveAllSources();for(const job of role==="all"?Object.keys(roleNames):[role]){const peers=members.filter(p=>D.family(p)===job);const roleTotal=peers.filter(canRank).reduce((s,p)=>s+score(p,"totalAll"),0)||1;for(const p of sortPeers(peers,metric)){const pt=pillarTotals(p);const rk=peerRankInfo(p,peers,metric);const days=p.attendance?.days??"";const hrs=p.attendance?.hours??"";const sourceMetric=(key,value)=>sources[key]?.available.includes(value)?score(p,value):"";
const labRead=D.labMetrics.every(metric=>sources.lab?.available.includes(metric));
const general=full?pt.total:"";
const avg=full&&p.attendance?.days?(pt.total/p.attendance.days).toFixed(2):"";rows.push([roleBadges[p.role]||roleNames[job],rk.supervisor?"إشراف":rk.rank||"—",p.id,p.name,siteLabel(p.site),general,full?pt.shared:"",!full||!canRank(p)?"":(pt.total/roleTotal*100).toFixed(1)+"%",labRead?pt.lab:"",sourceMetric("lab","fitTube"),sourceMetric("lab","fitSample"),sourceMetric("lab","psa"),sourceMetric("periodic",p.role==="doctor"?"doctor":"responsible"),sources.initiative?.available.includes("surveys")&&sources.initiative?.available.includes("chronic")?pt.initiative:"",sourceMetric("initiative","newSurvey"),hasAnyNotes()?pt.notes:"",days,hrs,avg]);}}const safeCell=v=>{const s=String(v??"");const guarded=/^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/.test(s)?"'"+s:s;return'"'+guarded.replace(/"/g,'""')+'"';};const csv="\ufeff"+rows.map(r=>r.map(safeCell).join(",")).join("\r\n");const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="تقييم_أعمال_الفريق_"+from+"_"+to+".csv";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);}function repaintPeople(){if(active()&&displayedGroup)paintPeople(displayedGroup.group,displayedGroup.scopeLabel);}function render(){if(!active()||!data)return;
  ui.confirmSummary.hidden = !Object.keys(data.unconfirmedAttendance || {}).length;
  const attendanceSummary = Object.values(data.attendance).some(entry => !entry.daily);
  const fullPeriod = from===D.start&&to===D.end;
  ui.summaryRange.hidden = fullPeriod||!attendanceSummary;
  ui.attendanceSource.hidden = !data.approvedAttendance||!fullPeriod;if(!model||model.data!==data||model.from!==from||model.to!==to||model.revision!==sourceRevision){staff=D.makePeriod({...data,notes:effectiveNotes()},effective(),from,to);model={data,from,to,revision:sourceRevision};}if(role!=="all"&&!staff.some(p=>D.family(p)===role))role=D.family(staff[0]);for(const button of ui.roles.querySelectorAll("button")){button.hidden=button.value!=="all"&&!staff.some(p=>D.family(p)===button.value);button.setAttribute("aria-pressed",String(role===button.value));}const members=staff.filter(p=>role==="all"||D.family(p)===role);paintSites(members);const group=members.filter(p=>!site||p.site===site);const scopeLabel=(roleNames[role]||"الفريق كله")+" · "+siteLabel(site);displayedGroup={group,scopeLabel};options();paintTracks(group);paintSourceStatus();stats(group);charts(group,scopeLabel);repaintPeople();ui.workTitle.textContent=track==="all"?"أعمال الفريق حسب الوظيفة والمقر":track==="notes"?"ترتيب الملاحظات · أعمال إضافية":"ترتيب "+sourceNames[track];ui.coverage.textContent=track==="all"?"الترتيب داخل كل وظيفة حسب الأعمال الفردية المسجّلة. افتح بطاقة أي زميل لعرض التوزيع الشهري والتفاصيل.":track==="lab"?labCoverage(group):track==="notes"?hasAnyNotes()?"عدد الأنشطة يحسب كل نشاط فردي مؤكد مرة من عمود الملاحظات في الكشف الدوري. اضغط على أي اسم لعرض تفاصيل الحالات ومراجع الصفوف.":"اضغط «تحديث الأعمال» لإعادة محاولة قراءة الملاحظات من سجل الكشف الدوري.":"الترتيب للفردي داخل كل وظيفة، وعدد الأعمال المشتركة والملف الشامل ظاهران بجانب كل اسم.";ui.periodLabel.textContent=dateText(from)+" – "+dateText(to);ui.content.hidden=false;ui.welcome.hidden=true;ui.refresh.hidden=false;if(ui.export)ui.export.hidden=false;}function setDates(a,b){if(!dateOK(a)||!dateOK(b)||a>b){ui.message.textContent="اختَر بداية ونهاية صحيحتين بين ١ يناير و٣٠ نوفمبر ٢٠٢٦، بحيث تسبق البداية النهاية أو تساويها.";return;}from=a;to=b;ui.from.value=from;ui.to.value=to;ui.message.textContent="";opened="";render();}function closePanel(){panel.hidden=true;region.removeAttribute("data-team-open");nav.setAttribute("aria-expanded","false");}function clear(){ui.confirmSummary.hidden=true;ui.summaryRange.hidden=true;ui.attendanceSource.hidden=true;controller?.abort();controller=null;retryAfterReconnect=false;selection++;data=null;live={};status={};staff=[];if(pendingPaint)cancelAnimationFrame(pendingPaint);pendingPaint=0;model=null;displayedGroup=null;from=D.start;to=D.end;role="all";track="all";metric="totalAll";sortBy="score";site="";opened="";showAll=false;compareIds=[];closePanel();ui.content.hidden=true;ui.welcome.hidden=false;ui.refresh.hidden=true;paintRefreshState();ui.sourceStatus.hidden=true;ui.sourceStatus.textContent="";if(ui.export)ui.export.hidden=true;for(const el of[ui.people,ui.sites,ui.stats,ui.trend,ui.roleChart,ui.metric])el.replaceChildren();for(const el of[ui.message,ui.rankScope,ui.trendScope,ui.chartScope,ui.coverage])el.textContent="";ui.periodLabel.textContent=dateText(from)+" – "+dateText(to);ui.file.value="";ui.search.value="";if(ui.sort)ui.sort.value="score";ui.from.value=from;ui.to.value=to;}function sync(){const id=session();if(id!==currentSession||!id&&data){clear();currentSession=id;}nav.hidden=!id;if(!id||!regional())closePanel();}nav.addEventListener("click",()=>{sync();if(!allowed()||!regional())return;region.setAttribute("data-team-open","1");panel.hidden=false;nav.setAttribute("aria-expanded","true");document.getElementById("twTitle").focus();if(data){render();requestActivityRefresh({onlyIncomplete:true});}});ui.back.addEventListener("click",()=>{closePanel();nav.focus();});ui.refresh.addEventListener("click",()=>requestActivityRefresh());
window.addEventListener("online",()=>{
  if(!active()||!data)return;
  if(controller)retryAfterReconnect=true;
  else requestActivityRefresh({onlyIncomplete:true});
});
ui.applySummary.addEventListener("click", () => {
  if (!active() || !data?.unconfirmedAttendance) return;
  data = {
    ...data,
    attendance: {...data.unconfirmedAttendance, ...data.attendance},
    unconfirmedAttendance: {}
  };
  setDates(D.start, D.end);
  ui.message.textContent = "تم اعتماد إجماليات الحضور والساعات للفترة الكاملة.";
});ui.export?.addEventListener("click",exportCSV);ui.file.addEventListener("change",async()=>{const file=ui.file.files[0];ui.file.value="";if(!file||!active())return;const seq=++selection,id=session();ui.message.textContent="جارٍ قراءة ملف الفريق…";try{if(file.size>16*1024*1024)throw Error();const pack=/\.xlsx$/i.test(file.name)?await readExcel(file):checkFile(JSON.parse(await file.text()));if(seq!==selection||session()!==id||!active())return;controller?.abort();controller=null;retryAfterReconnect=false;live={};status={};data=pack;opened="";site="";role="all";track="all";metric="totalAll";sortBy="score";showAll=false;compareIds=[];ui.search.value="";if(ui.sort)ui.sort.value="score";ui.message.textContent="";paintRefreshState();setDates(D.start,D.end);requestActivityRefresh();}catch{if(seq===selection&&active())ui.message.textContent="تعذرت قراءة الملف. استخدم Excel بصيغة ‎.xlsx‎ فيه صفحة «ملخص الموظفين» بعناوين الرقم الوظيفي واسم الموظف والوظيفة / الموقع، أو ملف التقييم بصيغة JSON.";}});ui.roles.addEventListener("click",e=>{const btn=e.target.closest("button");if(!active()||!btn)return;role=btn.value;site="";if(track==="periodic")metric=trackMetric();opened="";showAll=false;ui.search.value="";render();});ui.sites.addEventListener("click",e=>{const btn=e.target.closest("[data-site]");if(!active()||!btn)return;site=btn.dataset.site;opened="";showAll=false;render();});ui.tracks.addEventListener("click",e=>{const button=e.target.closest("button");if(!active()||!data||!button||track===button.value)return;track=button.value;metric=trackMetric();opened="";showAll=false;render();});ui.metric.addEventListener("change",()=>{metric=ui.metric.value;opened="";render();});ui.sort?.addEventListener("change",()=>{sortBy=ui.sort.value;opened="";repaintPeople();});ui.dates.addEventListener("submit",e=>{e.preventDefault();setDates(ui.from.value,ui.to.value);});ui.reset.addEventListener("click",()=>setDates(D.start,D.end));ui.trend.addEventListener("click",e=>{const m=e.target.closest("[data-month]")?.dataset.month;if(!active()||!m)return;const last=new Date(Date.UTC(2026,Number(m.slice(5)),0)).toISOString().slice(0,10);setDates(m+"-01"<from?from:m+"-01",last>to?to:last);});ui.search.addEventListener("input",()=>{opened="";repaintPeople();});ui.more.addEventListener("click",()=>{showAll=!showAll;repaintPeople();});ui.people.addEventListener("click",e=>{if(e.target.closest("[data-tw-compare-clear]")){e.preventDefault();e.stopPropagation();compareIds=[];repaintPeople();return;}const cmpBtn=e.target.closest("[data-tw-compare]");if(cmpBtn&&active()){e.preventDefault();e.stopPropagation();const id=cmpBtn.dataset.twCompare;if(compareIds.includes(id))compareIds=compareIds.filter(x=>x!==id);else compareIds=[...compareIds.slice(-1),id];repaintPeople();return;}const row=e.target.closest(".tw-person > summary")?.parentElement;if(!active()||!row)return;e.preventDefault();const id=row.dataset.id;opened=opened===id?"":id;repaintPeople();ui.people.querySelector('[data-id="'+id+'"] > summary')?.focus({preventScroll:true});});document.addEventListener("dashboardTabChanged",sync);window.OPMSessionModules.subscribe(sync);new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:["data-active-tab","data-active-initiative","data-checkups-open"]});new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:["data-el-auth-role","class"]});clear();sync();})();
