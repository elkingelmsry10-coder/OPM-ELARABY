// Rebuild opening stock by person. Range boundaries are inclusive. A visit never closes a checkup.
(function (g) {
  "use strict";
  const E = g.OPMTargetEngine;
  const year = "2026",
    start = year + "-01-01",
    last = year + "-12-31";
  const id = (v) =>
    v == null
      ? ""
      : String(g.__opmNormalizeId?.(v) ?? v ?? "")
          .trim()
          .replace(/^0+(?=\d)/, "");
  const when = (v) => (!v ? "" : E.day(v) || E.day(g.__opmDate?.parse?.(v, "dmy")));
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
      job.read("SAP_حضور_2026_أرشيف", [id(r.sap || r.id), d, raw, r.tet || "P10", "", stamp]);
      valid++;
    }
    if (!valid) return;
    return job.finish(true).attendance.get(d);
  }
  function build(facts, now) {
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
      if (!people.has(key))
        people.set(key, {
          s: key,
          n,
          site: location(r),
          tasks: {},
          dates: [],
          requests: {},
          done: {},
          pending: {},
        });
      const p = people.get(key);
      if (
        (p.n && n && p.n !== n) ||
        (p.site !== "OTHER" && location(r) !== "OTHER" && p.site !== location(r))
      )
        excluded.add(key);
      if (p.site === "OTHER") p.site = location(r);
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
    const byNid = new Map();
    for (const r of master) {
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
      const req = String(r.required || r.requiredTests || "")
        .toUpperCase()
        .split(/[^A-Z]+/);
      for (const k of ["fit", "psa"]) {
        if (r.requiredYear && String(r.requiredYear) !== year) continue;
        if (
          !req.includes(k.toUpperCase()) &&
          !(r[k + "RequestId"] && (!("required" in r) || surveyDone(r))) &&
          r[k] !== true
        )
          continue;
        p.requests[k] = first(
          p.requests[k],
          when(r[k + "RequestDate"] || r.requestDate || r.serviceOpenDate) || surveyed,
        );
      }
    }
    const groups = g.__V50_TEST__?.groups?.() || [];
    const ready = !!(snap && Array.isArray(snap.labs) && snap.info?.lab?.loaded !== false);
    for (const r of groups) {
      const p = person(r);
      if (!p) continue;
      for (const k of ["fit", "psa"]) if (r[k]) p.pending[k] = true;
    }
    for (const row of [
      ...(snap?.labs || []),
      ...(snap?.events || []).filter((r) => ["done", "drawn"].includes(r.stage)),
    ]) {
      const k = String(row.type || "").toLowerCase(),
        date = when(row.date || row.execDate);
      if (
        !date ||
        date > end ||
        !["fit", "psa"].includes(k) ||
        row.raw?.dateFromResult ||
        row.dateFromResult ||
        row.matchState === "identity-conflict"
      )
        continue;
      let p = people.get(id(row.sap)) || byNid.get(id(row.nid));
      if (!p || (row.nid && p.n && p.n !== id(row.nid))) {
        omitted++;
        continue;
      }
      p.done[k] = first(p.done[k], date);
    }
    if (
      ready &&
      (groups.length ||
        [...people.values()].some((p) => Object.keys(p.done).length || Object.keys(p.requests).length))
    ) {
      for (const k of ["lab", "fit", "psa"]) enabled.add(k);
    }
    if (input.referenceReady && input.reference?.length && src?.ready && src.bySap) {
      enabled.add("periodic");
      for (const r of input.reference) {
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
      if (excluded.has(p.s)) {
        omitted++;
        p.tasks = {};
        continue;
      }
      const survey = first(...p.dates);
      if (p.survey && (!p.noSurveyDay || survey)) add(p, "survey", p.surveyOpen, survey);
      else if (p.noSurveyDay) omitted++;
      if (enabled.has("lab")) {
        for (const k of ["fit", "psa"]) {
          if (!p.done[k] && !p.pending[k] && !(p.requests[k] !== undefined && !groups.length)) continue;
          const open = p.requests[k] || survey || start;
          if (p.done[k] && open > p.done[k]) {
            omitted++;
            continue;
          }
          add(p, k, open, p.done[k]);
        }
      }
      const { fit, psa } = p.tasks;
      const spans = Object.entries(p.tasks).map(([k, t]) => [k, ...t]);
      if (fit && psa && fit[0] <= psa[1] && psa[0] <= fit[1])
        spans.push(["lab", first(fit[0], psa[0]), lastOf(fit[1], psa[1]), p.site]);
      else for (const item of [fit, psa]) if (item) spans.push(["lab", ...item]);
      for (const [k, a, z, site] of spans) {
        if (site === "OTHER" || !enabled.has(k)) continue;
        edge(z, site, k, 1);
        edge(new Date(Date.parse(a) - 86400000).toISOString().slice(0, 10), site, k, -1);
      }
    }
    // Sweep backwards. Add each completed person before opening that day. Remove them before eligibility.
    const totals = new Map();
    for (const d of E.span(start, end).reverse()) {
      for (const [key, n] of deltas.get(d) || []) totals.set(key, (totals.get(key) || 0) + n);
      for (const k of enabled)
        for (const site of E.sites) {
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
    return { map: ranges, people, omitted };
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
        const t = p.tasks[k];
        if (!t || date < t[0] || date > t[1]) continue;
        if (k === "periodic") inc(k, t[2]);
        else {
          inc(k, site);
          any = true;
        }
      }
      if (any) inc("lab", site);
    }
    return counts;
  }
  g.OPMRewind = { build, match, morning, surveyDone };
})(window);
