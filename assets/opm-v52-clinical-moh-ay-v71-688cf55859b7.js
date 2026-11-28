!function(){"use strict";
const e={cervix:"U",scope:"Z",lung:"AG",prostate:"AN",smoking:"AS"},
t=["A","U","Z","AG","AN","AS","AY"],
n=["الرقم القومى","موقف -عنق الرحم","موقف_منظار","موقف_اشعة مقطعية الرئة","موقف_تأكيد الأصابة بأورام البروستاتا","موقف_اقلاع عن التدخين","تاريخ الاستبيان"],
o=e=>String(e??"").normalize("NFKC").replace(/[\u200e\u200f\ufeff\u0640\u064b-\u065f]/g,"").replace(/\s+/g," ").trim(),
a=e=>o(e).replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/[-_\s]/g,""),
r=e=>{const t=typeof healthId==="function"?healthId(e?.nid??e?.nationalId??e?.["الرقم القومي"]??e?.["الرقم القومى"]):o(e?.nid??e?.nationalId??"").replace(/\D/g,"");return/^\d{14}$/.test(t)?t:""},
i=e=>window.__opmDate.parse(e,"dmy"),
s=(t,n)=>{if(!Object.hasOwn(e,n))return!1;const d=o(t?.[n]);return/^(?:جديد|جديدة)$|مطلوب/.test(d)&&!/رفض|رافض|غير مطلوب|ليس مطلوب|مش مطلوب/.test(d)&&!("scope"===n&&/تحويل/.test(d))},
meaningful=v=>{const s=o(v);return !!s&&!/^(?:—|-|–|0|null|undefined|none|n\/?a|not needed|not done|غير مطلوب|ليس مطلوب|مش مطلوب|لم يطلب|لا يحتاج|لا يوجد|غير مسجل)$/i.test(s)},
d={loaded:!1,loading:!1,error:"",at:0,attempt:0,rows:0,revision:0,index:new Map},
sv={loaded:!1,loading:!1,settled:!1,cached:!1,error:"",at:0,attempt:0,rows:0,revision:0,hash:"",byNid:new Map};
let c=null,sc=null,sr=null,idbPromise=null,l=!1;

const IDB_NAME="ELARABY_CLINICAL_MOH_SURVEYS_V1",IDB_STORE="kv",IDB_KEY="clinical-surveys-v1";
function openSurveyDb(){
  if(typeof indexedDB==="undefined")return Promise.resolve(null);
  return idbPromise||(idbPromise=new Promise((resolve,reject)=>{
    let settled=!1;
    const timer=setTimeout(()=>{settled=!0;resolve(null)},4000);
    try{
      const req=indexedDB.open(IDB_NAME,1);
      req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(IDB_STORE))req.result.createObjectStore(IDB_STORE)};
      req.onsuccess=()=>{clearTimeout(timer);if(settled)req.result.close();else{settled=!0;resolve(req.result)}};
      req.onerror=()=>{clearTimeout(timer);if(!settled){settled=!0;resolve(null)}};
      req.onblocked=()=>{clearTimeout(timer);if(!settled){settled=!0;resolve(null)}};
    }catch(_){clearTimeout(timer);resolve(null)}
  }));
}

function serializeSurveys(map){
  const out=[];
  for(const[nid,rec]of map.entries())out.push([nid,rec.latestScopeDate||"",rec.latestProstateDate||"",rec.surveys||[]]);
  return out;
}
function deserializeSurveys(entries){
  const map=new Map;
  if(!Array.isArray(entries))return map;
  for(const item of entries){
    if(!Array.isArray(item)||item.length<4)continue;
    map.set(item[0],{latestScopeDate:item[1]||"",latestProstateDate:item[2]||"",surveys:Array.isArray(item[3])?item[3]:[]});
  }
  return map;
}

async function persistSurveys(){
  try{
    const db=await openSurveyDb();
    if(!db)return;
    const payload={schema:1,hash:sv.hash||"",rows:sv.rows||0,savedAt:Date.now(),entries:serializeSurveys(sv.byNid)};
    await new Promise((resolve,reject)=>{
      const tx=db.transaction(IDB_STORE,"readwrite");
      tx.objectStore(IDB_STORE).put(payload,IDB_KEY);
      tx.oncomplete=resolve;
      tx.onerror=()=>reject(tx.error);
      tx.onabort=()=>reject(tx.error);
    });
  }catch(_){}
}

function restoreSurveys(){
  return sr||(sr=(async()=>{
    if(sv.loaded)return sv;
    try{
      const db=await openSurveyDb();
      if(!db)return sv;
      const saved=await new Promise((resolve)=>{
        try{
          const tx=db.transaction(IDB_STORE,"readonly");
          const req=tx.objectStore(IDB_STORE).get(IDB_KEY);
          req.onsuccess=()=>resolve(req.result||null);
          req.onerror=()=>resolve(null);
        }catch(_){resolve(null)}
      });
      if(saved&&saved.schema===1&&Array.isArray(saved.entries)&&!sv.loaded){
        sv.byNid=deserializeSurveys(saved.entries);
        sv.rows=Number(saved.rows||0);
        sv.hash=saved.hash||"";
        sv.loaded=!0;
        sv.cached=!0;
        sv.settled=!0;
        sv.at=Number(saved.savedAt||Date.now());
        sv.revision++;
        document.dispatchEvent(new CustomEvent("clinicalMohUpdated"));
        w();
      }
    }catch(_){}
    return sv;
  })());
}

function u(d){
  if("error"===d?.status||!d?.table||!Array.isArray(d.table.rows))throw Error("تعذر قراءة أعمدة الفحوصات الأصلية من MOH.");
  const c=d.table;
  if(c.cols?.length!==t.length||c.cols.some(((e,d)=>e.id!==t[d]||a(e.label)!==a(n[d]))))throw Error("أعمدة MOH لا تطابق A وU وZ وAG وAN وAS وAY؛ لم تُستبدل البيانات السابقة.");
  const l=new Map;let m=0,p=0;
  for(let n=0;n<c.rows.length;n++){
    const d=c.rows[n].c||[],_=r({nid:d[0]?.v});
    if(!_){p++;continue}
    const A=i(d[6]?.v)||i(d[6]?.f);
    for(const[c,p]of Object.entries(e)){
      const e=t.indexOf(p);
      if(!/^(جديد|جديدة)$/.test(o(d[e]?.v)))continue;
      m++;
      const b=_+"|"+c,v=l.get(b);
      A?v?.ambiguous?v.rows++:!v||A>=v.date?l.set(b,{date:A,column:p,rows:(v?.rows||0)+1,sourcePosition:n}):v.rows++:l.set(b,{date:"",ambiguous:!0,column:p,rows:(v?.rows||0)+1});
    }
  }
  return{index:l,count:m,invalidIdentity:p,rowCount:c.rows.length};
}

function buildSurveys(reply){
  if("error"===reply?.status||!reply?.table||!Array.isArray(reply.table.rows))throw Error("تعذر قراءة استبيانات MOH.");
  const table=reply.table;
  const expected=["A","I","M","O","S","Z","AN","AY"];
  if(!Array.isArray(table.cols)||table.cols.length!==expected.length||table.cols.some((col,idx)=>col.id!==expected[idx])){
    throw Error("أعمدة استبيانات MOH غير مطابقة.");
  }
  const byNid=new Map;
  for(let idx=0;idx<table.rows.length;idx++){
    const cells=table.rows[idx]?.c||[];
    const nid=r({nid:cells[0]?.v??cells[0]?.f});
    if(!nid)continue;
    const surveyDate=i(cells[7]?.v)||i(cells[7]?.f);
    if(!surveyDate)continue;
    const hasFit=meaningful(cells[1]?.v??cells[1]?.f)||meaningful(cells[2]?.v??cells[2]?.f);
    const hasPsa=meaningful(cells[3]?.v??cells[3]?.f)||meaningful(cells[4]?.v??cells[4]?.f);
    const hasScope=meaningful(cells[5]?.v??cells[5]?.f);
    const hasProstate=meaningful(cells[6]?.v??cells[6]?.f);
    let rec=byNid.get(nid);
    if(!rec){rec={surveys:[],latestScopeDate:"",latestProstateDate:""};byNid.set(nid,rec)}
    rec.surveys.push({date:surveyDate,hasFit,hasPsa,hasScope,hasProstate});
    if(hasScope&&(!rec.latestScopeDate||surveyDate>rec.latestScopeDate))rec.latestScopeDate=surveyDate;
    if(hasProstate&&(!rec.latestProstateDate||surveyDate>rec.latestProstateDate))rec.latestProstateDate=surveyDate;
  }
  for(const rec of byNid.values()){
    rec.surveys.sort((x,y)=>x.date.localeCompare(y.date));
  }
  return{byNid,rowCount:table.rows.length};
}

function w(){l||(l=!0,queueMicrotask((()=>{l=!1,"clinical"===document.body?.getAttribute("data-active-tab")&&window.__renderClinicalLocked?.()})))}

function loadSurveys(force=!1){
  if(sc)return sc;
  if(!force&&(sv.loaded&&!sv.cached||Date.now()-sv.attempt<3e4))return Promise.resolve(sv);
  sv.loading=!0,sv.error="",sv.attempt=Date.now();
  sc=(async()=>{
    let changed=!1;
    try{
      await restoreSurveys();
      const rawReply=await window.__opmReadGviz("https://docs.google.com/spreadsheets/d/1zUal4mM2_m9HKDkku0Efk_zKNbIK5QI65xHt2a3xHP8/gviz/tq?gid=129733076&headers=1&tq="+encodeURIComponent("select A,I,M,O,S,Z,AN,AY where AY is not null"),{priority:2});
      if(rawReply?.gw?.hash&&rawReply.gw.hash===sv.hash&&sv.loaded){
        sv.at=Date.now(),sv.cached=!1,sv.error="";
      }else{
        const built=buildSurveys(rawReply);
        sv.byNid=built.byNid,sv.rows=built.rowCount,sv.hash=rawReply?.gw?.hash||"",sv.loaded=!0,sv.cached=!1,sv.at=Date.now(),sv.revision++,changed=!0;
        persistSurveys();
      }
    }catch(err){
      sv.error=err?.message||"";
    }finally{
      sv.loading=!1,sv.settled=!0,sc=null;
      document.dispatchEvent(new CustomEvent("clinicalMohUpdated"));
      if(changed||!sv.loaded)w();
    }
    return sv;
  })();
  return sc;
}

function g(e=!1){
  loadSurveys(e).catch(()=>{});
  return c||(!e&&(d.loaded||Date.now()-d.attempt<3e4)?Promise.resolve(d):(d.loading=!0,d.error="",d.attempt=Date.now(),c=(async()=>{let changed=!0;try{const rawReply=await window.__opmReadGviz("https://docs.google.com/spreadsheets/d/1zUal4mM2_m9HKDkku0Efk_zKNbIK5QI65xHt2a3xHP8/gviz/tq?gid=129733076&headers=1&tq="+encodeURIComponent("select A,U,Z,AG,AN,AS,AY where U contains 'جديد' or Z contains 'جديد' or AG contains 'جديد' or AN contains 'جديد' or AS contains 'جديد'"),{priority:3});if(rawReply?.gw?.hash&&rawReply.gw.hash===d.hash&&d.loaded){changed=!1,d.at=Date.now(),d.error=""}else{const e=u(rawReply);d.index=e.index,d.rows=e.rowCount,d.hash=rawReply?.gw?.hash,d.loaded=!0,d.at=Date.now(),d.revision++}}catch(e){changed=!1,d.error=e.message||"تعذر قراءة تواريخ MOH."}finally{d.loading=!1,c=null,document.dispatchEvent(new CustomEvent("clinicalMohUpdated")),changed&&w()}return d})(),c));
}

function f(e,t){
  if(!s(e,t))return null;
  const n=r(e);
  if(!n)return{date:"",reason:"الرقم القومي غير مكتمل للمطابقة مع MOH"};
  if(!d.loaded)return{date:"",reason:d.error||"جارٍ قراءة تاريخ فتح الخدمة من MOH"};
  const c=d.index.get(n+"|"+t);
  return c?c.ambiguous?{date:"",reason:"يوجد صف «جديد» بدون تاريخ AY صالح؛ تعذر تحديد أحدث خدمة بأمان"}:{...c,reason:"MOH: آخر خدمة «جديد» في "+c.column+"، وتاريخ AY من نفس الصف"+(d.error?" · آخر قراءة ناجحة":"")}:{date:"",reason:"لا يوجد صف «جديد» مطابق لهذا الرقم القومي وهذا الفحص في MOH"};
}

function newerHealthySurvey(nidInput,service,fallbackExamDate){
  const nid=r(typeof nidInput==="object"?nidInput:{nid:nidInput});
  if(!nid||!sv.loaded)return null;
  const rec=sv.byNid.get(nid);
  if(!rec||!rec.surveys.length)return null;
  const fromNewIndex=d.index.get(nid+"|"+service)?.date||"";
  const fromSurveyIndex=service==="scope"?rec.latestScopeDate:service==="prostate"?rec.latestProstateDate:"";
  const mohExamDate=[fromNewIndex,fromSurveyIndex].filter(Boolean).sort().pop()||"";
  const refDate=mohExamDate||String(fallbackExamDate||"").trim();
  if(!refDate)return null;
  let newestHealthy=null;
  for(const item of rec.surveys){
    if(item.date<=refDate)continue;
    const sameService=service==="scope"?item.hasScope:item.hasProstate;
    if(!item.hasFit&&!item.hasPsa&&!sameService){
      newestHealthy=item;
    }
  }
  return newestHealthy?{date:newestHealthy.date,refDate,source:"MOH"}:null;
}

window.__clinicalServiceDateValue=(e,t)=>{const n=f(e,t);return n?n.date:window.__surveyDateValue(e,t)};
window.__clinicalServiceDateText=(e,t)=>{const n=f(e,t);return n?n.date?window.__opmDate.format(n.date):d.loading&&!d.loaded?"جارٍ التحميل…":d.loaded?"—":"تعذر تحميل التاريخ":window.__surveyDateText(e,t)};
window.__clinicalServiceDateInfo=(e,t)=>f(e,t)?.reason||window.__serviceDateInfo(e,t);
window.__clinicalMOH={
  load:g,
  loadSurveys,
  restoreSurveys,
  serializeSurveys,
  deserializeSurveys,
  confirmUnchanged:()=>{if(d.loaded&&!d.loading)d.error=""},
  ensure:()=>g(!1),
  statusHTML:function(){return'<button type="button" id="clinicalDatesRefresh" class="cl180-refresh-btn" ' +(d.loading?"disabled":"")+' data-loading="'+(d.loading?"1":"0")+'" aria-busy="'+(d.loading?"true":"false")+'"><span class="cl180-refresh-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"></path><path d="M21 3v6h-6"></path></svg></span><span>تحديث التواريخ</span></button>'},
  build:u,
  buildSurveys,
  newerHealthySurvey,
  surveyRevision:()=>sv.revision,
  requested:s,
  info:()=>({loaded:d.loaded,loading:d.loading,error:d.error,at:d.at,rows:d.rows,revision:d.revision,surveysLoaded:sv.loaded,surveysLoading:sv.loading,surveysSettled:sv.settled,surveyRevision:sv.revision})
};
restoreSurveys();
document.addEventListener("click",(e=>{e.target.closest?.("#clinicalDatesRefresh")&&(g(!0),w())}));
document.addEventListener("dashboardTabChanged",(e=>{"clinical"===e.detail?.tab&&g(!1)}));
document.addEventListener("dataUpdated",(()=>{w()}));
}();
