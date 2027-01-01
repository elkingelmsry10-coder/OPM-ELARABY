// Rebuild opening stock by person. Range boundaries are inclusive. A visit never closes a checkup.
(function (g) {
  "use strict";
  const E = g.OPMTargetEngine;
  const year = "2027",
    start = year + "-01-01",
    last = year + "-12-31";
  const id = (v) =>
    v == null
      ? ""
      : String(g.__opmNormalizeId?.(v) ?? v ?? "")
          .trim()
          .replace(/^0+(?=\d)/, "");
  const dates = new Map();
  function when(v){
    if(!v)return "";
    if (typeof v!=="string")return E.day(v) || E.day(g.__opmDate?.parse?.(v,"dmy"));
    const cached=dates.get(v);
    if(cached)return cached;
    const value=E.day(v) || E.day(g.__opmDate?.parse?.(v,"dmy"));
    if(value && dates.size<750)dates.set(v,value);
    return value;
  }
  const first = (...dates) => dates.filter(Boolean).sort()[0] || "";
  const lastOf = (...dates) => dates.filter(Boolean).sort().pop() || "";
  function location(r) {
    const code = g.__opmSite?.of?.(r) || g.__opmSite?.code?.(r.workplace) || E.site(r.workplace);
    return E.sites.includes(code) ? code : "OTHER";
  }
  function surveyDone(r) {
    return !!g.done?.(r) && !/(?:لم\s+يتم|غير\s+منفذ|لم\s+يعمل)/.test(String(r.status || ""));
  }
  function morning(att, d) {
    if (
      !att?.loaded ||
      att.cached ||
      att.error ||
      att.day !== d ||
      att.dayVerified === false ||
      !att.rows?.length
    )
      return;
    const job = E.make();
    let valid = 0;
    for (const r of att.rows) {
      let raw = r.attendanceTime,
        day = when(r.date || r.sourceDay);
      if (
        r.timestamp &&
        /T.*(Z|[+-]\d\d:\d\d)$/.test(r.timestamp) &&
        Number.isFinite(Date.parse(r.timestamp))
      ) {
        const z = new Date(r.timestamp);
        day = z.toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });
        raw = z.toLocaleTimeString("en-GB", { timeZone: "Africa/Cairo", hourCycle: "h23" });
      }
      if (day !== d) continue;
      if (!raw && raw !== 0) return;
      const stamp = g.__opmSite?.code?.(r.stamp) || E.site(r.stamp);
      job.read("SAP_حضور_2027_أرشيف", [id(r.sap || r.id), d, raw, r.tet || "P10", "", stamp]);
      valid++;
    }
    if (!valid) return;
    return job.finish(true).attendance.get(d);
  }
  function build(facts, now){
    const it=steps(facts,now);
    let next;
    while(!(next=it.next()).done){}
    return next.value;
  }
  async function buildAsync(facts,now,valid){
    const it=steps(facts,now);
    let next, turn=0, stamp=performance.now();
    while(valid()){
      next=it.next();
      if(next.done)return next.value;
      if(performance.now()-stamp>8){
        await ((++turn%3 && globalThis.scheduler?.yield?.()) || new Promise(r=>setTimeout(r,0)));
        stamp=performance.now();
      }
    }
    return null;
  }
  function* steps(facts, now) {
    let iter=0;
    const end = now > last ? last : now;
    if (end < start) return { map: new Map(), people: new Map(), omitted: 0 };
    const input = facts.input,
      src = input.sources?.periodic,
      snap = input.snapshot;
    const people = new Map(),
      ranges = new Map(),
      excluded = new Set(),
      enabled = new Set();
    let omitted = 0;
    function person(r) {
      const s = id(r.sap || r.SAP),
        n = id(r.nid || r.nationalId),
        key = s || (n ? "n:" + n : "");
      if (!key) {
        omitted++;
        return;
      }
      const area=location(r);
      if (!people.has(key))
        people.set(key, {
          s: key,
          n,
          site: area,
          tasks: {},
          dates: [],
          labWindows: {},
        });
      const p = people.get(key);
      if (
        (p.n && n && p.n !== n) ||
        (p.site !== "OTHER" && area !== "OTHER" && p.site !== area)
      )
        excluded.add(key);
      if (p.site === "OTHER") p.site = area;
      if (!p.n) p.n = n;
      p.enter = lastOf(p.enter, when(r.hireDate || r.joinDate || r.employmentDate));
      p.exit = first(p.exit, when(r.exitDate || r.terminationDate));
      return p;
    }
    function add(p, k, a, z, site = p.site) {
      a = lastOf(a, p.enter, start);
      z = first(z, p.exit, end);
      if (a > z) return;
      p.tasks[k] = [a, z, site];
    }
    const master = input.master || [];
    if (master.length && typeof g.done === "function") enabled.add("survey");
    const byNid = new Map(), anchors = new Map();
    const rules = g.OPM27Rules, target = g.__opmTargetV44;
    const ready = !!(rules?.loaded && target?.groupFor && target?.decision && target?.required &&
      snap?.info?.fresh && snap?.info?.lab?.loaded);
    const revision = rules?.revision;
    const unknown = new Map(), unknownAttendance = new Map();
    function omit(p, k, from = start) {
      omitted++;
      for (const item of [k,"lab"]) {
        const key = p.site + "|" + item;
        unknown.set(key, first(unknown.get(key), from));
        // Employees may clock in at a different site. Do not report their
        // attendance as zero when the membership decision was inconclusive.
        unknownAttendance.set(item, first(unknownAttendance.get(item), from));
      }
    }
    // A person can have disjoint referrals, or FIT and PSA active at once.
    // Union inclusive ranges by type first and again for the combined headcount.
    function union(windows) {
      const result = [];
      for (const [a,z] of windows.sort((u,v)=>u[0]<v[0]?-1:u[0]>v[0]?1:0)) {
        const prev = result[result.length-1];
        if (prev && a<=prev[1]) prev[1] = lastOf(prev[1],z);
        else result.push([a,z]);
      }
      return result;
    }
    for (const r of master) {
      if (!(++iter % 192))yield;
      const p = person(r);
      if (!p) continue;
      if (p.n) {
        const previous = byNid.get(p.n);
        if (previous && previous.s !== p.s) {
          excluded.add(p.s);
          excluded.add(previous.s);
        }
        byNid.set(p.n, p);
      }
      p.survey = true;
      const surveyed = when(r.surveyDate || r.date || r["تاريخ الاستبيان"] || r.survey_date);
      if (surveyDone(r)) {
        if (surveyed) p.dates.push(surveyed);
        else p.noSurveyDay = true;
      }
      p.surveyOpen = first(p.surveyOpen, when(r.surveyOpenDate));
      if (ready && !anchors.has(p.s)) anchors.set(p.s,r);
    }
    // The master is deduplicated by person. Look up all authorized raw requests
    // for that person, using the same decisions as the registration screen.
    // Do not infer a closure by looking at a result, a cup or a personal match.
    let measured = false;
    const grades = g.__V50_TEST__?.state?.grades;
    for (const [key,row] of anchors) {
      if (!(++iter % 64)) yield;
      const p = people.get(key);
      if (!p || p.site==="OTHER") continue;
      const history = target.groupFor(row);
      const rows = history?.rows || [row];
      for (const k of ["fit","psa"]) {
        const type = k.toUpperCase();
        if (!rows.some(r=>target.required(r,type))) continue;
        measured = true;
        if (excluded.has(key) || history?.identityConflict || g.__opmRegionMatches?.(row)===false) {
          omit(p,k);
          continue;
        }
        if (rules.blocked?.(row, grades, row.org || row.org_depth || row.orgDepth || "غير محدد")) continue;
        const decision = target.decision(row,type,rows);
        if (!decision?.orders?.length) { omit(p,k); continue; }
        const windows = [];
        for (const order of decision.orders) {
          if (order.closed && order.code!=="order_registered") continue;
          const req = order.req;
          // A confirmed older request was already open on Jan 1. An unknown
          // day *within* the selected year cannot be moved back to Jan 1.
          const opened = req.year && req.year<+year ? start : req.date;
          if (order.code==="order_review" || !opened) { omit(p,k,req.conflict?start:opened||start); continue; }
          const closed = order.closed ? rules.orderDay(order.registeredAt) : "";
          if (order.closed && !closed) { omit(p,k,opened); continue; }
          const a = lastOf(opened,p.enter,start), z = first(closed,p.exit,end);
          if (a<=z) windows.push([a,z]);
        }
        if (windows.length) p.labWindows[k] = union(windows);
      }
    }
    if (measured && revision===rules?.revision) {
      for (const k of ["lab","fit","psa"]) enabled.add(k);
    }
    if (input.referenceReady && input.reference?.length && src?.ready && src.bySap) {
      enabled.add("periodic");
      for (const r of input.reference) {
      if (!(++iter % 192))yield;
        const p = person(r);
        if (!p || !(r.sap || r.SAP)) continue;
        const hit = src.bySap.get(p.s);
        if (hit?.state === "review" || hit?.state === "outside" || hit?.target === false) {
          omitted++;
          continue;
        }
        const stop = first(
          when(hit?.date),
          ...[...(hit?.dates || [])].map(when),
          ...(hit?.visits || []).filter((v) => v[1] === "General-Per").map((v) => when(v[0])),
        );
        if (hit?.done && !stop) {
          omitted++;
          continue;
        }
        add(p, "periodic", when(hit?.due || r.periodicDueDate), stop);
      }
    }
    const deltas = new Map();
    function edge(d, site, k, count) {
      if (!deltas.has(d)) deltas.set(d, new Map());
      const m = deltas.get(d),
        key = site + "|" + k;
      m.set(key, (m.get(key) || 0) + count);
    }
    for (const p of people.values()) {
      if (!(++iter % 192))yield;
      if (excluded.has(p.s)) {
        p.labWindows = {};
        omitted++;
        p.tasks = {};
        continue;
      }
      const survey = first(...p.dates);
      if (p.survey && (!p.noSurveyDay || survey)) add(p, "survey", p.surveyOpen, survey);
      else if (p.noSurveyDay) omitted++;
      const spans = Object.entries(p.tasks).map(([k,t])=>[k,...t]);
      if (enabled.has("lab")) {
        const combined=[];
        for (const k of ["fit","psa"]) {
          for (const interval of p.labWindows[k] || []) {
            spans.push([k,...interval,p.site]);
            combined.push(interval);
          }
        }
        for (const interval of union(combined)) spans.push(["lab",...interval,p.site]);
      }
      for (const [k, a, z, site] of spans) {
        if (site === "OTHER" || !enabled.has(k)) continue;
        edge(z, site, k, 1);
        edge(new Date(Date.parse(a) - 86400000).toISOString().slice(0, 10), site, k, -1);
      }
    }
    // An undated current cohort can only support an explicitly labeled estimate today.
    const totals = new Map();
    for (const d of [end]) {
      if (!(++iter % 192))yield;
      for (const [key, n] of deltas.get(d) || []) totals.set(key, (totals.get(key) || 0) + n);
      for (const k of enabled)
        for (const site of E.sites) {
          const unclear = unknown.get(site+"|"+k);
          if (unclear && d>=unclear) continue;
          const row = [
            d,
            site,
            k,
            totals.get(site + "|" + k) || 0,
            "",
            null,
            "",
            "missing",
            "estimated",
            "reverse",
            "",
            "am1",
          ];
          ranges.set(E.ident(row), row);
        }
    }
    return { map: ranges, people, omitted, unknownAttendance };
  }
  function match(index, date, swipes) {
    if (!swipes?.size) return;
    const counts = new Map();
    for (const [sap, site] of swipes) {
      const p = index.people.get(sap);
      if (!p) continue;
      let any = false;
      function inc(k, b) {
        const key = [date, b, k].join("|");
        counts.set(key, (counts.get(key) || 0) + 1);
      }
      for (const k of ["periodic", "fit", "psa"]) {
        if (k === "periodic") {
          const t = p.tasks[k];
          if (t && date >= t[0] && date <= t[1]) inc(k, t[2]);
        } else if (p.labWindows[k]?.some(([a,z])=>a<=date && date<=z)) {
          inc(k, site);
          any = true;
        }
      }
      if (any) inc("lab", site);
    }
    return counts;
  }
  g.OPMRewind = { build, buildAsync, match, morning, surveyDone };
})(window);
