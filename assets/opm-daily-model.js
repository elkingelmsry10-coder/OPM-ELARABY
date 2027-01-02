// Numbers are reconciled by work day and service area. No patient records leave this layer.
(() => {
  "use strict";
  const Q = "قويسنا",
    B = "بنها_قليوب",
    areas = [Q, B];
  const labels = { [Q]: Q, [B]: "بنها وقليوب" };
  const measures = [
    ["survey", "الاستبيانات المنفذة", "استبيانات جديدة من العمود F في المبادرات", "master", "initiative"],
    ["fit", "استلام عينة FIT", "المطابق مع المعمل من تسجيلاتنا المؤكدة في العمود H", "lab", "lab"],
    ["psa", "سحب عينة PSA", "المطابق مع المعمل من تسجيلاتنا المؤكدة في العمود I", "lab", "lab"],
    ["periodic", "حجز دوري", "P1 + P2 من العمودين G وH", "periodic", "periodic"],
    ["repeat", "التردد", "Consulation من العمود J", "periodic", "periodic"],
    ["initiative", "حجز المبادرة", "مبادرة الأمراض المزمنة من العمود M", "initiative", "initiative"],
  ];
  const fields = ["survey", "fit", "psa", "p1", "p2", "periodic", "repeat", "initiative"];
  const measureByKey = new Map(measures.map(item => [item[0],item]));
  const blank = () => ({survey:0,fit:0,psa:0,p1:0,p2:0,periodic:0,repeat:0,initiative:0});
  const clean = (v) =>
    String(v ?? "")
      .normalize("NFKC")
      .toLowerCase()
      .replace(/[\u200b-\u200f\u061c\u064b-\u065f\ufeffـ]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي")
      .replace(/\s+/g, " ")
      .trim();
  const aliases = new Map(
    Object.entries({
      ثناء: "رامي",
      علا: "هشام",
      rami: "رامي",
      ramy: "رامي",
      hesham: "هشام",
      hisham: "هشام",
      esraa: "اسراء",
      israa: "اسراء",
      samar: "سمر",
      seham: "سهام",
      siham: "سهام",
      akram: "اكرم",
      fotouh: "فتوح",
      fotoh: "فتوح",
      neveen: "نيفين",
      nevin: "نيفين",
      abeer: "عبير",
      feryal: "فريال",
      ferial: "فريال",
    }),
  );
  const loc = (value) => {
    const name = clean(value);
    if (/^(قويسنا|قويسنه|quesna|qwisna)$/.test(name)) return [Q, ""];
    if (/^(بنها|banha|benha)$/.test(name)) return [B, "banha"];
    if (/^(قليوب|قاليوب|qalyoub|qalyub)$/.test(name)) return [B, "qalyoub"];
    return ["unknown", ""];
  };
  function lookup(people) {
    const index = new Map();
    for (const person of people) {
      const name = clean(person.name);
      for (const key of [name, name.split(" ")[0], String(person.id)]) {
        index.set(key, index.has(key) && index.get(key) !== person.id ? null : person.id);
      }
    }
    return (actor) => {
      const raw = clean(actor)
        .replace(/(^|\s)(?:م|ا|تمريض)\s*[./:]\s*/g, "$1")
        .trim();
      const parts = index.has(raw) ? [raw] : raw.split(/\s*[,،؛;&+\/\n]\s*|\s+و\s*/u).filter(Boolean);
      const ids = new Set();
      let outside = !parts.length;
      for (const part of parts) {
        const name = index.has(part) ? part : aliases.get(part) || part;
        const id = index.get(name);
        if (id) ids.add(id);
        else outside = true;
      }
      return { ids: [...ids], shared: parts.length > 1 && (ids.size > 1 || outside), outside };
    };
  }
  // Compatibility for the original gateway. It has no area column or December coverage.
  function adapt(source, raw, roster) {
    const nurses = roster.filter((p) => p.role === "nurse" && [Q, "بنها","قليوب",B].includes(p.site));
    const resolve = lookup(nurses);
    const sites = new Map(nurses.map((p) => [p.id, p.site]));
    const rows = raw.map(({ c }) => {
      if (c?.length !== (source === "periodic" ? 9 : 5)) throw Error("columns");
      const v = c.map((cell) => cell?.v ?? "");
      const actor = v[source === "periodic" ? 2 : 1];
      const places = new Set(resolve(actor).ids.map((id) => sites.get(id)));
      const area = places.size === 1 ? [...places][0] : "";
      return [v[0], area, actor, ...(source === "periodic" ? [v[3], v[4], v[6], v[8]] : [v[2], v[4]])];
    });
    return {
      source,
      nurses,
      rows,
      status: "ok",
      schema: "opm-daily-v1",
      through: "2026-11-30",
      homeOnly: true,
      gw: { rows: rows.length },
    };
  }
  // A private, session-only extract may fill the missing contracts on older servers.
  const loginAreas = [
    [Q, ""],
    [Q, ""],
    [B, "banha"],
    [B, "qalyoub"],
  ];
  function readExtract(data) {
    const fail = () => {
      throw Error("invalid extract");
    };
    const validDate = (d) =>
      typeof d === "string" &&
      /^2026-\d\d-\d\d$/.test(d) &&
      Number.isFinite(Date.parse(d)) &&
      new Date(d).toISOString().slice(0, 10) === d;
    if (
      data?.format !== "opm-reconciliation-1" ||
      !validDate(data.through) ||
      !Array.isArray(data.people) ||
      data.people.length !== 2
    )
      fail();
    const nurses = [];
    data.people.forEach((names, index) => {
      if (!Array.isArray(names) || names.length !== (index ? 5 : 6)) fail();
      for (const name of names) {
        if (typeof name !== "string" || !/^[\p{L} ]{2,50}$/u.test(name)) fail();
        nurses.push({ id: "n" + nurses.length, name, role: "nurse", site: index ? "بنها" : Q });
      }
    });
    if (new Set(nurses.map((p) => clean(p.name))).size !== nurses.length) fail();
    const result = { through: data.through };
    for (const source of ["periodic", "initiative", "bookings"]) {
      const rows = data[source],
        isBooking = source === "bookings";
      const seen = new Set();
      if (!Array.isArray(rows) || !rows.length || rows.length > (isBooking ? 365 : 15000)) fail();
      for (const row of rows) {
        if (
          !Array.isArray(row) ||
          row.length !== (isBooking ? 10 : source === "periodic" ? 7 : 5) ||
          !validDate(row[0]) ||
          row[0] > data.through ||
          !row.slice(isBooking ? 1 : 3).every((v) => Number.isSafeInteger(v) && v >= 0 && v <= 100000)
        )
          fail();
        if (isBooking) {
          if (seen.has(row[0])) fail();
          seen.add(row[0]);
        } else if (loc(row[1])[0] === "unknown" || typeof row[2] !== "string" || row[2].length > 60) fail();
      }
      result[source] = isBooking ? rows : { source, rows, nurses, through: data.through, extract: true };
    }
    return result;
  }
  function qty(value) {
    if (typeof value === "number") return Number.isSafeInteger(value) && value >= 0 ? value || 0 : null;
    if (value == null || value === "") return null;
    const text = clean(value)
      .replace(/[٠-٩۰-۹]/g, (c) => String(c.charCodeAt(0) % 16))
      .replace(/[٬,\s]/g, "");
    return !text ? null : /^\d+$/.test(text) && Number.isSafeInteger(Number(text)) ? Number(text) : null;
  }
  function increase(obj, k, n) {
    obj[k] += n;
    if (k === "p1" || k === "p2") obj.periodic += n;
  }
  // Canonical projection: same source J/K/A/F used by every executive view.
  // The date is MDY in the oncology tab, independently of other app dates.
  function oncologyExecutionDate(value){
    const raw=String(value??"").trim().replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)%16));
    let m=raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:$|T|\s)/),y,mo,d;
    if(m){[,y,mo,d]=m;}
    else {m=raw.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})(?:$|\s)/);if(!m)return "";[,mo,d,y]=m;}
    const iso=y+"-"+String(mo).padStart(2,"0")+"-"+String(d).padStart(2,"0");
    return Number.isFinite(Date.parse(iso))&&new Date(iso).toISOString().slice(0,10)===iso?iso:"";
  }
  // Survey operational region is column I, independent of workplace and
  // current workforce/reference assignment. Benha means the combined team.
  function surveyRegion(row){
    return operatingRegion(row?.["موقف التشغيل"]??row?.empStatus);
  }
  function operatingRegion(value) {
    const status=clean(value);
    if(status==="قويسنا")return Q;
    if(status==="بنها"||status==="قليوب"||status==="بنها وقليوب"||status==="بنها_قليوب")return B;
    return "unknown";
  }
  let surveyCache;
  function expectedSurveyRows(raw){
    // Canonical loader verifies its complete paged source; when its metadata
    // is present, a mismatching snapshot cannot stand in for that source.
    if(raw!==window.__ALL_DATA_RAW)return 0;
    try{
      const m=JSON.parse(window.localStorage?.getItem("dashboard_cancer_meta_v2")||"null");
      return Number.isSafeInteger(Number(m?.rawCount))&&Number(m.rawCount)>0?Number(m.rawCount):0;
    }catch{return 0;}
  }
  function surveyEvents(raw){
    return finish(surveyEventSteps(raw));
  }
  // makeFacts delegates to this generator. A cancelled run never publishes a
  // partial projection or assigns the previous revision to the next session.
  function* surveyEventSteps(raw){
    const expected=expectedSurveyRows(raw),revision=window.__dataRevision,length=raw?.length,startEpoch=epoch;
    if(surveyCache&&surveyCache.raw===raw&&surveyCache.revision===window.__dataRevision&&surveyCache.length===raw?.length&&surveyCache.expected===expected)return surveyCache.result;
    const events=[],unique=new Map(),ordered=[];
    const result={ready:false,events,through:"",invalidDates:0,missingSap:0,conflicts:0,matched:0,priorYears:0,sourceRows:0,unlinked:0,invalidSourceRows:0,expectedRows:expected,snapshotIncomplete:false};
    if(!Array.isArray(raw)||!raw.length){surveyCache={raw,result,revision:window.__dataRevision,length:raw?.length,expected};return result;}
    const exact=clean("تم عمل استبيان 2026 داخل العربي");
    const locations=new Map(),statuses=new Map(),dates=new Map();
    let workCount=0;
    for(const r of raw){
      if((++workCount&63)===0)yield;
      const status=r?.["الحالة"]??r?.status;
      const operating=r?.["موقف التشغيل"]??r?.empStatus;
      if(!locations.has(operating))locations.set(operating,operatingRegion(operating));
      const region=locations.get(operating),town="";
      if(status!=null&&operating!=null&&region!=="unknown")result.sourceRows++;
      else result.invalidSourceRows++;
      if(!statuses.has(status))statuses.set(status,clean(status)===exact);
      if(!statuses.get(status))continue;
      result.matched++;
      const dateField=r["تاريخ اليوم"];
      const saved=dateField==null&&["date","التاريخ","تاريخ اليوم","تاريخ الاستبيان","Survey Date","surveyDate","survey_date"].includes(r.__serviceDateColumn)?r.__surveyDateSource:undefined;
      // Prefer the actual K header, even when blank, to avoid substituting
      // a separate service result date. Preserved source value precedes normalized aliases.
      const value=dateField??saved??r.surveyDate??r.survey_date??r.date??r["التاريخ"];
      if(!dates.has(value))dates.set(value,oncologyExecutionDate(value));
      const date=dates.get(value);
      if(!date){result.invalidDates++;continue;}
      if(!date.startsWith("2026-")){result.priorYears++;continue;}
      let sap=String(r.sap??r.SAP??r["الساب"]??"");
      if(!/^[1-9]\d*$/.test(sap))sap=sap.trim().replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)%16)).replace(/\.0+$/,"").replace(/^0+(?=\d)/,"");
      if(!/^\d+$/.test(sap)){result.missingSap++;continue;}
      if(region==="unknown"){result.unlinked++;continue;}
      // Retain exact person/day identity and first-seen order without
      // constructing and hashing a new date + SAP string for each row.
      let day=unique.get(date);
      if(!day)unique.set(date,day=new Map());
      const prior=day.get(sap);
      if(prior&&(prior.region!==region||prior.town!==town)){if(!prior.conflict)result.conflicts++;prior.conflict=true;continue;}
      if(!prior){
        const item={kind:"surveys",date,region,town,count:1,key:""};
        day.set(sap,item);
        ordered.push(item);
      }
    }
    for(const rec of ordered){
      if((++workCount&255)===0)yield;
      if(rec.conflict)continue;
      rec.key="survey:"+events.length;
      events.push(rec);
      if(rec.date>result.through)result.through=rec.date;
    }
    result.snapshotIncomplete=!!expected&&expected!==raw.length;
    result.ready=result.sourceRows>0&&result.invalidSourceRows===0&&!result.snapshotIncomplete&&
      result.invalidDates===0&&result.missingSap===0&&result.conflicts===0&&result.unlinked===0;
    if(startEpoch===epoch&&revision===window.__dataRevision&&length===raw.length)
      surveyCache={raw,result,revision,length,expected};
    return result;
  }
  function latest(facts, team, scope, town, today) {
    const signature = [facts, facts.owner, team, town, today, window.__dataRevision,
      facts.events, facts.events.length, facts.input.snapshot?.audit, facts.input.snapshot?.audit?.length,
      facts.canonicalLab?.entries, facts.canonicalLab?.entries?.length, facts.clinic?.rows,
      team.periodic?.rows, team.periodic?.rows?.length, team.initiative?.rows, team.initiative?.rows?.length,
      team.sap?.rows, team.sap?.rows?.length];
    if(latestCache && signature.every((part,i)=>part===latestCache.signature[i]))
      return latestCache.dates[scope] || "";
    const dates = { [Q]: "", [B]: "", all: "" };
    const consider = (region, date) => {
      if ((region===Q || region===B) && date >= "2026-01-01" && date <= today &&
          date <= "2026-12-31" && date > dates[region]) dates[region]=date;
    };
    for (const event of facts.events) {
      if(dates[Q]===today&&dates[B]===today)break;
      if (
        (event.kind === "periodicBooking" || event.kind === "repeat") &&
        (team.sap || facts.input.sources?.periodic?.byUser === false)
      )
        continue;
      if (["surveys", "lab", "periodicBooking", "repeat", "initiativeBooking"].includes(event.kind))
        consider(event.region, event.date);
    }
    for (const row of facts.input.snapshot?.audit || []) {
      if ((row.date <= dates[Q] && row.date <= dates[B]) || (row.fitStage !== "done" && row.psaStage !== "drawn")) continue;
      const region = facts.resolveExcelRow(row);
      if (region.town) consider(region.region, row.date);
    }
    const names = lookup(team.periodic?.nurses || team.initiative?.nurses || []), members = new Map();
    function match(actor) {
      if (!members.has(actor)) members.set(actor, names(actor));
      return members.get(actor);
    }
    for (const [date, ...v] of team.sap?.rows || [])
      loginAreas.forEach(([region, city], i) => {
        if ((!town || region !== B || town === city) && (v[i * 2] || v[i * 2 + 1])) consider(region, date);
      });
    const places = new Map();
    for (const sheet of [team.periodic, team.initiative].filter(Boolean))
      for (const [date, place, actor, a, b, c] of sheet.rows) {
        if ((date<=dates[Q] && date<=dates[B]) || !(qty(a) || qty(b) || qty(c)) || !match(actor).ids.length) continue;
        if(!places.has(place))places.set(place,loc(place));
        const [region, city] = places.get(place);
        if (!town || region !== B || city === town) consider(region, date);
      }
    for(const r of facts.clinic?.rows||[]){
      const [region,city]=loc(r.area);
      if(!town||region!==B||city===town)consider(region,r.day);
    }
    dates.all = dates[Q] > dates[B] ? dates[Q] : dates[B];
    latestCache = {signature,dates};
    return dates[scope] || "";
  }
  // Only canonical inputs cover the entire year. A legacy lab comparison
  // belongs to one selected interval and must never seed another interval.
  // The weak key is the last *accepted* model. Resetting the session drops it.
  let indexes = new WeakMap(), latestCache, epoch=0;
  function reset(){
    epoch++;
    indexes = new WeakMap();
    latestCache = null;
    surveyCache = null;
  }
  function annualSource(input) {
    if (input.labCanonical === undefined || input.from < "2026-01-01" || input.to > "2026-12-31" ||
        !input.from || !input.to || input.from > input.to ||
        !(input.scope === "all" || areas.includes(input.scope))) return null;
    const f = input.facts, t = input.team, periodic = f.input.sources?.periodic;
    return [epoch, f.owner, window.__dataRevision, input.town, t, t.periodic, t.initiative, t.sap, t.roster,
      t.periodic?.rows, t.periodic?.rows?.length, t.initiative?.rows, t.initiative?.rows?.length,
      t.sap?.rows, t.sap?.rows?.length, f.input.snapshot?.key, f.input.snapshot?.audit,
      f.events, f.events.length, f.input.snapshot, input.audit, input.audit?.length,
      periodic, periodic?.byUser, periodic?.bookings, f.clinic, f.through,
      input.labCanonical, input.labCanonical?.entries, input.labCanonical?.entries?.length,
      f.input.executiveSurveyProjection, f.input.executiveSurveyRaw, f.input.executiveSurveyRaw?.length,
      f.input.executiveSurveyProjection ? null : expectedSurveyRows(f.input.executiveSurveyRaw),
      window.OPMBookings?.clinic,
      Object.prototype.hasOwnProperty.call(f.input,"executiveSurveyRaw"),
    ];
  }
  function buckets(days) {
    function bucket(date, region) {
      if (!days.has(date)) days.set(date, new Map());
      const day = days.get(date);
      if (!day.has(region))
        day.set(region, {
          date,
          region,
          actual: blank(),
          moh: { fit: 0, psa: 0, inferred: { fit: 0, psa: 0 } },
          matched: { fit: 0, psa: 0 },
          counts: blank(),
          shared: blank(),
          outside: blank(),
          people: new Map(),
          reported: new Set(),
          invalid: new Set(),
        });
      return day.get(region);
    }
    return bucket;
  }
  function* buildSteps(input) {
    const source = annualSource(input);
    const {
      facts, lab, labCanonical, team, town,
      audit = facts.input.snapshot?.audit
    } = input;
    const from = source ? "2026-01-01" : input.from,
      to = source ? "2026-12-31" : input.to,
      scope = source ? "all" : input.scope;
    const useCanonical=labCanonical!==undefined;
    const canonicalReady=!!(labCanonical&&Array.isArray(labCanonical.entries)&&labCanonical.key===facts.input.snapshot?.key);
    const labMissing=new Set([...(labCanonical?.unresolvedDates||[]),...(town?labCanonical?.unresolvedTownDates||[]:[])]);
    const regionalClinic = !team.sap && facts.input.sources?.periodic?.byUser
      ? window.OPMBookings?.clinic?.(facts.input.sources.periodic,facts.through||"2026-12-31") : null;
    const hasClinic=!!(facts.clinic || regionalClinic);
    let workCount=0;
    const people = (team.periodic?.nurses || team.initiative?.nurses || team.roster?.nurses || []).filter(
      (p) => p.role === "nurse" && [Q, "بنها","قليوب",B].includes(p.site),
    );
    const aliasesForSession=lookup(people),actors=new Map();
    const resolve = actor=>{
      if(!actors.has(actor))actors.set(actor,aliasesForSession(actor));
      return actors.get(actor);
    };
    const days = new Map(), bucket = buckets(days), warnings = [];
    const places = new Map(), actorNames = new Map();
    const unknownByDate = new Map();
    function unknownOn(date, n) {
      unknownByDate.set(date,(unknownByDate.get(date) ?? 0) + n);
    }
    const regions = scope === "all" ? areas : [scope];
    const inRange = (d) => d && d >= from && d <= to;
    const allowed = (area, city) => regions.includes(area) && (!town || area !== B || town === city);
    const available = {
      periodic: !!team.periodic,
      initiative: !!team.initiative,
      lab: useCanonical?canonicalReady:!!audit && !!people.length,
    };
    function note(date, region, text) {
      warnings.push({ date, region, text });
    }
    function post(b, actor, values) {
      const { ids, shared, outside } = resolve(actor);
      for (const key of Object.keys(values)) {
        const n=values[key];
        if (n === null) {
          b.invalid.add(key);
          if (["p1", "p2"].includes(key)) b.invalid.add("periodic");
          note(b.date, b.region, "عدد غير صالح في سجل الفريق");
          continue;
        }
        if(ids.length){
          b.reported.add(key);
          if(key==="p1"||key==="p2")b.reported.add("periodic");
        }
        if (!n) continue;
        if (!ids.length) {
          increase(b.outside, key, n);
          continue;
        }
        increase(b.counts, key, n);
        if (shared) increase(b.shared, key, n);
        for (const id of ids) {
          if (!b.people.has(id)) b.people.set(id, { solo: blank(), joint: blank(), external: false });
          const person = b.people.get(id);
          increase(shared ? person.joint : person.solo, key, n);
          if (shared && outside) person.external = true;
        }
      }
    }
    for (const source of ["periodic", "initiative"]) {
      const seenAggregates=new Set();
      for (const [date, place, actor, a, b, c, total] of team[source]?.rows || []) {
        if((++workCount&31)===0)yield;
        // V20: occupational-health team logs are restricted to their 2026 work date.
        if (date < "2026-01-01" || date > "2026-12-31" || !inRange(date)) continue;
        if(!places.has(place))places.set(place, loc(place));
        const [region, city] = places.get(place);
        if (!allowed(region, city)) {
          if (region === "unknown" && resolve(actor).ids.length)
            note(date, region, "سجل تمريض بدون منطقة معروفة");
          continue;
        }
        const day = bucket(date, region);
        if (!actorNames.has(actor)) actorNames.set(actor, clean(actor));
        const nums=[qty(a),qty(b),qty(c)];
        const aggregate=JSON.stringify([date,city,region,actorNames.get(actor),nums[0],nums[1],nums[2]]);
        if(seenAggregates.has(aggregate)){
          // No row identifier in these aggregate tabs. Do not guess whether
          // identical submissions are independent shifts or an accidental copy.
          for(const name of source==="periodic"?["periodic","p1","p2","repeat"]:["survey","initiative"])day.invalid.add(name);
          note(date,region,"سطران متطابقان في "+(source==="periodic"?"الكشف الدوري":"المبادرات")+" يحتاجان مراجعة قبل احتساب الفرق.");
          continue;
        }
        seenAggregates.add(aggregate);
        if (source === "periodic") {
          const raw=[a,b,c], explicitTotal=qty(total);
          const known=nums.reduce((n,v)=>n+(v??0),0);
          // The source uses genuinely empty numeric cells for categories with no cases.
          // Infer their zero only from the row's explicit L total, never from a missing row.
          const zeroProven=explicitTotal!==null&&known===explicitTotal&&nums.every((v,i)=>v!==null||clean(raw[i])==="");
          const [p1,p2,repeat]=nums.map((v,i)=>v===null&&zeroProven&&clean(raw[i])===""?0:v);
          post(day, actor, { p1, p2, repeat });
          if (explicitTotal !== p1 + p2 + repeat && ![p1, p2, repeat].includes(null) && clean(total))
            note(date, region, "العمود L لا يطابق مجموع البنود. لا يُستخدم لإثبات الزيارات الفريدة.");
        } else post(day, actor, { survey: nums[0], initiative: nums[1] });
      }
    }
    // The regional ledger uses one unique worker per service and day, including repeated visits on separate days.
    const eventKeys = new Set();
    const kinds = new Map([
      ["surveys", "survey"],
      ["periodicBooking", "periodic"],
      ["repeat", "repeat"],
      ["initiativeBooking", "initiative"],
    ]);
    // The dashboard explicitly provides the verified oncology raw snapshot.
    // Missing snapshot must stay unavailable, not fall back to a deduped master.
    const explicitSurvey=Object.prototype.hasOwnProperty.call(facts.input,"executiveSurveyRaw") ||
      !!facts.input.executiveSurveyProjection;
    const surveyed=facts.input.executiveSurveyProjection || (yield* surveyEventSteps(facts.input.executiveSurveyRaw));
    if(explicitSurvey && surveyed.ready){
      for(const v of surveyed.events){
        if((++workCount&31)===0)yield;
        if(inRange(v.date)&&allowed(v.region,v.town))increase(bucket(v.date,v.region).actual,"survey",1);
      }
    }
    if(explicitSurvey&&(surveyed.invalidDates||surveyed.missingSap||surveyed.conflicts||surveyed.unlinked||surveyed.invalidSourceRows||surveyed.snapshotIncomplete))
      note(null,null,"مصدر الاستبيان غير مكتمل: راجع التاريخ أو المعرف أو موقف التشغيل. لم يُعتمد إجمالي ناقص.");
    for (const { kind, region, date, key, type, inferred, count } of facts.events) {
      if((++workCount&31)===0)yield;
      if(kind==="surveys"&&explicitSurvey)continue;
      if (!useCanonical && kind === "lab" && inRange(date) && regions.includes(region) && ["FIT", "PSA"].includes(type)) {
        const identity = [date, region, kind, type, key].join("|");
        if (!eventKeys.has(identity)) {
          eventKeys.add(identity);
          const source = bucket(date, region).moh;
          source[type.toLowerCase()]++;
          if (inferred) source.inferred[type.toLowerCase()]++;
        }
        continue;
      }
      const metric = kinds.get(kind);
      if (!metric || !inRange(date)) continue;
      if (
        (team.sap || facts.input.sources?.periodic?.byUser === false) &&
        (metric === "periodic" || metric === "repeat")
      )
        continue;
      if (!hasClinic && region === "unknown" && ["periodic", "repeat"].includes(metric)) unknownOn(date,1);
      if (!regions.includes(region)) continue;
      const id = [date, region, kind, key].join("|");
      if (eventKeys.has(id)) continue;
      eventKeys.add(id);
      increase(bucket(date, region).actual, metric, count ?? 1);
    }
    for (const [date, ...v] of team.sap?.rows || []) {
      if((++workCount&31)===0)yield;
      if (!inRange(date)) continue;
      unknownOn(date,v[8]);
      loginAreas.forEach(([region, city], i) => {
        if (!allowed(region, city) || !(v[2 * i] || v[2 * i + 1])) return;
        const target = bucket(date, region);
        increase(target.actual, "periodic", v[2 * i]);
        increase(target.actual, "repeat", v[2 * i + 1]);
      });
    }
    const identity = (r, d, k) =>
      [d, k, window.__opmNormalizeId(r.sap), window.__opmNormalizeId(r.nid)].join("|");
    const ours = new Set();
    if(!useCanonical)for (const item of lab || []) {
      if((++workCount&31)===0)yield;
      const row = item.excel;
      if (!row) continue;
      const d = row.doneDate || row.date;
      if (!inRange(d)) continue;
      const location = facts.resolveExcelRow(row);
      if (!location.town || !regions.includes(location.region)) continue;
      const metric = row.type === "FIT" ? "fit" : "psa";
      const id = location.region + "|" + identity(row, d, metric);
      if (ours.has(id)) continue;
      ours.add(id);
      increase(bucket(d, location.region).actual, metric, 1);
    }
    // Read the officer from the original Excel_Sync row. Tube hand-out is excluded.
    const samples = new Map();
    if(!useCanonical)for (const row of audit || []) {
      if((++workCount&31)===0)yield;
      if (!inRange(row.date)) continue;
      const area = facts.resolveExcelRow(row);
      if (!area.town || !regions.includes(area.region)) continue;
      for (const [key, test] of [
        ["fit", clean(row.tubeValue) === "نعم"],
        ["psa", clean(row.psaValue) === "تم سحب العينه"],
      ]) {
        if (!test) continue;
        const id = area.region + "|" + identity(row, row.date, key);
        const actor = resolve(row.clinicOfficer);
        const signature = [...actor.ids].sort().join(",") + "|" + actor.shared;
        const prev = samples.get(id);
        if (!prev)
          samples.set(id, { key, day: bucket(row.date, area.region), actor: row.clinicOfficer, signature });
        else if (prev.signature !== signature) prev.conflict = true;
      }
    }
    for (const sample of samples.values()) {
      if((++workCount&31)===0)yield;
      const { key, day, actor, conflict } = sample;
      if (conflict) note(day.date, day.region, "تعارض في اسم مسؤول عينة مكررة");
      post(day, conflict ? "" : actor, { [key]: 1 });
    }
    if(useCanonical&&canonicalReady){
      // Index the original nurse-name evidence by exact date, test and source identifier.
      // Attribution can be unknown or conflicting; it must NOT subtract the confirmed sample
      // from the identical follow-up total or invent a worker.
      const actorsByIdentity=new Map();
      function actorEvidence(key,row){
        const id=identity(row,row.date,key), actor=resolve(row.clinicOfficer);
        const signature=[...actor.ids].sort().join(",")+"|"+actor.shared+"|"+(actor.ids.length?"":clean(row.clinicOfficer));
        const old=actorsByIdentity.get(id);
        if(!old)actorsByIdentity.set(id,{actor:row.clinicOfficer,signature,conflict:false});
        else if(old.signature!==signature)old.conflict=true;
      }
      for(const row of audit||[]){
        if((++workCount&31)===0)yield;
        if(!inRange(row.date))continue;
        if(clean(row.tubeValue)==="نعم"||clean(row.fitValue)==="نعم")actorEvidence("fit",row);
        if(clean(row.psaValue)==="تم سحب العينه")actorEvidence("psa",row);
      }
      for(const entry of labCanonical.entries){
        if((++workCount&31)===0)yield;
        if(!inRange(entry.date)||!allowed(entry.region,entry.town))continue;
        const key=entry.type==="FIT"?"fit":entry.type==="PSA"?"psa":null;
        if(!key)continue;
        const b=bucket(entry.date,entry.region);
        if(entry.lab){b.moh[key]++;if(entry.inferred)b.moh.inferred[key]++;}
        // Compare only the nursing cohort; retain the independent laboratory registration count.
        if(entry.ours&&entry.matched===true&&entry.sameDay===true)b.matched[key]++;
        if(entry.ours){
          increase(b.actual,key,1);
          const x=entry.excel, evidence=x?actorsByIdentity.get(identity(x,entry.date,key)):null;
          if(evidence?.conflict)note(entry.date,entry.region,"تعارض في اسم مسؤول عينة مكررة");
          post(b,evidence&&!evidence.conflict?evidence.actor:"",{[key]:1});
        }
      }
    }
    return yield* selectSteps({
      source, people, available, days, warnings, unknownByDate, labMissing,
      useCanonical, canonicalReady, explicitSurvey, surveyed, regionalClinic
    }, input);
  }
  function* selectSteps(index, input) {
    const {people, available, labMissing, useCanonical, canonicalReady, explicitSurvey, surveyed} = index;
    const {team, from, to, scope, town, labFields, archive = new Map()} = input;
    let {facts,ready} = input;
    if(index.regionalClinic)facts={...facts,clinic:index.regionalClinic,bookedOn:"B · Date Perf."};
    if(useCanonical&&!canonicalReady)ready={...ready,lab:false,ours:false};
    const regions = scope === "all" ? areas : [scope];
    const inRange = d => d && d >= from && d <= to;
    const days = new Map(), bucket = buckets(days), warnings = [];
    let workCount=0, unknown=0;
    for (const [date,count] of index.unknownByDate) if (inRange(date)) unknown += count;
    for (const item of index.warnings) {
      if ((++workCount&127)===0) yield;
      if (item.date===null) warnings.push({date:to,region:scope,text:item.text});
      else if (inRange(item.date) && (item.region==="unknown" || regions.includes(item.region))) warnings.push(item);
    }
    for (const [date, rows] of index.days) {
      if ((++workCount&31)===0) yield;
      if (!inRange(date)) continue;
      // Only include days present in the selected area. Clinic fields and
      // target-only days are view-local; never mutate the underlying rollup.
      const group = new Map();
      for (const [area,row] of rows) if (regions.includes(area))
        group.set(area,{...row,actual:{...row.actual}});
      if (group.size) days.set(date,group);
    }
    if (Object.values(team).some((t) => t.through && to > t.through))
      for (const region of regions) bucket(to, region);
    for (const source of Object.values(team))
      if (source.through && from <= source.through && source.through < to)
        for (const region of regions) bucket(source.through, region);
    for (const [d, site] of archive.values()) {
      if((++workCount&31)===0)yield;
      const region = site === "QUSN" ? Q : B;
      if (
        inRange(d) &&
        regions.includes(region) &&
        (!town || region === Q || site === (town === "banha" ? "BNHA" : "QLUP"))
      )
        bucket(d, region);
    }

    // Keep the union across both areas. A conflicting attribution never adds
    // a second person-day, nor does it move the person to a guessed region.
    const clinic=facts.clinic?.version===2&&!team.sap?facts.clinic:null;
    const byDay=new Map();
    const areaOf=region=>region===B&&town?(town==="banha"?"بنها":"قليوب"):region;
    if(clinic){
      for(const r of [...clinic.rows,...clinic.summary]){
      if((++workCount&31)===0)yield;
        if(!inRange(r.day))continue;
        byDay.set(r.day+"|"+r.area,r);
        if(regions.some(region=>r.area===areaOf(region)))bucket(r.day,loc(r.area)[0]==="unknown"?B:loc(r.area)[0]);
      }
      if(scope==="all"&&!town)for(const [d,n] of clinic.excluded)if(inRange(d))unknown+=n;
    }
    const valid=rec=>Array.isArray(rec?.split)&&rec.split.length===3&&rec.split.every(n=>Number.isSafeInteger(n)&&n>=0);
    const detail=(date,region)=>byDay.get(date+"|"+areaOf(region));
    if(clinic && from&&to&&to>=from&&from>="2026-01-01"&&to<="2026-12-31"){
      const limit=Math.min(Date.parse(to),Date.parse(facts.through||facts.input.sources?.today||to));
      for(let ms=Date.parse(from);ms<=limit;ms+=86400000)
        for(const region of regions)bucket(new Date(ms).toISOString().slice(0,10),region);
    }
    for(const [date,group] of days)for(const row of group.values()){
      if((++workCount&31)===0)yield;
      const entry=detail(date,row.region);
      row.clinic=[entry];row.visits=valid(entry)?entry.split:null;
      if(clinic&&entry)for(const key of ["periodic","repeat"])row.actual[key]=entry[key];
    }
    function visitTotal(rows){
      if(!rows.length||!clinic)return null;
      if (rows.length===1 || (rows.length===2 && rows[0].date===rows[1].date)) {
        const r=rows[0], area=rows.length===2 && rows[1].region!==r.region ? "all" : r.region;
        const rec=detail(r.date,area);
        if(!valid(rec)) return null;
        const split=rec.split.slice();
        return {split,count:split[0]+split[1]+split[2],conflicts:rec.conflicts||0,covered:1,partial:false};
      }
      const periods=new Map(),split=[0,0,0];let conflicts=0,covered=0;
      for(const r of rows){
        const old=periods.get(r.date);
        periods.set(r.date,old && old!==r.region?"all":r.region);
      }
      for(const [date,area] of periods){
        const rec=detail(date,area);
        if(!rec)continue;
        if(!valid(rec))return null;
        for(let i=0;i<3;i++)split[i]+=rec.split[i];
        conflicts+=rec.conflicts||0;covered++;
      }
      return covered?{split,count:split[0]+split[1]+split[2],conflicts,covered,partial:covered<periods.size}:null;
    }
    function personConflicts(group){
      const days=new Set(group.map(r=>r.date));let count=0;
      for(const date of days)count+=detail(date,scope)?.conflicts||0;
      return count;
    }

    if (!days.size) for (const region of regions) bucket(to, region);
    const dates = [...days.keys()].sort().reverse();
    const ledger = dates.flatMap((date) => regions.map((region) => bucket(date, region)));
    function value(row, key, side) {
      const meta = measureByKey.get(key);
      if (side === "actual") {
        if(key==="survey"&&explicitSurvey)return surveyed.ready && !(town&&row.region===B) ? row.actual.survey : null;
        if (["fit", "psa"].includes(key))
          return ready.lab &&
            Array.isArray(facts.input.snapshot?.labs) &&
            facts.input.snapshot?.info?.lab?.loaded !== false
            && (!useCanonical||!labMissing.size||!labMissing.has(row.date+"|"+key))
            ? (useCanonical?row.matched[key]:row.moh[key])
            : null;
        if (meta?.[3] === "periodic" && team.sap)
          return row.date <= team.sap.through ? row.actual[key] : null;
        if (meta?.[3] === "periodic"){
          if(facts.input.sources?.periodic?.byUser===false)return null;
          if(facts.clinic && !row.clinic?.every(v=>v?.hasBookings && !v.invalid.includes(key)))return null;
        }

        return ready[meta?.[3]] ? row.actual[key] : null;
      }
      if(useCanonical&&["fit","psa"].includes(key)){
        if(!canonicalReady||!ready.ours||(labMissing.size&&labMissing.has(row.date+"|"+key)))return null;
        // Total = every eligible canonical nursing registration. Person detail remains
        // independently attributed and never becomes the denominator.
        if(side==="counts")return row.actual[key];
        return row[side][key];
      }
      const source = meta?.[4] || "periodic";
      if (!available[source] || row.invalid.has(key) || (side==="counts"&&["periodic","repeat","p1","p2","survey","initiative"].includes(key)&&!row.reported.has(key))) return null;
      if (
        (team[source]?.through && row.date > team[source].through) ||
        (town && row.region === B && team[source]?.homeOnly)
      )
        return null;
      if (
        meta?.[4] === "lab" &&
        labFields &&
        (!labFields.clinicOfficer || !labFields[key === "fit" ? "tube" : "psa"])
      )
        return null;
      return row[side][key];
    }
    function total(group, key, side) {
      if(group.length===1) return value(group[0],key,side);
      let sum = 0;
      for (const row of group) {
        const v = value(row, key, side);
        if (v === null) return null;
        sum += v;
      }
      return sum;
    }
    // Keep each subtotal on its own verified coverage. Never subtract unlike scopes.
    function coverage(group, key, side) {
      let sum = 0,
        count = 0,
        first = "",
        last = "";
      let incomplete=false;
      for (const row of group) {
        let v=value(row,key,side);
        if(v===null && side==="actual" && (key==="periodic"||key==="repeat") && facts.clinic && !team.sap){
          const known=row.clinic?.filter(r=>r?.hasBookings&&!r.invalid.includes(key));
          if(known?.length){incomplete=true;v=known.reduce((a,r)=>a+r[key],0);}
        }
        if (v === null) continue;
        sum += v;
        count++;
        if (!first || first > row.date) first = row.date;
        if (!last || last < row.date) last = row.date;
      }
      return { value: count ? sum : null, partial: incomplete || (count > 0 && count < group.length), first, last, count };
    }
    // Comparisons exclude targets, which change independently of these rows.
    // Cache only stable ledger and single-row identities within this exact view.
    const comparisons = new WeakMap();
    function comparison(group) {
      const keyForGroup=group.length===1?group[0]:group===ledger?ledger:null;
      if(keyForGroup && comparisons.has(keyForGroup))return comparisons.get(keyForGroup);
      const result=measures.map(([key, title, hint]) => {
        const a = coverage(group, key, "actual"),
          l = coverage(group, key, "counts");
        const actual = a.value,
          logged = l.value;
        return {
          key,
          title,
          hint,
          actual,
          logged,
          a,
          l,
          partial: a.partial || l.partial,
          diff: a.partial || l.partial || actual === null || logged === null ? null : actual - logged,
          outside: total(group, key, "outside"),
          shared: total(group, key, "shared"),
        };
      });
      if(keyForGroup) comparisons.set(keyForGroup,result);
      return result;
    }
    function individuals(date) {
      const rows = [...days.get(date).values()];
      const result = [];
      for (const person of people) {
        const home = person.site === Q ? Q : B;
        const worked = rows.filter((r) => r.people.has(person.id));
        const target = worked.length ? worked : rows.filter((r) => r.region === home);
        for (const r of target) {
          const activity = r.people.get(person.id);
          const values = {};
          for (const key of fields)
            values[key] =
              value(r, key, "counts") === null ? null : [activity?.solo[key] || 0, activity?.joint[key] || 0];
          result.push({ person, values, region: r.region, external: activity?.external, active: !!activity });
        }
      }
      return result.sort(
        (a, b) => Number(b.active) - Number(a.active) || a.person.name.localeCompare(b.person.name, "ar"),
      );
    }
    const result = {
      dates,
      days,
      ledger,
      comparison,
      individuals,
      people,
      unknown,
      warnings,
      available,
      regions,
      total,
      coverage,
      team,
      ready,
      labFields,
      archive,
      labMatchedCanonical: useCanonical,
      labUnresolved: labMissing,
      labReady: !!(
        (!useCanonical||canonicalReady) && ready.lab &&
        Array.isArray(facts.input.snapshot?.labs) &&
        facts.input.snapshot?.info?.lab?.loaded !== false
      ),
      visitTotal,
      personConflicts, personDay:!!clinic,
      badDates:facts.clinic?.badDates||0,
      dateField:facts.bookedOn,
      bookings: facts.input.sources?.periodic?.bookings,
      legacyBookings: facts.input.sources?.periodic?.byUser === false && !team.sap,
    };
    if (index.source) indexes.set(result,index);
    return result;
  }
  function finish(it) {
    let r;do{r=it.next();}while(!r.done);
    return r.value;
  }
  function build(input){
    return finish(buildSteps(input));
  }
  function project(previous,input) {
    const index=indexes.get(previous);
    if(!index) return null;
    const next=annualSource(input);
    if(!next || next.some((v,i)=>v!==index.source[i])) return null;
    return finish(selectSteps(index,input));
  }
  async function buildAsync(input,alive){
    const started=epoch,it=buildSteps(input);
    const channel=typeof MessageChannel==="function"?new MessageChannel():null;
    // Let pending input, timers and source updates run too. A long chain of
    // priority continuations can postpone timers even when each task is short.
    let slices=0;
    function yieldTask() {
      return new Promise(resolve=>{
        if (!channel || ++slices%4===0) return setTimeout(resolve,0);
        channel.port1.onmessage=()=>resolve();
        channel.port2.postMessage(0);
      });
    }
    try{
      for(;;){
        if(started!==epoch||!alive()){it.return();return null;}
        const deadline=performance.now()+8;
        let r;do{r=it.next();if(r.done)return started===epoch&&alive()?r.value:null;}while(performance.now()<deadline);
        await yieldTask();
      }
    }finally{channel?.port1.close();channel?.port2.close();}
  }
  window.OPMDailyModel = Object.freeze({
    project, reset,
    build,
    buildAsync,
    latest, surveyEvents, surveyEventSteps, surveyRegion,
    adapt,
    readExtract,
    labels,
    fields,
    measures,
    areas,
  });
})();
