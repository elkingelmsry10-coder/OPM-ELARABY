(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const REGIONS = ["قويسنا", "بنها_قليوب", "باقي_المواقع", "unknown"];
  const REGION_LABELS = {
    "قويسنا": "قويسنا",
    "بنها_قليوب": "بنها وقليوب",
    "باقي_المواقع": "باقي المواقع",
    unknown: "غير مربوط بمنطقة",
    all: "الإجمالي"
  };

  const text = v => String(v ?? "").trim();
  const norm = v => text(v).normalize("NFKC").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").toLowerCase();
  const id = v => window.__opmNormalizeId(v);
  const day = v => window.__opmDate.parse(v, "dmy");
  const esc = v => text(v).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const num = v => (v === null || v === void 0) ? "—" : Number(v).toLocaleString("en-US");
  const pct = (part, total) => total ? Math.min(100, (part / total) * 100) : 0;
  const percent = (part, total) => total ? pct(part, total).toLocaleString("en-US", { maximumFractionDigits: 1 }) + "%" : "—";
  const fmt = iso => iso ? iso.split("-").reverse().join("/") : "—";
  const fmtShort = iso => {
    if (!iso) return "—";
    const parts = iso.split("-");
    return parts.length === 3 ? parts[2] + "/" + parts[1] : iso;
  };
  const today = () => {
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat("en-CA", {
        timeZone: "Africa/Cairo",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
      }).formatToParts(new Date()).map(p => [p.type, p.value])
    );
    return parts.year + "-" + parts.month + "-" + parts.day;
  };

  // Flexible operating status matcher matching opm-lab-comparison-v21.js (موقف التشغيل في Excel_Sync)
  function resolveOperatingStatusRegion(value) {
    const raw = norm(value)
      .replace(/[\u064b-\u065f\u0670\u0640]/g, "")
      .replace(/[ئ]/g, "ي")
      .replace(/[ؤ]/g, "و")
      .replace(/[\-_\/\\.,()\[\]{}:;،؛+|]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!raw || raw === "غير محدد" || raw === "—" || raw === "-" || raw === "لا يوجد") return null;
    const compact = raw.replace(/(.)\1+/g, "$1").replace(/\s+/g, "");
    const hasQ = /قويسن|قوسن|قيسن|قويثن|قويمس|قويسا|قويسن|قويس|quesna|qwesna|qweisna|quweisna|qwisna|kwesna/.test(raw) ||
      /قويسن|قوسن|قيسن|قويس|quesna|qwesna|qweisna|qwisna/.test(compact);
    const hasB = /بنها|بنه|بانها|بنهاء|banha|benha/.test(raw) || /بنها|بنها|banha|benha/.test(compact);
    const hasK = /قليوب|قاليوب|قلوب|قليو|كليوب|qalyub|qalyoub|qalioub|qalub|qalyob|kalyoub|kalyub/.test(raw) ||
      /قليوب|قاليوب|قلوب|qalyub|qalyoub|qalioub|qalub|kalyoub/.test(compact);
    if (hasQ && !hasB && !hasK) return { region: "قويسنا", townKey: "" };
    if (hasB && !hasQ && !hasK) return { region: "بنها_قليوب", townKey: "بنها" };
    if (hasK && !hasQ && !hasB) return { region: "بنها_قليوب", townKey: "قليوب" };
    if ((hasB || hasK) && !hasQ) return { region: "بنها_قليوب", townKey: "" };
    return null;
  }

  let cachedFacts = null;
  let revision = 0;
  let renderQueued = false;
  let followLatest = true;
  let ensuring = false;
  let chronicCache = null;
  const EMPTY = [];

  function inputs() {
    const getter = window.chronicGetAllRows;
    const count = window.chronicRowCount?.() || 0;
    if (!chronicCache || chronicCache.revision !== revision || chronicCache.getter !== getter || chronicCache.count !== count) {
      chronicCache = {
        revision,
        getter,
        count,
        rows: getter?.() || EMPTY,
        headers: window.chronicGetHeaders?.() || EMPTY
      };
    }
    return {
      reference: window.__REFERENCE_WORKFORCE__ || EMPTY,
      referenceReady: !!window.__REFERENCE_WORKFORCE_READY__,
      master: window.__ALL_DATA_MASTER || EMPTY,
      sources: window.__CHECKUP_EXECUTION_STATE__ || {},
      snapshot: window.__opmLabExecutive?.snapshot(),
      labs: window.__mohLab?.rows?.() || EMPTY,
      labInfo: window.__mohLab?.info?.() || {},
      chron: chronicCache.rows,
      headers: chronicCache.headers
    };
  }

  function facts() {
    const inp = inputs();
    const sig = [
      inp.reference, inp.reference.length, inp.referenceReady, window.__opmReferenceRevision,
      inp.master, inp.master.length, window.__dataRevision,
      inp.sources, inp.snapshot?.key, inp.labs, inp.chron, inp.headers,
      revision, window.__regionBasis, window.__banhaQalyoubSubFilter, window.__dashboardRegion, today()
    ];
    if (cachedFacts && sig.every((v, idx) => v === cachedFacts.sig[idx])) return cachedFacts;

    const bySap = new Map(), byNid = new Map(), masterMap = new Map();
    const oncologyResolveCache = new WeakMap(), refResolveCache = new WeakMap();
    const events = [], dates = [], now = today();

    function addIndex(map, key, item) {
      if (!key) return;
      let list = map.get(key);
      if (!list) map.set(key, list = []);
      list.push(item);
    }

    for (let idx = 0; idx < inp.master.length; idx++) {
      const row = inp.master[idx];
      const sap = id(row.sap || row.SAP);
      const nid = id(row.nid || row.nationalId || row["الرقم القومي"]);
      const key = (sap || nid) ? (sap + "|" + nid) : ("row:" + idx);
      let entry = masterMap.get(key);
      if (!entry) {
        entry = { ...row, sap, nid, surveyDates: new Set() };
        masterMap.set(key, entry);
        addIndex(bySap, sap, entry);
        addIndex(byNid, nid, entry);
      }
      if (!entry.workplace && row.workplace) entry.workplace = row.workplace;
      const d = day(row.date || row["تاريخ الاستبيان"] || row["التاريخ"] || row.surveyDate || row.survey_date);
      if (d && d <= now && (typeof window.done !== "function" || window.done(row))) {
        entry.surveyDates.add(d);
      }
    }

    for (const [key, entry] of [...masterMap]) {
      const matches = entry.sap && !entry.nid
        ? (bySap.get(entry.sap) || []).filter(x => x.nid)
        : entry.nid && !entry.sap
          ? (byNid.get(entry.nid) || []).filter(x => x.sap)
          : [];
      if (matches.length === 1) {
        const target = matches[0];
        for (const d of entry.surveyDates) target.surveyDates.add(d);
        if (!target.workplace) target.workplace = entry.workplace;
        masterMap.delete(key);
      }
    }
    bySap.clear();
    byNid.clear();
    for (const entry of masterMap.values()) {
      addIndex(bySap, entry.sap, entry);
      addIndex(byNid, entry.nid, entry);
    }

    const refSap = new Map(), refNid = new Map(), refMap = new Map();
    if (inp.referenceReady) {
      for (let idx = 0; idx < inp.reference.length; idx++) {
        const row = inp.reference[idx];
        const sap = id(row.sap || row.SAP);
        const nid = id(row.nid || row.nationalId);
        const key = sap ? ("s:" + sap) : nid ? ("n:" + nid) : ("row:" + idx);
        const existing = refMap.get(key);
        if (existing) {
          if (existing.nid && nid && existing.nid !== nid) existing.identityConflict = true;
        } else {
          refMap.set(key, { ...row, sap, nid });
        }
      }
    }
    for (const entry of refMap.values()) {
      addIndex(refSap, entry.sap, entry);
      addIndex(refNid, entry.nid, entry);
    }

    function resolve(obj, mode = "oncology") {
      const isRef = mode === "reference";
      const cache = isRef ? refResolveCache : oncologyResolveCache;
      const sapIdx = isRef ? refSap : bySap;
      const nidIdx = isRef ? refNid : byNid;
      if (cache.has(obj)) return cache.get(obj);

      const sap = id(obj.sap || obj.SAP);
      const nid = id(obj.nid || obj.nationalId);
      const sapList = (sap && sapIdx.get(sap)) || [];
      const nidList = (nid && nidIdx.get(nid)) || [];
      const candidates = (sap ? sapList : nidList).filter(x => (!sap || x.sap === sap) && (!nid || !x.nid || x.nid === nid));
      const matched = candidates.length === 1 ? candidates[0] : null;
      const conflict = sapList.some(x => x.identityConflict) || (sap && nid && (sapList.some(x => x.nid && x.nid !== nid) || nidList.some(x => x.sap && x.sap !== sap)));
      const merged = matched && !conflict
        ? { ...matched, ...Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== "" && v != null)) }
        : obj;
      const wp = text(merged.workplace || merged.workPlace || merged["موقع العمل"]);
      const empStatus = text(merged.empStatus);
      let reg = wp || (window.__regionBasis === "emp" && empStatus) ? window.__regionOf(merged) : "unknown";
      if (reg === "other") reg = "باقي_المواقع";
      if (!REGIONS.includes(reg)) reg = "unknown";
      const townOk = !window.__singleTown?.() || reg !== "بنها_قليوب" || window.__townMatches?.(merged) !== false;
      const out = { region: reg, town: townOk, person: merged, linked: !!matched, conflict: !!conflict };
      cache.set(obj, out);
      return out;
    }

    function resolveExcelRow(excelRow) {
      const opMatch = resolveOperatingStatusRegion(excelRow.operatingStatus || excelRow["موقف التشغيل"]);
      if (opMatch) {
        const single = window.__singleTown?.();
        let townOk = true;
        if (single && opMatch.region === "بنها_قليوب" && opMatch.townKey) {
          const wanted = norm(window.__banhaQalyoubSubFilter || single);
          if (wanted.includes("بنه")) townOk = opMatch.townKey === "بنها";
          else if (wanted.includes("قليو")) townOk = opMatch.townKey === "قليوب";
        }
        return { region: opMatch.region, town: townOk, fromOperatingStatus: true };
      }
      return resolve(excelRow);
    }

    function record(kind, obj, rawDate, key, extra = {}) {
      const d = day(rawDate);
      if (!d || d > now) return;
      const mode = ["periodic", "initiative", "periodicBooking", "repeat", "otherBooking", "initiativeBooking"].includes(kind) ? "reference" : "oncology";
      const res = resolve(obj, mode);
      if (res.town) {
        events.push({
          kind,
          region: res.region,
          date: d,
          key,
          personKey: window.__opmPersonKey?.(obj) || "",
          inWorkforce: res.linked,
          ...extra
        });
        dates.push({ date: d, region: extra.region || res.region });
      }
    }

    const peopleMap = new Map();
    for (const [key, entry] of masterMap) {
      const res = resolve(entry);
      if (!res.town) continue;
      const pKey = entry.sap ? ("s:" + entry.sap) : entry.nid ? ("n:" + entry.nid) : key;
      const existing = peopleMap.get(pKey);
      if (existing) {
        if (existing.region !== res.region || (existing.nid && entry.nid && existing.nid !== entry.nid)) existing.region = "unknown";
        existing.people.push(entry);
      } else {
        peopleMap.set(pKey, { key: pKey, region: res.region, nid: entry.nid, people: [entry] });
      }
    }

    const referencePopulation = [...refMap].map(([key, entry]) => ({ key, ...resolve(entry, "reference") })).filter(x => x.town);
    const population = [...peopleMap.values()].map(({ key, region }) => ({ key, region }));

    for (const p of peopleMap.values()) {
      for (const person of p.people) {
        for (const d of person.surveyDates) record("surveys", person, d, p.key, { region: p.region });
      }
    }

    const src = inp.sources;
    for (const kind of ["periodic", "initiative"]) {
      for (const [d, set] of src[kind]?.dateCounts || []) {
        for (const sap of set) record(kind, { sap: id(sap) }, d, id(sap));
      }
      if (kind === "periodic") {
        for (const [d, proto] of src.periodic?.bookingProtocolDates || []) {
          for (const sub of ["periodic", "repeat", "other"]) {
            for (const raw of proto[sub] || []) {
              const sap = id(text(raw).replace(/^s:/, ""));
              record(sub === "periodic" ? "periodicBooking" : sub === "repeat" ? "repeat" : "otherBooking", { sap }, d, sap + "|" + d);
            }
          }
        }
      } else {
        for (const [d, list] of src.initiative?.bookingDateCounts || []) {
          for (const raw of list) {
            const sap = id(text(raw).replace(/^s:/, ""));
            record("initiativeBooking", { sap }, d, sap + "|" + d);
          }
        }
      }
    }

    const colIdx = names => inp.headers.findIndex(h => names.some(n => norm(n) === norm(h)));
    const chronCols = {
      sap: colIdx(["sap", "الساب"]),
      nid: colIdx(["الرقم القومي", "nationalId", "nid"]),
      date: colIdx(["التاريخ", "date", "تاريخ الزيارة", "تاريخ الكشف"]),
      site: colIdx(["الموقع", "موقع العمل", "مكان العمل", "workplace"]),
      user: colIdx(["اليوزر", "user"])
    };
    inp.chron.forEach((row, idx) => {
      const obj = {
        sap: row[chronCols.sap],
        nid: row[chronCols.nid],
        workplace: row[chronCols.site] || row[chronCols.user]
      };
      record("chronic", obj, row[chronCols.date], (id(obj.sap) || id(obj.nid) || ("row:" + idx)) + "|" + day(row[chronCols.date]));
    });

    const tubeMap = new Map(), refusedMap = new Map();
    const doneKeys = new Set(
      (inp.snapshot?.events || [])
        .filter(ev => ["done", "drawn"].includes(ev.stage))
        .map(ev => [ev.type, id(ev.sap), id(ev.nid), day(ev.date)].join("|"))
    );
    for (const ev of inp.snapshot?.events || []) {
      const k = [ev.type, id(ev.sap), id(ev.nid), day(ev.date)].join("|");
      if (["done", "drawn"].includes(ev.stage) || doneKeys.has(k)) continue;
      const targetMap = ev.stage === "refused" ? refusedMap : tubeMap;
      const existing = targetMap.get(k);
      if (!existing || ev.stage === "started") targetMap.set(k, ev);
    }
    for (const [k, ev] of tubeMap) record(ev.stage === "started" ? "started" : "tubes", ev, ev.date, k);
    for (const [k, ev] of refusedMap) record("refused", ev, ev.date, k);

    const labMap = new Map();
    for (const labRow of inp.snapshot?.labs || []) {
      const k = [labRow.type, id(labRow.sap), id(labRow.nid), labRow.date].join("|") + (id(labRow.sap) || id(labRow.nid) ? "" : ("|row:" + labRow.index));
      const approved = !!window.__opmLabExecutive.hasApprovedResult(labRow);
      const existing = labMap.get(k);
      if (!existing || approved) labMap.set(k, { lab: labRow, approved });
    }
    for (const [k, { lab: labRow, approved }] of labMap) {
      record("lab", labRow.raw ? { ...labRow.raw, sap: labRow.sap, nid: labRow.nid } : labRow, labRow.date, k, { type: labRow.type, approved });
    }

    const ready = {
      reference: inp.referenceReady,
      master: inp.master.length > 0,
      periodic: !!src.periodic?.ready,
      initiative: !!src.initiative?.ready,
      chronic: !!window.chronicIsLoaded?.(),
      ours: !!inp.snapshot,
      lab: !!inp.snapshot
    };

    cachedFacts = {
      sig,
      input: inp,
      population,
      referencePopulation,
      events,
      dates,
      ready,
      resolve,
      resolveExcelRow,
      reports: new Map()
    };
    return cachedFacts;
  }

  function latest(region = $("dailyOpRegion")?.value || "all") {
    return facts().dates
      .filter(d => region === "all" || d.region === region)
      .reduce((acc, d) => (d.date > acc ? d.date : acc), "");
  }

  const FIELDS = [
    "referencePopulation", "population", "surveys", "surveyCumulative",
    "periodic", "periodicCumulative", "periodicBooking", "repeat", "periodicTotal", "otherBooking",
    "initiative", "initiativeCumulative", "initiativeBooking", "chronic",
    "ours", "oursFit", "oursPsa", "tubes", "started", "refused",
    "lab", "labFit", "labPsa", "approved", "pending", "matched", "missing", "conflicts"
  ];

  function aggregate(fromDate, toDate) {
    const f = facts();
    const to = toDate || today();
    const from = fromDate || "0000-01-01";
    const cacheKey = from + "|" + to;
    if (f.reports.has(cacheKey)) return f.reports.get(cacheKey);

    const inside = d => d >= from && d <= to;
    const buckets = Object.fromEntries(REGIONS.map(r => [r, Object.fromEntries(FIELDS.map(fld => [fld, new Set()]))]));
    for (const p of f.population) buckets[p.region].population.add(p.key);
    for (const p of f.referencePopulation) buckets[p.region].referencePopulation.add(p.key);

    for (const ev of f.events) {
      const b = buckets[ev.region];
      if (ev.date <= to && (ev.kind === "surveys" || (ev.inWorkforce && ["periodic", "initiative"].includes(ev.kind)))) {
        b[ev.kind === "surveys" ? "surveyCumulative" : (ev.kind + "Cumulative")].add(ev.key);
      }
      if (inside(ev.date)) {
        b[ev.kind]?.add(ev.key);
        if (ev.kind === "lab") {
          b[ev.type === "FIT" ? "labFit" : "labPsa"].add(ev.key);
          b[ev.approved ? "approved" : "pending"].add(ev.key);
        }
      }
    }

    const compared = window.__opmLabExecutive?.compare(from, to) || [];
    for (const item of compared) {
      const ex = item.excel;
      if (!ex || !inside(ex.doneDate || ex.date)) continue;
      const res = f.resolveExcelRow(ex);
      if (!res.town) continue;
      const b = buckets[res.region];
      const key = [ex.type, id(ex.sap), id(ex.nid), ex.doneDate || ex.date].join("|");
      b.ours.add(key);
      b[ex.type === "FIT" ? "oursFit" : "oursPsa"].add(key);
      b[item.lab ? "matched" : "missing"].add(key);
      if (item.identityWarning) b.conflicts.add(key);
    }

    // Compute exact per-person FIT+PSA (both) counts for both تسجيلنا and تسجيل المعمل
    const labByPerson = Object.fromEntries(REGIONS.map(r => [r, new Map()]));
    for (const ev of f.events) {
      if (ev.kind === "lab" && inside(ev.date)) {
        const pid = String(ev.key || "").split("|").slice(1, 3).join("|") || String(ev.key || "");
        const m = labByPerson[ev.region];
        let s = m.get(pid);
        if (!s) m.set(pid, s = new Set());
        if (ev.type === "FIT" || ev.type === "PSA") s.add(ev.type);
      }
    }
    const oursByPerson = Object.fromEntries(REGIONS.map(r => [r, new Map()]));
    for (const item of compared) {
      const exRow = item.excel;
      if (!exRow || !inside(exRow.doneDate || exRow.date)) continue;
      const res = f.resolveExcelRow(exRow);
      if (!res.town) continue;
      const pid = id(exRow.sap) || id(exRow.nid);
      if (!pid) continue;
      const m = oursByPerson[res.region];
      let s = m.get(pid);
      if (!s) m.set(pid, s = new Set());
      if (exRow.type === "FIT" || exRow.type === "PSA") s.add(exRow.type);
    }

    const regions = {};
    for (const r of REGIONS) {
      regions[r] = Object.fromEntries(FIELDS.map(fld => [fld, buckets[r][fld].size]));
      let lb = 0, ob = 0;
      for (const s of labByPerson[r].values()) if (s.has("FIT") && s.has("PSA")) lb++;
      for (const s of oursByPerson[r].values()) if (s.has("FIT") && s.has("PSA")) ob++;
      regions[r].labBoth = lb;
      regions[r].oursBoth = ob;
    }
    regions.all = Object.fromEntries(FIELDS.map(fld => [fld, REGIONS.reduce((sum, r) => sum + regions[r][fld], 0)]));
    regions.all.labBoth = REGIONS.reduce((sum, r) => sum + (regions[r].labBoth || 0), 0);
    regions.all.oursBoth = REGIONS.reduce((sum, r) => sum + (regions[r].oursBoth || 0), 0);
    for (const obj of Object.values(regions)) {
      obj.periodicTotal = obj.periodicBooking + obj.repeat;
      obj.labs = obj.lab;
      obj.fit = obj.labFit;
      obj.psa = obj.labPsa;
    }

    const report = { regions, ready: f.ready, input: f.input, from: fromDate, to: toDate };
    if (f.reports.size >= 40) f.reports.delete(f.reports.keys().next().value);
    f.reports.set(cacheKey, report);
    return report;
  }

  function chosenKeys(report, scope) {
    return scope === "all"
      ? REGIONS.filter(r => r !== "unknown" || FIELDS.some(fld => report.regions[r][fld]))
      : [scope];
  }

  // Daily trend series for the selected metric and region
  function buildDailyTrend(report, region, metric) {
    const f = facts();
    if (!report.ready[metric.source]) return { days: [], singleDayMode: false };
    const from = report.from || "";
    const to = report.to || today();
    const isSingleDay = !!(from && to && from === to);
    const kindFilter = metric.key === "surveys"
      ? ev => ev.kind === "surveys"
      : metric.key === "periodic"
        ? ev => ev.kind === "periodicBooking" || ev.kind === "repeat"
        : metric.key === "initiative"
          ? ev => ev.kind === "initiativeBooking"
          : metric.key === "lab"
            ? ev => ev.kind === "lab"
            : ev => ev.kind === "chronic";

    const byDate = new Map();
    for (const ev of f.events) {
      if (region !== "all" && ev.region !== region) continue;
      if (!kindFilter(ev)) continue;
      if (ev.date > to) continue;
      if (!isSingleDay && from && ev.date < from) continue;
      let set = byDate.get(ev.date);
      if (!set) byDate.set(ev.date, set = new Set());
      set.add(ev.key);
    }

    let sorted = [...byDate.entries()]
      .map(([date, set]) => ({ date, count: set.size }))
      .sort((a, b) => a.date.localeCompare(b.date));

    if (isSingleDay) {
      // Show the last 10 active workdays up to `to` for executive context
      sorted = sorted.slice(-10);
    } else if (sorted.length > 18) {
      sorted = sorted.slice(-18);
    }
    return { days: sorted, singleDayMode: isSingleDay, activeDate: isSingleDay ? to : "" };
  }

  const regionIcons = {
    bars: '<path d="M3 19V5m0 14h18M7 15v-4m5 4V7m5 8v-5"/>',
    survey: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 8h6m-6 4h6m-6 4h4"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 2 2 5-5"/>',
    shield: '<path d="M12 22s7-3 7-9V6l-7-3-7 3v7c0 6 7 9 7 9Z"/><path d="M9 12h6m-3-3v6"/>',
    lab: '<path d="M9 3h6m-5 0v7l-5 8a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-8V3m-6 12h8"/>',
    chronic: '<path d="M12 21s-7-4.35-9.2-8.4C1.2 9.6 2.8 6 6.4 6c2.1 0 3.6 1.1 4.6 2.5C12 7.1 13.5 6 15.6 6c3.6 0 5.2 3.6 3.6 6.6C17 16.65 12 21 12 21Z"/><path d="M8.5 12h2l1.2-2.2 1.6 4.4 1.2-2.2h1.5"/>',
    coverage: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5V12l6.05 6.05"/>',
    sample: '<path d="M8 3h8m-7 0v13a3 3 0 0 0 6 0V3m-6 8h6"/>',
    followup: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="m8 13 2 2 6-6M10 4V2h4v2"/>',
    trend: '<path d="M3 17l6-6 4 4 7-8"/><path d="M15 7h5v5"/>',
    table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18M9 4v16"/>',
    print: '<path d="M6 9V4h12v5M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="6" rx="1"/>'
  };

  const comparisonMetrics = [
    {
      key: "surveys",
      title: "الاستبيانات المنفّذة",
      icon: "survey",
      source: "master",
      field: "surveys",
      secondary: "population",
      secondaryLabel: "عمالة الأورام",
      badge: (report, region) => report.ready.master
        ? "تغطية " + percent(report.regions[region].surveyCumulative, report.regions[region].population)
        : ""
    },
    {
      key: "periodic",
      title: "الدوري والتردد",
      icon: "calendar",
      source: "periodic",
      field: "periodicTotal",
      secondary: "periodic",
      secondaryLabel: "الدوري المنفّذ",
      parts: [["periodicBooking", "حجز الدوري", "primary"], ["repeat", "التردد", "alternate"]],
      badge: (report, region) => report.ready.periodic
        ? `دوري ${num(report.regions[region].periodicBooking)} • تردد ${num(report.regions[region].repeat)}`
        : ""
    },
    {
      key: "initiative",
      title: "حجز المبادرة",
      icon: "shield",
      source: "initiative",
      field: "initiativeBooking",
      secondary: "initiative",
      secondaryLabel: "مسجّلون بالمبادرة",
      badge: (report, region) => (report.ready.initiative && report.ready.reference)
        ? "تغطية " + percent(report.regions[region].initiativeCumulative, report.regions[region].referencePopulation)
        : ""
    },
    {
      key: "lab",
      title: "تسجيلات المعمل",
      icon: "lab",
      source: "lab",
      field: "lab",
      parts: [["approved", "نتائج معتمدة", "primary"], ["pending", "دون نتيجة معتمدة", "waiting"]],
      badge: (report, region) => report.ready.lab
        ? "اعتماد " + percent(report.regions[region].approved, report.regions[region].lab)
        : ""
    },
    {
      key: "chronic",
      title: "الأمراض المزمنة",
      icon: "chronic",
      source: "chronic",
      field: "chronic",
      badge: (report, region) => {
        if (!report.ready.chronic) return "";
        const allC = report.regions.all.chronic;
        return region === "all"
          ? "زيارات الفترة"
          : (allC ? "حصة " + percent(report.regions[region].chronic, allC) : "زيارات الفترة");
      }
    }
  ];

  let selectedMetric = comparisonMetrics[0];
  let lastComparison = "";
  let lastMatrix = "";
  const scopeName = key => key === "all" ? "جميع المناطق" : (REGION_LABELS[key] || key);

  function regionalIcon(key) {
    return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${regionIcons[key] || ""}</svg>`;
  }

  function reportAmount(report, key, field, source) {
    return report.ready[source] ? report.regions[key][field] : null;
  }

  function regionalMetricTabs(report, region) {
    return `<div class="regional-metric-tabs" role="group" aria-label="مؤشر مقارنة المناطق">${comparisonMetrics.map(metric => {
      const total = reportAmount(report, region, metric.field, metric.source);
      const secondary = metric.secondary ? reportAmount(report, region, metric.secondary, metric.source) : null;
      const badge = metric.badge ? metric.badge(report, region) : "";
      return `<button type="button" class="regional-metric-tab" data-ex-metric="${metric.key}"
        aria-pressed="${selectedMetric === metric}" aria-controls="regional-chart regionalTrendCard">
        <span class="regional-metric-label"><span class="regional-icon">${regionalIcon(metric.icon)}</span><span>${metric.title}</span></span>
        <strong><bdi>${num(total)}</bdi></strong>
        <span class="regional-metric-foot">
          ${secondary === null ? "" : `<small>${metric.secondaryLabel} <bdi>${num(secondary)}</bdi></small>`}
          ${badge ? `<span class="regional-metric-pill">${esc(badge)}</span>` : ""}
        </span>
      </button>`;
    }).join("")}</div>`;
  }

  function areaBar(report, key, metric, region, maximum, periodTotal, rank) {
    const data = report.regions[key];
    const amount = data[metric.field];
    const parts = metric.parts || [[metric.field, metric.title, "primary"]];
    const details = metric.parts ? parts.map(([field, label]) => label + " " + num(data[field])) : [];
    const share = periodTotal ? percent(amount, periodTotal) : "";
    const label = [scopeName(key), metric.title + " " + num(amount), ...(share ? [share + " من الإجمالي"] : []), ...details].join("، ");
    return `<button type="button" class="regional-area" data-ex-region="${key}" data-ex-chart="${metric.key}"
      aria-pressed="${region === key}" aria-label="${esc(label)}" title="${esc(label)}" aria-controls="regionalComparison regionalDecision regionalBreakdown regionalMatrixCard">
      <span class="regional-area-name"><em class="regional-rank" aria-hidden="true">${rank}</em>${esc(scopeName(key))}</span>
      <span class="regional-area-measure"><strong><bdi>${num(amount)}</bdi></strong>${share ? `<small title="الحصة من الإجمالي"><bdi>${share}</bdi></small>` : ""}</span>
      <span class="regional-area-track" aria-hidden="true">${parts.map(([field, , tone]) => data[field] > 0
        ? `<i class="regional-tone-${tone}" style="--rg-fill:${(100 * data[field]) / maximum}%"></i>`
        : "").join("")}</span>
    </button>`;
  }

  function areaComparison(report, region) {
    const metric = selectedMetric;
    const keys = chosenKeys(report, "all");
    if (region !== "all" && !keys.includes(region)) keys.push(region);
    const periodTotal = report.regions.all[metric.field];
    keys.sort((a, b) => report.regions[b][metric.field] - report.regions[a][metric.field]);
    const ceiling = Math.max(1, ...keys.map(k => report.regions[k][metric.field]));
    const body = report.ready[metric.source]
      ? `<div class="regional-area-chart" role="group" aria-label="${metric.title} حسب المنطقة">
          ${keys.map((k, idx) => areaBar(report, k, metric, region, ceiling, periodTotal, idx + 1)).join("")}
        </div>`
      : '<p class="regional-empty">بيانات المؤشر غير متاحة الآن</p>';
    const legend = metric.parts && report.ready[metric.source]
      ? `<div class="regional-chart-key">${metric.parts.map(([, label, tone]) =>
        `<span class="regional-tone-${tone}"><i aria-hidden="true"></i>${label}</span>`).join("")}</div>`
      : "";
    return `<section id="regional-chart" class="regional-card regional-focus" aria-labelledby="regionalChartTitle">
      <header class="regional-card-head">
        <div><span class="regional-icon">${regionalIcon("bars")}</span><h2 id="regionalChartTitle">مقارنة المناطق</h2></div>
        <span class="regional-context">${metric.title}</span>
      </header>
      ${body}${legend}
    </section>`;
  }

  function regionalLabResults(report, region) {
    const available = report.ready.lab;
    const { lab, approved, pending, labFit, labPsa } = report.regions[region];
    const angle = lab ? (approved / lab) * 360 : 0;
    const body = available ? `<div class="regional-result-plot">
      <figure class="regional-result-ring" style="--rg-angle:${angle}deg" data-empty="${!lab}">
        <figcaption><strong><bdi>${percent(approved, lab)}</bdi></strong><span>نسبة اعتماد النتائج</span></figcaption>
      </figure>
      <div class="regional-result-side">
        <dl class="regional-result-key">
          <div><dt><i class="regional-tone-primary"></i>نتائج معتمدة</dt><dd><bdi>${num(approved)}</bdi></dd></div>
          <div><dt><i class="regional-tone-waiting"></i>دون نتيجة معتمدة</dt><dd><bdi>${num(pending)}</bdi></dd></div>
          <div class="regional-result-total"><dt>إجمالي التسجيلات</dt><dd><bdi>${num(lab)}</bdi></dd></div>
        </dl>
        <div class="regional-sample-types">
          <span><bdi>FIT</bdi> <strong><bdi>${num(labFit)}</bdi></strong></span>
          <span><bdi>PSA</bdi> <strong><bdi>${num(labPsa)}</bdi></strong></span>
        </div>
      </div>
    </div>` : '<p class="regional-empty">بيانات المعمل غير متاحة الآن</p>';
    return `<section id="regionalLabResults" class="regional-card regional-lab-results" aria-labelledby="regionalLabResultsTitle">
      <header class="regional-card-head">
        <div><span class="regional-icon">${regionalIcon("lab")}</span><h2 id="regionalLabResultsTitle">نتائج المعمل</h2></div>
        <span class="regional-context">${esc(scopeName(region))}</span>
      </header>
      ${body}
    </section>`;
  }

  function regionalTrendCard(report, region) {
    const metric = selectedMetric;
    const { days, singleDayMode, activeDate } = buildDailyTrend(report, region, metric);
    if (!report.ready[metric.source]) {
      return `<section id="regionalTrendCard" class="regional-card regional-trend-card" aria-labelledby="regionalTrendTitle">
        <header class="regional-card-head">
          <div><span class="regional-icon">${regionalIcon("trend")}</span><h2 id="regionalTrendTitle">التطور اليومي للأداء</h2></div>
          <span class="regional-context">${metric.title}</span>
        </header>
        <p class="regional-empty">بيانات التطور اليومي غير متاحة الآن</p>
      </section>`;
    }
    if (!days.length) {
      return `<section id="regionalTrendCard" class="regional-card regional-trend-card" aria-labelledby="regionalTrendTitle">
        <header class="regional-card-head">
          <div><span class="regional-icon">${regionalIcon("trend")}</span><h2 id="regionalTrendTitle">التطور اليومي للأداء</h2></div>
          <span class="regional-context">${metric.title}</span>
        </header>
        <p class="regional-empty">لا توجد تسجيلات يومية لهذا المؤشر في الفترة المختارة</p>
      </section>`;
    }
    const maxVal = Math.max(1, ...days.map(d => d.count));
    const sumVal = days.reduce((s, d) => s + d.count, 0);
    const avgVal = Math.round(sumVal / days.length);
    const peak = days.reduce((best, d) => (d.count > best.count ? d : best), days[0]);
    const subtitle = singleDayMode
      ? `آخر ${days.length} أيام عمل نشطة`
      : `${days.length} يوم عمل في الفترة`;

    return `<section id="regionalTrendCard" class="regional-card regional-trend-card" aria-labelledby="regionalTrendTitle">
      <header class="regional-card-head">
        <div><span class="regional-icon">${regionalIcon("trend")}</span><h2 id="regionalTrendTitle">التطور اليومي للأداء</h2></div>
        <div class="regional-trend-meta">
          <span class="regional-context">${metric.title} • ${subtitle}</span>
          <span class="regional-trend-stat">المتوسط اليومي: <strong><bdi>${num(avgVal)}</bdi></strong></span>
          <span class="regional-trend-stat">أعلى يوم: <strong><bdi>${num(peak.count)}</bdi></strong> <small>(${fmtShort(peak.date)})</small></span>
        </div>
      </header>
      <div class="regional-trend-bars" role="group" aria-label="التطور اليومي لمؤشر ${metric.title}">
        ${days.map(d => {
          const h = Math.max(6, Math.round((d.count / maxVal) * 100));
          const isCurrent = activeDate && d.date === activeDate;
          const isPeak = d.date === peak.date && days.length > 1;
          return `<button type="button" class="regional-trend-col${isCurrent ? " is-active" : ""}${isPeak ? " is-peak" : ""}"
            data-ex-day="${d.date}" title="${fmt(d.date)}: ${num(d.count)} — اضغط لعرض هذا اليوم" aria-label="${fmt(d.date)}: ${num(d.count)}">
            <span class="regional-trend-val"><bdi>${num(d.count)}</bdi></span>
            <span class="regional-trend-bar-wrap" aria-hidden="true"><i style="height:${h}%"></i></span>
            <span class="regional-trend-date"><bdi>${fmtShort(d.date)}</bdi></span>
          </button>`;
        }).join("")}
      </div>
    </section>`;
  }

  function renderMatrix(report, activeRegion) {
    const host = $("regionalMatrixWrap");
    if (!host) return;
    const keys = chosenKeys(report, "all");
    const rows = [...keys, "all"];
    const html = `<div class="regional-table-scroll">
      <table class="regional-matrix-table">
        <thead>
          <tr>
            <th>المنطقة</th>
            <th>عمالة الأورام</th>
            <th>الاستبيانات</th>
            <th>تغطية الاستبيان</th>
            <th>الدوري والتردد</th>
            <th>حجز المبادرة</th>
            <th>الأمراض المزمنة</th>
            <th>تسجيلات المعمل</th>
            <th>مطابقة تسجيلنا</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map(key => {
            const d = report.regions[key];
            const isTotal = key === "all";
            const isSelected = !isTotal && activeRegion === key;
            const surveyCov = report.ready.master ? pct(d.surveyCumulative, d.population) : 0;
            const labRate = report.ready.lab && d.lab ? percent(d.approved, d.lab) : "—";
            const matchRate = report.ready.ours && d.ours ? percent(d.matched, d.ours) : "—";
            return `<tr class="${isTotal ? "is-total" : "is-region"}${isSelected ? " is-selected" : ""}"${isTotal ? "" : ` data-ex-region="${key}" tabindex="0" role="button" aria-pressed="${isSelected}"`}>
              <td class="rg-col-name">
                <strong>${esc(isTotal ? "الإجمالي العام" : scopeName(key))}</strong>
                ${isSelected ? '<span class="rg-active-dot">محدد</span>' : ""}
              </td>
              <td><bdi>${num(reportAmount(report, key, "population", "master"))}</bdi></td>
              <td><strong><bdi>${num(reportAmount(report, key, "surveys", "master"))}</bdi></strong></td>
              <td class="rg-col-cov">
                <div class="rg-mini-bar-wrap">
                  <span><bdi>${report.ready.master ? percent(d.surveyCumulative, d.population) : "—"}</bdi></span>
                  <i class="rg-mini-track" aria-hidden="true"><b style="width:${surveyCov.toFixed(1)}%"></b></i>
                </div>
              </td>
              <td>
                <strong><bdi>${num(reportAmount(report, key, "periodicTotal", "periodic"))}</bdi></strong>
                ${report.ready.periodic ? `<small class="rg-sub"><bdi>${num(d.periodicBooking)}</bdi> دوري • <bdi>${num(d.repeat)}</bdi> تردد</small>` : ""}
              </td>
              <td><strong><bdi>${num(reportAmount(report, key, "initiativeBooking", "initiative"))}</bdi></strong></td>
              <td><strong><bdi>${num(reportAmount(report, key, "chronic", "chronic"))}</bdi></strong></td>
              <td>
                <strong><bdi>${num(reportAmount(report, key, "lab", "lab"))}</bdi></strong>
                ${report.ready.lab ? `<small class="rg-sub">اعتماد ${labRate}</small>` : ""}
              </td>
              <td>
                <strong><bdi>${report.ready.ours ? `${num(d.matched)} / ${num(d.ours)}` : "—"}</bdi></strong>
                ${report.ready.ours ? `<small class="rg-sub${d.missing > 0 ? " is-warn" : " is-ok"}">${d.missing > 0 ? `متبقي ${num(d.missing)}` : `مطابق ${matchRate}`}</small>` : ""}
              </td>
            </tr>`;
          }).join("")}
        </tbody>
      </table>
    </div>`;
    if (lastMatrix === html) return;
    lastMatrix = html;
    host.innerHTML = html;
  }

  function comparisonBody(report, region) {
    return regionalMetricTabs(report, region)
      + `<div class="regional-main-charts">${areaComparison(report, region)}${regionalLabResults(report, region)}</div>`
      + regionalTrendCard(report, region);
  }

  function renderComparison(report, region) {
    const reset = $("regionalResetScope");
    if (reset) reset.hidden = region === "all";
    const scope = $("regionalSummaryScope");
    if (scope && scope.textContent !== scopeName(region)) scope.textContent = scopeName(region);

    const periodBadge = $("regionalActivePeriod");
    if (periodBadge) {
      const fStr = report.from ? fmt(report.from) : "";
      const tStr = report.to ? fmt(report.to) : "";
      const label = !fStr && !tStr
        ? "كامل الفترة المسجلة"
        : fStr === tStr
          ? (followLatest ? "آخر يوم عمل: " + fStr : "يوم: " + fStr)
          : `${fStr || "البداية"} — ${tStr || fmt(today())}`;
      if (periodBadge.textContent !== label) periodBadge.textContent = label;
    }

    const host = $("regionalComparison");
    const html = comparisonBody(report, region);
    if (lastComparison === html) return;
    const active = document.activeElement;
    const restore = host.contains(active) ? active.closest("[data-ex-metric],[data-ex-region]") : null;
    lastComparison = html;
    host.innerHTML = html;
    if (restore) {
      const { exRegion, exMetric, exChart } = restore.dataset;
      const button = [...host.querySelectorAll("[data-ex-metric],[data-ex-region]")].find(candidate =>
        exMetric ? candidate.dataset.exMetric === exMetric : candidate.dataset.exRegion === exRegion && candidate.dataset.exChart === exChart
      );
      (button || $("dailyOpRegion")).focus({ preventScroll: true });
    }
  }

  function coverageMeasure(label, part, total) {
    const available = part !== null && total !== null;
    return `<div class="regional-coverage-row">
      <div><h3>${label}</h3><strong><bdi>${available ? percent(part, total) : "—"}</bdi></strong></div>
      <span class="regional-bar-track" aria-hidden="true"><i class="regional-bar-part-0" style="--rg-fill:${available ? pct(part, total) : 0}%"></i></span>
      <small>${available ? `<bdi>${num(part)}</bdi> من <bdi>${num(total)}</bdi>` : "البيانات غير متاحة"}</small>
    </div>`;
  }

  function matchingChart(report, region) {
    const data = report.regions[region];
    const available = report.ready.ours;
    const r = 43, length = 2 * Math.PI * r;
    const recorded = available ? data.ours : null;
    const matched = available ? data.matched : null;
    const missing = available ? data.missing : null;
    const rate = percent(matched, recorded);
    const arc = (pct(matched, recorded) * length / 100).toFixed(4);
    const measures = [
      ["تسجيلاتنا المؤكّدة", recorded],
      ["طابقت المعمل", matched],
      ["تحتاج تسجيل المعمل", missing],
      ["تسليم أنابيب FIT", available ? data.tubes : null]
    ];
    return `<figure class="regional-match-ring">
      <svg viewBox="0 0 108 108" aria-hidden="true">
        <circle class="regional-ring-track" cx="54" cy="54" r="${r}" />
        ${matched > 0 ? `<circle class="regional-ring-value" cx="54" cy="54" r="${r}"
          stroke-dasharray="${arc} ${length}" transform="rotate(-90 54 54)" />` : ""}
      </svg>
      <figcaption><strong><bdi>${rate}</bdi></strong><span>نسبة المطابقة</span></figcaption>
    </figure>
    <div class="regional-match-info">
      <dl>${measures.map(([label, amount]) => `<div><dt>${label}</dt><dd><bdi>${num(amount)}</bdi></dd></div>`).join("")}</dl>
      ${available ? `<div class="regional-sample-types">
        <span><bdi>FIT</bdi> <strong><bdi>${num(data.oursFit)}</bdi></strong></span>
        <span><bdi>PSA</bdi> <strong><bdi>${num(data.oursPsa)}</bdi></strong></span>
        ${data.conflicts > 0 ? `<span class="is-conflict">تعارض هوية <strong><bdi>${num(data.conflicts)}</bdi></strong></span>` : ""}
      </div>` : ""}
    </div>`;
  }

  function render() {
    const panel = $("dailyRegionalOperationsPanel");
    if (!panel || document.body.dataset.activeTab !== "regionalDaily") return;
    const region = $("dailyOpRegion").value || "all";
    const from = $("dailyOpDateFrom");
    const to = $("dailyOpDateTo");
    if (followLatest) from.value = to.value = latest(region) || (region === "all" ? "" : latest("all"));
    if (from.value && to.value && from.value > to.value) [from.value, to.value] = [to.value, from.value];

    const report = aggregate(from.value, to.value);
    const { regions, ready, input } = report;
    const counts = regions[region];
    const value = (field, source) => reportAmount(report, region, field, source);

    const stale = !!(input.sources.cached || input.sources.error || (input.snapshot?.info && !input.snapshot.info.fresh)) ||
      [...(window.__opmGatewayRequests?.values() || [])].some(request =>
        !request.retired &&
        (!request.endpoint || request.endpoint === window.OPM_GATEWAY_URL) &&
        ["checkup", "reference", "lab", "labRefs", "chronic"].includes(request.source) &&
        (request.stale || request.checkFailed)
      );

    const dateStatus = followLatest && !from.value ? "لا يوجد يوم عمل مسجّل" : "";
    const sourceStatus = !Object.values(ready).every(Boolean)
      ? "بعض المصادر قيد التحميل أو التحقق"
      : stale ? "يُعرض آخر تحديث متاح" : "";

    $("regionalFilterNotice").hidden = !(dateStatus || sourceStatus);
    if ($("dailyRegionalLastDay").textContent !== dateStatus) $("dailyRegionalLastDay").textContent = dateStatus;
    if ($("dailyRegionalSourceState").textContent !== sourceStatus) $("dailyRegionalSourceState").textContent = sourceStatus;

    $("ex143Population").textContent = "حتى " + fmt(to.value || today());
    const reference = value("referencePopulation", "reference");
    $("ex143Coverage").innerHTML = [
      ["الاستبيانات", value("surveyCumulative", "master"), value("population", "master")],
      ["الدوري", value("periodicCumulative", "periodic"), reference],
      ["المبادرة", value("initiativeCumulative", "initiative"), reference]
    ].map(vals => coverageMeasure(...vals)).join("");

    $("ex143MatchRate").textContent = scopeName(region);
    $("ex143Journey").innerHTML = matchingChart(report, region);

    const followups = [
      {
        label: "عينات تحتاج تسجيل المعمل",
        amount: value("missing", "ours"),
        tab: "dailyLab",
        hint: "فتح متابعة المعامل",
        severity: "warn"
      },
      {
        label: "نتائج معمل قيد الاعتماد",
        amount: value("pending", "lab"),
        tab: "dailyLab",
        hint: "مراجعة النتائج",
        severity: "warn"
      },
      {
        label: "تعارض هوية في المطابقة",
        amount: value("conflicts", "ours"),
        tab: "dailyLab",
        hint: "فحص التطابق",
        severity: "danger"
      },
      {
        label: "موظفون متبقون للاستبيانات",
        amount: ready.master ? Math.max(0, counts.population - counts.surveyCumulative) : null,
        tab: "survey",
        hint: "فتح الاستبيانات",
        severity: "info"
      }
    ];

    $("regionalDecision").innerHTML = followups.map(item => {
      const hasAlert = item.amount !== null && item.amount > 0;
      const state = item.amount === null ? "neutral" : hasAlert ? item.severity : "ok";
      return `<div data-state="${state}"${hasAlert ? ' data-attention="true"' : ""}>
        <button type="button" class="regional-priority-btn" data-ex-jump="${item.tab}" title="${esc(item.hint)}">
          <div class="regional-priority-copy">
            <dt>${item.label}</dt>
            <span class="regional-priority-hint">${item.amount === 0 ? "مكتمل بدون متأخرات" : item.hint + " ←"}</span>
          </div>
          <dd><bdi>${num(item.amount)}</bdi></dd>
        </button>
      </div>`;
    }).join("");

    renderComparison(report, region);
    renderMatrix(report, region);
    window.__dailyRegionalSummary = regions;
    window.__opmExecutiveReport = { ...report, scope: region };
    document.dispatchEvent(new CustomEvent("opmExecutiveReportRendered", { detail: { scope: region } }));
  }

  function exportData(report, scope) {
    const { ready, regions } = report;
    const cols = [
      ["population", "master"], ["surveys", "master"], ["periodic", "periodic"], ["periodicBooking", "periodic"],
      ["repeat", "periodic"], ["periodicTotal", "periodic"], ["initiative", "initiative"], ["initiativeBooking", "initiative"],
      ["chronic", "chronic"], ["ours", "ours"], ["oursFit", "ours"], ["oursPsa", "ours"],
      ["lab", "lab"], ["approved", "lab"], ["pending", "lab"], ["matched", "ours"], ["missing", "ours"],
      ["referencePopulation", "reference"]
    ];
    return [
      [
        "المنطقة", "عمالة الأورام", "الاستبيانات في الفترة", "الدوري SAP", "حجز دوري", "تردد",
        "إجمالي الدوري والتردد", "المبادرة SAP", "حجز المبادرة", "كشف المزمنة",
        "عيناتنا المؤكدة", "FIT عندنا", "PSA عندنا", "المعمل في الفترة", "معتمد", "غير معتمد",
        "مطابق لعيناتنا", "يحتاج تسجيل المعمل", "عمالة الدوري والمبادرة", "من", "إلى"
      ],
      ...chosenKeys(report, scope).concat(scope === "all" ? ["all"] : []).map(key => [
        REGION_LABELS[key],
        ...cols.map(([fld, src]) => ready[src] ? regions[key][fld] : "غير متاح"),
        report.from || "بداية البيانات",
        report.to || today()
      ])
    ];
  }

  function schedule() {
    if (!renderQueued) {
      renderQueued = true;
      requestAnimationFrame(() => {
        renderQueued = false;
        render();
      });
    }
  }

  function setPreset(preset) {
    followLatest = preset === "latest";
    window.__dailyRegionalFollowLatest = followLatest;
    const now = today();
    const fromVal = preset === "month"
      ? now.slice(0, 8) + "01"
      : preset === "week"
        ? (() => {
          const dt = new Date(now + "T12:00:00Z");
          dt.setUTCDate(dt.getUTCDate() - (dt.getUTCDay() + 1) % 7);
          return dt.toISOString().slice(0, 10);
        })()
        : preset === "today" ? now : "";
    if (!followLatest) {
      $("dailyOpDateFrom").value = fromVal;
      $("dailyOpDateTo").value = preset === "all" ? "" : now;
    }
    document.querySelectorAll("[data-daily-preset]").forEach(btn =>
      btn.setAttribute("aria-pressed", String(btn.dataset.dailyPreset === preset))
    );
    render();
  }

  async function ensure() {
    if (!ensuring && document.body.dataset.activeTab === "regionalDaily") {
      ensuring = true;
      try {
        const tasks = [];
        if (!window.__REFERENCE_WORKFORCE_READY__) tasks.push(Promise.resolve().then(() => window.loadLookupSheet?.(false)));
        if (!window.__CHECKUP_EXECUTION_STATE__?.loaded) tasks.push(Promise.resolve().then(() => window.loadCheckupSourceSheets?.(false)));
        if (!window.__opmLabExecutive?.snapshot()) tasks.push(Promise.resolve().then(() => window.__opmEnsureLabSources?.()));
        await Promise.allSettled(tasks);
      } finally {
        ensuring = false;
        schedule();
      }
    }
  }

  function init() {
    const panel = $("dailyRegionalOperationsPanel");
    if (!panel) return;
    const select = $("dailyOpRegion");
    select.value = REGIONS.includes(window.__dashboardRegion) ? window.__dashboardRegion : "all";
    for (const host of panel.querySelectorAll("[data-region-icon]")) {
      host.innerHTML = regionalIcon(host.dataset.regionIcon);
    }

    panel.addEventListener("click", event => {
      const preset = event.target.closest("[data-daily-preset]");
      if (preset) {
        setPreset(preset.dataset.dailyPreset);
        return;
      }
      const metric = event.target.closest("[data-ex-metric]");
      if (metric) {
        const selected = comparisonMetrics.find(item => item.key === metric.dataset.exMetric);
        if (selected && selected !== selectedMetric) {
          selectedMetric = selected;
          render();
        }
        return;
      }
      const dayBtn = event.target.closest("[data-ex-day]");
      if (dayBtn && dayBtn.dataset.exDay) {
        followLatest = false;
        window.__dailyRegionalFollowLatest = false;
        $("dailyOpDateFrom").value = dayBtn.dataset.exDay;
        $("dailyOpDateTo").value = dayBtn.dataset.exDay;
        panel.querySelectorAll("[data-daily-preset]").forEach(btn => btn.setAttribute("aria-pressed", "false"));
        render();
        return;
      }
      const jumpBtn = event.target.closest("[data-ex-jump]");
      if (jumpBtn && jumpBtn.dataset.exJump) {
        const targetTab = document.querySelector(`[data-dashboard-tab="${jumpBtn.dataset.exJump}"]`);
        if (targetTab) targetTab.click();
        return;
      }
      const row = event.target.closest("[data-ex-region]");
      if (row && (row.dataset.exRegion === "all" || REGIONS.includes(row.dataset.exRegion))) {
        const key = row.dataset.exRegion;
        select.value = key === select.value ? "all" : key;
        render();
        if (row.id === "regionalResetScope") select.focus({ preventScroll: true });
      }
    });

    panel.addEventListener("keydown", event => {
      if (event.key !== "Enter" && event.key !== " ") return;
      const tr = event.target.closest("tr[data-ex-region]");
      if (!tr) return;
      event.preventDefault();
      tr.click();
    });

    for (const input of [$("dailyOpDateFrom"), $("dailyOpDateTo")]) {
      input.addEventListener("change", () => {
        if (!input.validity.valid) return;
        followLatest = false;
        window.__dailyRegionalFollowLatest = false;
        panel.querySelectorAll("[data-daily-preset]").forEach(btn => btn.setAttribute("aria-pressed", "false"));
        render();
      });
    }

    select.addEventListener("change", render);

    const printBtn = $("ex143Print");
    if (printBtn) {
      printBtn.addEventListener("click", () => {
        const det = $("regionalBreakdown");
        if (det) det.open = true;
        window.print();
      });
    }

    $("ex143Export").addEventListener("click", async () => {
      const report = window.__opmExecutiveReport;
      if (!report) return;
      try {
        await window.__ensureExportLibraries?.();
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(exportData(report, report.scope)), "الموقف التنفيذي");
        await window.__downloadReadyExcel(workbook, "الموقف_التنفيذي_" + (report.to || today()) + ".xlsx");
      } catch (error) {
        window.uiToast?.("تعذر تجهيز التقرير: " + error.message);
      }
    });

    for (const name of ["dataUpdated", "referenceWorkforceUpdated", "lookupUpdated", "checkupSourcesUpdated", "mohLabUpdated", "chronicDataUpdated", "opmLabSnapshotUpdated"]) {
      document.addEventListener(name, () => { revision++; schedule(); });
    }
    document.addEventListener("opmGatewaySettled", schedule);
    document.addEventListener("dashboardRegionChanged", () => {
      const reg = window.__dashboardRegion || "all";
      select.value = REGIONS.includes(reg) ? reg : "all";
      revision++;
      schedule();
    });

    new MutationObserver(() => {
      if (document.body.dataset.activeTab === "regionalDaily") {
        schedule();
        ensure();
      }
    }).observe(document.body, { attributes: true, attributeFilter: ["data-active-tab"] });

    setPreset("latest");
    ensure();
  }

  window.__opmLatestWorkDay = latest;
  window.setDailyRegionalPreset = setPreset;
  window.renderDailyRegionalData = render;
  window.__opmExecutive = { facts, aggregate, latest, exportData };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
