/* OPM 2027. Pure rules shared by the site and offline tests. */
(function (root) {
  "use strict";
  const digits = (v) => {
    const text=String(v ?? "");
    return /[٠-٩۰-۹]/.test(text)?text.replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15)):text;
  };
  const norm = (v) =>
    digits(v)
      .normalize("NFKC")
      .replace(/[أإآ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/[\u064b-\u065f\u0670ـ\u200b-\u200f\ufeff]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  const grade = (v) =>
    norm(v)
      .replace(/[\s_-]/g, "")
      .toUpperCase();
  const jobs = new Set(
    "عامل خدمات|صيدلي|أخصائي|سفرجي|سائق جراج|طباخ|عامل إنتاج|مدخل بيانات|مساعد عد اداري|مساعد صيدلي|مشرف إنتاج|موظف استقبال|موظف افتراضي"
      .split("|")
      .map(norm),
  );
  function except(row, level = row.org || row.org_depth || row.orgDepth) {
    if (!["N2","N3"].includes(grade(level))) return false;
    const title = norm(row.jobAr || row.job_ar || row.job || row["الوظيفة"]);
    return jobs.has(title) || title.startsWith("فني");
  }
  function blocked(row, selected, key = row.org || row.org_depth || row.orgDepth) {
    const level = grade(key);
    if ((level==="N2" || level==="N3") && except(row, key)) return false;
    return !!(selected?.has(key) || (/^N[123]$/.test(level) && [...(selected || [])].some((s) => grade(s) === level)));
  }
  function primary(name) {
    const b = norm(name)
      .replace(/^ال?مبني\s+|^مبني\s+/, "")
      .replace(/[\s_-]+/g, "");
    if (["الغساله", "الغسالهالفندق", "الغسالهb"].includes(b)) return "laundry";
    if (["بلاستيكالهندسيه", "تجميعاللوحات", "تجاميعاللوحات"].includes(b)) return "panels";
    if (["التكييف", "بلاستيكالتكييف"].includes(b)) return "ac";
    if (b === "السخان") return "heater";
    return "";
  }
  // First reserve seats for each clinic's own buildings, then use listed alternatives.
  function allocate(records, clinics, balance, manual) {
    const wait = [],
      remaining = [];
    const room = (slot) => slot?.active && (slot.capacity === null || slot.people.length < slot.capacity);
    for (const p of records) {
      const id = primary(p.buildingName) || p.matchedClinics[0];
      const slot = clinics.get(id);
      if (!p.matchedClinics.includes(id) || !room(slot)) {
        wait.push(p);
        continue;
      }
      slot.people.push(p);
    }
    for (const slot of clinics.values()) slot.baseCount = slot.people.length;
    for (const p of wait) {
      const choices = p.matchedClinics.map((id) => clinics.get(id)).filter(room);
      if (balance) choices.sort((a, b) => a.people.length - b.people.length);
      if (!choices.length) {
        p.routeReason = p.isMatched ? "لا توجد سعة في العيادات المسموح بها" : "المبنى غير مطابق للقائمة";
        remaining.push(p);
        continue;
      }
      p.routeType = "shared";
      p.routeReason = "العيادة الأساسية مغلقة أو مكتملة";
      choices[0].people.push(p);
    }
    // A manual move must respect both the map and capacity. Primary rows stay put.
    for (const tr of manual || []) {
      const src = clinics.get(tr.from),
        dst = clinics.get(tr.to);
      let count = Math.floor(Number(tr.count));
      if (!src?.active || src === dst || !room(dst)) continue;
      for (let k = src.people.length - 1; k >= 0 && count > 0 && room(dst); k--) {
        const p = src.people[k];
        if (!p.matchedClinics.includes(tr.to) || p.routeType === "primary") continue;
        src.people.splice(k, 1);
        dst.people.push(p);
        src.movedOut++;
        dst.movedIn++;
        count--;
      }
    }
    return remaining;
  }
  const id = (x) => digits(x).trim().replace(/\.0+$/, "");
  const sap = (x) => id(x).replace(/^0+(?=\d)/, "");
  const isoYear = (x) => Number(digits(x).match(/(?:^|\D)(20\d\d)(?:\D|$)/)?.[1] || 0);
  function orderDay(value) {
    const d=digits(value).trim();
    if(!d)return "";
    if(/^\d{5}(?:\.\d+)?$/.test(d) && +d>=36000 && +d<73000)
      return new Date(Date.UTC(1899,11,30)+Math.floor(+d)*86400000).toISOString().slice(0,10);
    let day=d.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:$|[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d\d:\d\d)?$)/);
    if(!day){
      const parts=d.match(/^(\d\d?)[./-](\d\d?)[./-](20\d\d)$/);
      if(!parts || (+parts[1]<=12 && +parts[2]<=12 && +parts[1]!==+parts[2]))return "";
      day=+parts[1]>12 ? [d,parts[3],parts[2],parts[1]] : [d,parts[3],parts[1],parts[2]];
    }
    const [,y,m,x]=day,dt=new Date(Date.UTC(+y,+m-1,+x));
    if(dt.getUTCFullYear()!==+y||dt.getUTCMonth()!==m-1||dt.getUTCDate()!==+x)return "";
    if(/(?:Z|[+-]\d\d:\d\d)$/.test(d)){
      const at=new Date(d);return Number.isFinite(at.getTime())?cairo(at):"";
    }
    return dt.toISOString().slice(0,10);
  }
  const validKey = value => /^(?:0+|[-—]+|null|undefined|none|n\/?a|غير متاح)$/i.test(id(value)) ? "" : id(value);
  function sameOwner(req,e) {
    const a=sap(e.sap),b=id(e.nid);
    return !!((req.sap && req.sap===a || req.nid && req.nid===b) &&
       !(req.sap && a && req.sap!==a || req.nid && b && req.nid!==b));
  }
  // Compile the two source schemas once. A generic identifier cannot
  // override the specific referral of the other analysis.
  function orderFields(type) {
    const k=type.toLowerCase();
    const keys=[k+"RequestId",k+"ReferralId",type+" Request ID",type+" Referral ID","رقم طلب "+type,"رقم إحالة "+type];
    const dates=[k+"RequestDate",k+"ReferralDate",type+" Request Date",type+" Referral Date","تاريخ طلب "+type,"تاريخ إحالة "+type];
    const years=[k+"RequestYear",k+"RequiredYear",type+" Request Year","سنة طلب "+type];
    return {keys,dates,years,
      generalId:["requestId","referralId","Request ID","Referral ID","رقم الطلب","رقم الإحالة","معرف الطلب","معرّف الفحص"],
      generalDate:[k+"RequiredDate","requestDate","Request Date","تاريخ الطلب","referralDate","Referral Date","تاريخ الإحالة","serviceOpenDate","تاريخ فتح الخدمة"],
      generalYear:["Request Year","requestYear","سنة الطلب","targetYear","requiredYear","analysisYear","testRequiredYear","سنة الاستحقاق","سنة المستهدف"]};
  }
  const columns={FIT:orderFields("FIT"),PSA:orderFields("PSA")};
  function request(row,type) {
    const fields=columns[type];
    let conflict=false;
    function take(names,fallback,convert) {
      let chosen="";
      for(const k of names) {
        if(row[k]==null || row[k]==="")continue;
        const raw=id(row[k]);if(!raw)continue;
        const normalized=convert(raw);
        if(!normalized || chosen && chosen!==normalized)conflict=true;
        if(!chosen)chosen=normalized;
      }
      if(chosen)return chosen;
      for(const k of fallback) {
        if(row[k]==null||row[k]==="")continue;
        const raw=id(row[k]);if(!raw)continue;
        const v=convert(raw);
        if(!v)conflict=true;
        return v;
      }
      return "";
    }
    const key=take(fields.keys,fields.generalId,validKey);
    const date=take(fields.dates,fields.generalDate,orderDay);
    const y=take(fields.years,fields.generalYear,v=>/^20[0-9]{2}$/.test(v)?+v:0);
    const year=y || (date?Number(date.slice(0,4)):0);
    if(date && year!==Number(date.slice(0,4)))conflict=true;
    return {type,key,year,date,conflict,sap:sap(row.sap||row.SAP),nid:id(row.nid||row.nationalId)};
  }
  function match(req,events) {
    const review={state:"review",closed:false}, open={state:"open",closed:false};
    if(!req.year || !req.key || req.conflict || !(req.sap || req.nid))return review;
    let uncertain=false, hit=null, result=null;
    for(const e of events){
      if(e.type!==req.type)continue;
      if(e.registered!==true){
        if(e.conflict && (req.key===e.key||(!e.key&&sameOwner(req,e))))return review;
        continue;
      }
      const key=validKey(e.key);
      if(key && key!==req.key)continue;
      const when=e.date ? orderDay(e.date) : "";
      const y=Number(e.year || isoYear(when));
      if(e.date && !when || !y || when && y!==isoYear(when)) {uncertain=true;continue;}
      if(y<req.year || when && req.date && when<req.date)continue;
      if(!key){
        if((req.sap && sap(e.sap)===req.sap || req.nid && id(e.nid)===req.nid))uncertain=true;
        continue;
      }
      if(e.conflict || !sameOwner(req,e))return review;
      if(e.requestDate && (!orderDay(e.requestDate) || (when && orderDay(e.requestDate)>when) ||
         e.requestYear && isoYear(orderDay(e.requestDate))!==Number(e.requestYear)))return review;
      const explicit=Number(e.requestYear || isoYear(e.requestDate));
      if(explicit && explicit!==req.year || e.requestDate && req.date && orderDay(e.requestDate)!==req.date){
        if(!req.reused)uncertain=true;
        continue;
      }
      // A registration entirely before the next order can identify the first
      // occurrence. Never use this shortcut for a later occurrence of the id.
      const preReuse=req.firstOnly && when && req.nextOrder && when<req.nextOrder;
      if(req.reused && !preReuse && !(e.requestDate && req.date && orderDay(e.requestDate)===req.date ||
         explicit===req.year && !req.sameYearReuse)) {uncertain=true;continue;}
      if(y>req.year && !when && !explicit){uncertain=true;continue;}
      if(!hit || when && when<hit)hit=when||String(y);
      if(e.hasResult && e.resultDate && orderDay(e.resultDate)>=when)result=e;
    }
    return hit ? {state:"matched",closed:true,registeredAt:hit,resultDate:result?.resultDate||""}
      : uncertain ? review : open;
  }
  let byKey = new Map(),
    loaded = false,
    revision = 0;
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  function updateEvents(events, ok = true) {
    byKey = new Map();
    for (const e of events)
      for (const k of [e.sap && "s" + sap(e.sap), e.nid && "n" + id(e.nid), e.key && "k" + e.key].filter(Boolean)) {
        if (!byKey.has(k)) byKey.set(k, []);
        byKey.get(k).push(e);
      }
    loaded = ok;
    revision++;
  }
  function resolve(rows,type,prior,legacy=()=>null) {
    if(!rows.length)return null;
    let entries;
    if(rows.length===1)entries=[{row:rows[0],req:request(rows[0],type)}];
    else {
    const unique=new Map(),keys=new Map();
    for(const row of rows) {
      const req=request(row,type);
      const signature=JSON.stringify([req.key,req.year,req.date]);
      const seen=unique.get(signature);
      if(seen){
        if(!sameOwner(seen.req,req)||req.conflict)seen.req.conflict=true;
        continue;
      }
      if(req.key){
        const old=keys.get(req.key)||[];
        for(const p of old){
          req.reused=p.reused=true;
          if(p.year===req.year)req.sameYearReuse=p.sameYearReuse=true;
        }
        old.push(req);keys.set(req.key,old);
      }
      unique.set(signature,{req,row});
    }
    for(const list of keys.values()){
      if(list.length<2 || !list.every(x=>x.date && !x.conflict && sameOwner(x,list[0])))continue;
      list.sort((a,b)=>a.date.localeCompare(b.date));
      if(list[0].date<list[1].date){list[0].firstOnly=true;list[0].nextOrder=list[1].date;}
    }
    entries=unique.values();
    }
    const orders=[];
    for(const {req,row} of entries){
      const relevant=new Set();
      for(const ix of [req.sap&&"s"+req.sap,req.nid&&"n"+req.nid,req.key&&"k"+req.key])
        if(ix)for(const ev of byKey.get(ix)||[])relevant.add(ev);
      const found=loaded?match(req,relevant):{state:"review"};
      let status=found.closed ? {state:"registered",code:"order_registered",source:"متابعة تسجيل المعمل",
        label:"تسجيل الطلب المطابق",closed:true,registeredAt:found.registeredAt,resultDate:found.resultDate} : null;
      const reason=!status && !req.conflict && legacy(row,req);
      if(reason && ["ministry_fit","legacy_refused","google_not_insured"].includes(reason.code))status=reason;
      if(!status){
        const review=found.state==="review";
        status={state:"pending",code:review?"order_review":"order_open",source:"طلب التحليل",
          label:!loaded?"لم يكتمل تحميل سجل التسجيل":review?"ربط الطلب غير محسوم":"طلب مفتوح",closed:false};
      }
      orders.push({row,req,...status});
    }
    const unresolved=orders.some(x=>x.code==="order_review");
    const current=orders.find(x=>x.code==="order_review") || orders.find(x=>!x.closed) ||
      orders.find(x=>x.code==="order_registered") || orders[0];
    const {row,req,...decision}=current;
    return {...decision,orders,unresolved,orderScoped:true,requiredYear:req.year,eligible:true,
      allReasons:orders.map(x=>x.label)};
  }
  function cairo(now = new Date()) {
    const parts = formatter.formatToParts(now);
    const v = Object.fromEntries(parts.map((t) => [t.type, t.value]));
    return [v.year, v.month, v.day].join("-");
  }
  const api = Object.freeze({
    digits,
    norm,
    grade,
    except,
    blocked,
    primary,
    allocate,
    request,
    orderDay,
    sameOwner,
    get loaded(){return loaded;},
    match,
    resolve,
    updateEvents,
    get revision() {
      return revision;
    },
    cairo,
  });
  root.OPM27Rules = api;
  if (typeof module === "object") module.exports = api;
})(globalThis);
