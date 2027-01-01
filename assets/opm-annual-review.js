// The 2027 edition keeps its annual eligibility and approved laboratory feed.
(function (g) {
  "use strict";
  let key,
    cache,
    packet,
    ticket = 0,
    requested = "",
    pending = false,
    failed = false,
    controller, observedAt=0, lastGood=0, packetOwner="";
  const clock=new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Cairo"});
  const sameDay=ms=>!!ms && clock.format(new Date(ms))===clock.format(new Date());
  const sid = () => document.documentElement.dataset.elAuthRole==="admin" &&
    !document.documentElement.matches(".opm-opening,.el-auth-locked") && g.__opmAuthSid?.() || "";
  function cancel() {
    controller?.abort();controller=null;
    if (pending) { ticket++;pending=false;requested=""; }
  }
  function reset() {
    cancel();observedAt=lastGood=0;packetOwner="";
    key = cache = packet = null;
    ticket++;
    pending = failed = false;
    requested = "";
  }
  // Incoming packets are JSON. Retain the verified object only for identical
  // content, including flags, version information and every lab field.
  function equalValue(a,b){
    if(a===b)return true;
    if(!a||!b||typeof a!=="object"||typeof b!=="object"||Array.isArray(a)!==Array.isArray(b))return false;
    if(Array.isArray(a)){
      if(a.length!==b.length)return false;
      for(let i=0;i<a.length;i++)if(!equalValue(a[i],b[i]))return false;
      return true;
    }
    const keys=Object.keys(a);
    return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&equalValue(a[k],b[k]));
  }
  async function identical(a,b,run){
    if(!a||Object.keys(a).length!==Object.keys(b).length)return false;
    let until=performance.now()+6;
    for(const k of Object.keys(a)){
      if(!Object.hasOwn(b,k))return false;
      const x=a[k],y=b[k];
      if(x===y)continue;
      if(!Array.isArray(x)){if(!equalValue(x,y))return false;continue;}
      if(!Array.isArray(y)||x.length!==y.length)return false;
      for(let i=0;i<x.length;i++){
        if(!equalValue(x[i],y[i]))return false;
        if((i&127)===127&&performance.now()>until){
          await new Promise(r=>setTimeout(r,0));
          if(run!==ticket)return false;
          until=performance.now()+6;
        }
      }
    }
    return true;
  }
  function load(force = false) {
    const user = sid();
    if (!user || (pending && requested===user)) return;
    if (!force && requested===user && sameDay(observedAt) && Date.now()-observedAt<(failed?60000:300000)) return;
    cancel();
    controller=new AbortController();
    if(packetOwner!==user||!sameDay(lastGood))packet=key=cache=null;
    requested = user;
    pending = true;
    const run = ++ticket;
    g.OPM27.call("labView", { year: 2027, region: "all" }, controller.signal)
      .then(async (x) => {
        if (run !== ticket || sid() !== user) return;
        if (
          x.year !== 2027 ||
          !Array.isArray(x.labs) ||
          !Array.isArray(x.rows) ||
          x.available===false || x.source!==(x.emergency===true?"sync excel":"sync excel 2027")
        )
          throw Error("source");
        // A partial refresh cannot supersede a complete packet from the
        // same account and Cairo day. Keep its original timestamp on failure.
        if ((x.incomplete || x.labAvailable===false) && packet && packetOwner===user &&
            sameDay(lastGood) && !packet.incomplete && packet.labAvailable!==false)
          throw Error("incomplete annual refresh");
        const previous=packet;
        const reuse=packetOwner===user&&sameDay(lastGood)&&await identical(previous,x,run);
        if(run!==ticket||sid()!==user)return;
        if(!reuse||packet!==previous||!sameDay(lastGood))packet=x;
        packetOwner=user;lastGood=Date.now();
        failed = false;
      })
      .catch(() => {
        if (run === ticket) {
          failed = true;
          if(packetOwner!==user||!sameDay(lastGood))packet=null;
        }
      })
      .finally(() => {
        if (run !== ticket || sid() !== user) return;
        pending = false;
        controller=null;
        observedAt=Date.now();
        if(cache&&cache.input.snapshot?.key===packet)cache.lastGood=lastGood;
        g.renderDailyRegionalData?.();
        document.dispatchEvent(new Event("opmLabSnapshotUpdated"));
      });
  }
  let employeeRevision=0;
  // Match every employee identity revision in the canonical ledger.
  for(const event of ["opmEmployeeIdentityReady","lookupUpdated","referenceWorkforceUpdated"])
    document.addEventListener(event,()=>{employeeRevision++;cache=null;});
  function adapt(facts) {
    const owner=sid();
    if(!owner||((packet||packetOwner)&&(owner!==packetOwner||!sameDay(lastGood)))){
      packet=key=cache=null;
      lastGood=0;packetOwner="";
    }
    const source = facts.input.sources || {},
      period = source.periodic,
      book = source.bookings?.periodic,
      town = g.__singleTown?.() ? g.__banhaQalyoubSubFilter : "";
    // Reuse only an unchanged, session-owned annual input.
    const sig=[facts,period,book,packet,town,owner,g.__regionBasis,g.__opmReferenceRevision,g.__dashboardRegion,
      employeeRevision,g.__dataRevision,g.__REFERENCE_WORKFORCE__?.length,g.__banhaQalyoubSubFilter,
      clock.format(new Date()),g.__opmLabExecutive?.annualRegionalLedger,g.__mohLab?.parseAnnual,
      packet?.rows,packet?.rows?.length,packet?.labs,packet?.labs?.length,packet?.incomplete,packet?.labAvailable,
      packet?.rowFlags,packet?.rowFlags?.length,packet?.available,packet?.source,packet?.headers,
      period?.ready,book?.available,book?.clinic,source.bookings?.initiative,source.initiative?.ready];
    const unchanged=cache&&key.every((x,i)=>x===sig[i]);
    if(unchanged && (!packet || cache.canonicalLab)){
      cache.annualFailed=failed || !!packet?.incomplete || packet?.labAvailable===false;
      return cache;
    }
    let canonical=null;
    try{canonical=packet?g.__opmLabExecutive?.annualRegionalLedger?.(packet):null;}catch(error){canonical=null;}
    if(!packet||canonical?.key!==packet||!Array.isArray(canonical.entries))canonical=null;
    // A late producer can still become ready on this same packet. While it
    // stays unavailable, preserve the identity needed by the async build fence.
    if(unchanged && !canonical) return cache;
    const eligible = Number(source.year) === 2027 && !!period?.ready;
    const clinic=book?.clinic?.version===2 && book.clinic.unit==="person-day" && Array.isArray(book.clinic.rows) && Array.isArray(book.clinic.summary) ? book.clinic : null;
    const byUser = !!book?.available && eligible && !!clinic;
    const initiativeBook=source.bookings?.initiative;
    const initiativeReady=!!initiativeBook?.available && !!source.initiative?.ready && Array.isArray(initiativeBook.rows);
    const labReady=!!packet && packet.labAvailable!==false;
    const oursReady=!!packet && !packet.incomplete;
    const events = facts.events.filter(
      (e) => e.date?.startsWith("2027-") && !["periodicBooking", "repeat", "initiativeBooking", "lab"].includes(e.kind),
    );
    const places = {
      قويسنا: ["قويسنا", ""],
      بنها: ["بنها_قليوب", "banha"],
      قليوب: ["بنها_قليوب", "qalyoub"],
    };
    function add(groups,types){
      for(const row of groups){
        const info=places[row.area];
        if(!info || (town && info[1] && town!==info[1]) || !row.day.startsWith("2027-"))continue;
        for(const kind of types){
          const count=row[kind];
          if(!Number.isSafeInteger(count)||count<1||row.invalid?.includes(kind))continue;
          events.push({kind:kind==="repeat"?kind:kind+"Booking",date:row.day,region:info[0],
            key:[row.day,kind,row.area].join("|"),count});
        }
      }
    }
    if(byUser)add(clinic.rows,["periodic","repeat"]);
    if(initiativeReady)add(initiativeBook.rows,["initiative"]);
    // The overview uses the very same clinic ledger as the detailed view.

  function clinicPeriod(from,to,region){return summarize(byUser?clinic:null,from,to,region,town);}
  function summarize(view,from,to,region,filter) {
    const result={periodicTotal:null,periodicBooking:null,repeat:null};
    const area=region==="بنها_قليوب"&&filter?(filter==="banha"?"بنها":"قليوب"):region;
    if(!view||view.version!==2||!area||from>to)return result;
    const rows=(area==="all"||area==="بنها_قليوب"?view.summary:view.rows)
      .filter(r=>r.area===area&&r.day>=from&&r.day<=to);
    if(!rows.length)return result;
    const sum=k=>rows.some(r=>r.invalid.includes(k))?null:rows.reduce((n,r)=>n+r[k],0);
    return {periodicBooking:sum("periodic"),repeat:sum("repeat"),
      periodicTotal:rows.every(r=>r.split)?rows.reduce((n,r)=>n+r.split[0]+r.split[1]+r.split[2],0):null};
  }


    function initiativePeriod(first,last,region){
      if(!initiativeReady||!["all","قويسنا","بنها_قليوب"].includes(region))return null;
      let count=0;
      for(const event of events)if(event.kind==="initiativeBooking" && event.date>=first && event.date<=last &&
        (region==="all"||event.region===region))count+=event.count;
      return count;
    }
    const audit = [],
      labs = [],
      ours = [],
      sync = [];
    const clean = (v) =>
      String(v ?? "")
        .trim()
        .toLowerCase()
        .replace(/ة/g, "ه")
        .replace(/[إأآ]/g, "ا");
    const areas=new WeakMap();
    const resolved = (r) => {
      if(areas.has(r))return areas.get(r);
      const x = facts.resolveExcelRow(r);
      const area=x?.region && x.region !== "unknown" ? x : facts.resolve(r, "reference");
      areas.set(r,area);
      return area;
    };
    for (const [i,r] of (packet?.rows || []).entries()) {
      if (!r[11]?.startsWith("2027-")) continue;
      const flags=packet.rowFlags?.[i];
      const fit = Number.isInteger(flags) ? !!(flags & 1) : !/تسليم.*(?:كاب|كوب|كب)/.test(clean(r[7])) && /^(نعم|yes|تم استلام انبوبه العينه)$/.test(clean(r[8]));
      const psa = Number.isInteger(flags) ? !!(flags & 2) : /^(تم سحب العينه|تم سحب عينه|done)$/.test(clean(r[9]));
      const item = {
        sap: r[1],
        nid: r[3],
        date: r[11],
        workplace: r[13],
        clinicOfficer: r[12],
        tubeValue: fit ? "نعم" : "",
        psaValue: psa ? "تم سحب العينه" : "",
        fitStage: fit ? "done" : "",
        psaStage: psa ? "drawn" : "",
      };
      audit.push(item);
      for (const type of ["FIT", "PSA"])
        if (type === "FIT" ? fit : psa) {
          const x = { ...item, type, key:r[type==="FIT"?14:15]||"", stage: type === "FIT" ? "done" : "drawn" };
          sync.push(x);
          ours.push({ excel: x });
        }
    }
    for (const r of packet?.labs || []) {
      if (!r.execDate?.startsWith("2027-") || !["FIT", "PSA"].includes(r.type) || !(r.sap || r.nid)) continue;
      if (r.registered===false) continue;
      if (r.registered===true) {
        labs.push({ ...r, date:r.execDate });
        continue;
      }
      const status = clean(r.status),
        approved =
          /^(?:تم (?:اعتماد|اصدار|نشر) (?:النتيجه|نتيجه التحليل)|result (?:approved|published)|approved)$/.test(
            status,
          );
      if (
        !approved &&
        !(
          r.type === "FIT"
            ? /^(تم استلام انبوبه العينه|تم استلام العينه|sample received)$/
            : /^(جاري التنفيذ|تم سحب العينه|in progress)$/
        ).test(status)
      )
        continue;
      // Area lookup is needed only when a consumer asks for it via resolveExcelRow.
      labs.push({ ...r, date: r.execDate });
    }
    for(const [i,entry] of (canonical?.indicatorEntries||[]).entries())if(entry.lab && (!town || entry.region!=="بنها_قليوب"||entry.town===town)){
      events.push({kind:"lab",date:entry.date,region:entry.region,key:"canonical:"+i,type:entry.type});
    }
    const identity = (r) => [r.type, r.sap || "", r.nid || "", r.date,r.key||""].join("|");
    const byId=new Map();
    for(const lab of labs){
      const k=identity(lab);
      byId.set(k,byId.has(k)||lab.conflict?null:lab);
    }
    for (const row of ours) row.lab = byId.get(identity(row.excel));
    const snapshot = packet
      ? {
          labs,
          events: sync,
          audit: packet.incomplete ? null : audit,
          info: { fresh: !packet.incomplete, lab: { loaded: labReady } },
          key: packet,
        }
      : null;
    const input = {
      ...facts.input,
      snapshot,
      sources: { ...source, periodic: { ...period, ready: eligible, byUser, bookings: undefined } },
    };
    key = sig;
    cache = {
      ...facts,
      events,
      input,
      dates: events.map(({ date, region }) => ({ date, region })),
      reports: new Map(),
      ready: { ...facts.ready, periodic: eligible, booking:byUser, initiativeBooking:initiativeReady, lab: !!canonical, ours: !!canonical },
      resolveExcelRow: resolved,
      annualRows: ours, canonicalLab:canonical?.key===packet?canonical:null,
      annual: true,
      clinicPeriod,initiativePeriod,
      clinic: byUser ? clinic : null,
      bookedOn: "B · Date Perf.",
      lastGood,
      annualSource: packet?.source,
      annualFailed: failed || (!!packet&&!canonical) || packet?.incomplete || packet?.labAvailable===false,
    };
    return cache;
  }
  document.addEventListener("elAuthStateChanged",event=>{if(event.detail?.locked)reset();});
  g.OPMYearReview = {
    load,
    cancel,
    reset,
    adapt,
    get lastGood(){return lastGood;},
    get pending() {return pending;},
    get labSource() {
      return packet?.source || "sync excel 2027";
    },
  };
})(window);
