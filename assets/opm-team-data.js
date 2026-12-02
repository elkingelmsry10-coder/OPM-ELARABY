(() => {
  "use strict";
  const start = "2026-01-01";
  const end = "2026-11-30";
  const recordsBook = "1Ln-hAr4e3lbVU5bOltC7RFKo_OfCrinBtpPUd6z4pmI";
  const mohBook = "1zUal4mM2_m9HKDkku0Efk_zKNbIK5QI65xHt2a3xHP8";
  const sources = {
    periodic: {
      label: "الكشف الدوري", book: recordsBook, gid: "1221154039",
      query: "select B,E,F,G,H,I,J,K,L"
    },
    initiative: {
      label: "المبادرات", book: recordsBook, gid: "1143929980",
      query: "select B,E,F,H,M"
    },
    lab: { label: "المعمل · Excel_Sync", book: mohBook, sheet: "Excel_Sync" }
  };
  const roles = {
    nurse: ["التمريض", "تمريض"], admin: ["الإداريون", "إداري"],
    doctor: ["الأطباء", "طبيب"], supervisor: ["الإشراف", "إشراف"]
  };
  // Each metric has its own unit, attribution field and source column.
  const metrics = {
    doctor: ["حالات الكشف · الطبيب", "حالة", "periodic", "doctor", ["عدد الحالات"]],
    responsible: ["حالات الكشف · المسؤول", "حالة", "periodic", "responsible", ["عدد الحالات"]],
    p1: ["كشف P1", "حالة", "periodic", "doctor", ["P1"]],
    p2: ["كشف P2", "حالة", "periodic", "doctor", ["P2"]],
    pee: ["كشف PEE", "حالة", "periodic", "doctor", ["PEE"]],
    consultation: ["الاستشارات", "استشارة", "periodic", "doctor", ["Consulation", "Consultation", "الاستشارات"]],
    hearing: ["السمعيات", "فحص", "periodic", "doctor", ["Audio", "السمعيات"]],
    surveys: ["مراجعة الاستبيانات", "مراجعة", "initiative", "responsible", ["اجمالي ما تم مراجعته لعمل الاستبيان"]],
    newSurvey: ["استبيانات جديدة", "استبيان", "initiative", "responsible", ["عمل استبيان علي الوزارة"]],
    chronic: ["متابعة الأمراض المزمنة", "حالة", "initiative", "responsible", ["مبادرة الامراض المزمنة"]],
    fitTube: ["تسليم أنبوبة FIT", "تسليم", "lab", "officer", ["موقف تحليل ال fit", "موقف تحليل fit"], ["تم تسليم الانبوبة"]],
    fitSample: ["استلام عينة FIT", "استلام", "lab", "officer", ["موقف استلام انبوبة ال fit", "موقف استلام انبوبة الfit", "موقف استلام انبوبة fit"], ["نعم"]],
    psa: ["سحب عينة PSA", "سحب", "lab", "officer", ["موقف تحليل ال PSA", "موقف تحليل psa"], ["تم سحب العينة"]]
  };
  const actorHeaders = {
    doctor: ["Doctor", "الطبيب", "اسم الطبيب"],
    responsible: ["responsible", "المسؤول", "المسئول", "المسؤول عن التنفيذ", "اسم المسؤول"],
    officer: ["مسئول العيادة", "مسؤول العيادة", "مسؤل العيادة", "اسم مسئول العيادة", "اسم مسؤول العيادة", "clinic officer"]
  };
  const firstNameVariants = new Map([["hesham", "هشام"], ["ramy", "رامي"], ["esraa", "اسراء"]]);
  const digits = value => String(value ?? "").replace(/[٠-٩۰-۹]/g, value => "٠١٢٣٤٥٦٧٨٩".includes(value)
    ? "٠١٢٣٤٥٦٧٨٩".indexOf(value) : "۰۱۲۳۴۵۶۷۸۹".indexOf(value));
  const normalize = value => digits(value).normalize("NFKC")
    .replace(/[\u200e\u200f\uFEFF\u061c\u064b-\u065fـ]/g, "")
    .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ئ/g, "ي")
    .replace(/\s+/g, " ").trim().toLowerCase();
  const cleanName = value => normalize(value)
    .replace(/^(?:(?:(?:ال)?دكتوره?|د|ا|م|تمريض)\s*[.\/:]\s*|(?:(?:ال)?دكتوره?|د)\s+)/, "")
    .replace(/(^|\s)عبد\s+(?=ال)/g, "$1عبد")
    .replace(/^["'«»]+|["'«».]+$/g, "").trim();
  const normalizeCode = value => digits(value).trim().replace(/^0+(?=\d)/, "");
  function prepareRoster(payload) {
    if (payload?.schema !== 'opm-team-roster-v1' || !Array.isArray(payload.people) || !payload.people.length) {
      throw new Error("schema");
    }
    const ids = new Set();
    const people = payload.people.map(person => {
      const { id, name, role, site, labExcluded = false } = person || {};
      if (typeof id !== "string" || !/^\d+$/.test(id) || ids.has(id) ||
          !Object.hasOwn(roles, role) || typeof name !== "string" || !name.trim() ||
          typeof site !== "string" || !site.trim() || typeof labExcluded !== "boolean") throw new Error("schema");
      ids.add(id);
      return { id, name, role, site, labExcluded };
    });
    return { people };
  }

  function makeLookup(staff, knownPartners = []) {
    const full = new Map();
    const firstWord = new Map();
    const word = new Map();
    const ids = new Map();
    function add(index, key, person) {
      if (!key) return;
      if (!index.has(key)) index.set(key, new Set());
      index.get(key).add(person);
    }
    for (const person of staff) {
      const key = cleanName(person.name);
      const tokens = key.split(" ");
      add(full, key, person);
      add(firstWord, tokens[0], person);
      for (const token of tokens) if (token.length >= 3) add(word, token, person);
      ids.set(person.id, person);
    }
    const unique = candidates => candidates?.size === 1 ? candidates.values().next().value : candidates?.size ? null : undefined;
    const find = value => {
      const normalized = cleanName(value);
      if (!normalized) return undefined;
      const name = firstNameVariants.get(normalized) || normalized;
      if (/^\d+$/.test(name)) return ids.get(normalizeCode(name));
      if (full.has(name)) return unique(full.get(name));
      const tokens = name.split(" ");
      const first = firstWord.get(tokens[0]);
      if (tokens.length === 1) return unique(first || word.get(name));
      const candidates = new Set();
      for (const person of first || []) {
        const words = cleanName(person.name).split(" ");
        let position = 0;
        for (const token of words) if (token === tokens[position]) position++;
        if (position === tokens.length) candidates.add(person);
      }
      return unique(candidates);
    };
    const resolveParts = parts => {
      const matches = parts.map(find);
      return { people: [...new Set(matches.filter(Boolean))], parts, unresolved: matches.some(value => !value) };
    };
    return value => {
      const exact = find(value);
      if (exact) return { people: [exact], parts: [value], unresolved: false };
      if (exact === null) return { people: [], parts: [value], unresolved: true };
      const text = cleanName(value);
      const explicit = text.split(/\s+و\s+|\s*[,،&+؛;/\n]\s*/u).map(part => part.trim()).filter(Boolean);
      if (explicit.length > 1) return resolveParts(explicit);
      // Split an attached conjunction only with known participants or a reviewed partner alias.
      const attached = text.split(/\s+و(?=\S)/u).filter(Boolean);
      if (attached.length > 1) {
        const combined = resolveParts(attached);
        if (combined.people.length > 1 && !combined.unresolved) return combined;
        if (combined.people.length >= 1 && attached.every(name => find(name) || knownPartners.includes(cleanName(name)))) return combined;
      }
      return { people: [], parts: [value], unresolved: true };
    };
  }

  function isoDate(cell) {
    const value = digits(cell?.v ?? cell?.f).trim();
    const formatted = digits(cell?.f).trim();
    const gviz = value.match(/^Date\((\d{4}),(\d{1,2}),(\d{1,2})(?:,.*)?\)$/);
    const iso = value.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[ T]|$)/);
    const local = (formatted || value).match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})(?:[ T]|$)/);
    let date;
    if (gviz) {
      date = new Date(Date.UTC(+gviz[1], +gviz[2], +gviz[3]));
      if (date.getUTCMonth() !== +gviz[2] || date.getUTCDate() !== +gviz[3]) return "";
    }
    else if (iso || local) {
      const [year, month, day] = iso ? iso.slice(1) : [local[3], local[2], local[1]];
      const [y, m, d] = [Number(year), Number(month), Number(day)];
      date = new Date(Date.UTC(y, m - 1, d));
      if (date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return "";
    } else if (typeof cell?.v === "number" && cell.v >= 40000 && cell.v <= 60000) {
      date = new Date(Date.UTC(1899, 11, 30) + Math.floor(cell.v) * 86400000);
    }
    return date?.toISOString().slice(0, 10) || "";
  }

  function quantity(cell) {
    const value = digits(cell?.v ?? cell?.f).replace(/[٬,\s]/g, "");
    return /^\d+$/.test(value) && Number.isSafeInteger(Number(value)) ? Number(value) : 0;
  }

  function prepareSource(key, payload) {
    const table = payload?.table;
    if (!Array.isArray(table?.rows) || !Array.isArray(table?.cols)) throw new Error("schema");
    const headers = table.cols.map(column => normalize(column.label));
    const column = aliases => headers.findIndex(header => aliases.some(alias => normalize(alias) === header));
    const dateCol = column(key === "lab" ? ["تاريخ حضور المعمل", "تاريخ حضور العامل للمعمل", "تاريخ التسجيل"] : ["التاريخ", "Date"]);
    const columns = Object.fromEntries(Object.entries(metrics)
      .filter(([, metric]) => metric[2] === key)
      .map(([name, metric]) => [name, { actor: column(actorHeaders[metric[3]]), count: column(metric[4]) }])
      .filter(([, item]) => item.actor >= 0 && item.count >= 0));
    if (dateCol < 0 || !Object.keys(columns).length) throw new Error("schema");
    const gw = payload.gw || {};
    if (!table.rows.length && !gw.confirmedEmpty) throw new Error("empty");
    const seen = new Set();
    const entries = [];
    const dates = [];
    const daily = {};
    let duplicates = 0;
    let firstAction = "";
    let recentFirstAction = "";
    for (const raw of table.rows) {
      const row = raw.c || [];
      const date = isoDate(row[dateCol]);
      if (!date || date < start || date > end) continue;
      dates.push(date);
      daily[date] = (daily[date] || 0) + 1;
      if (key === "lab") {
        const signature = JSON.stringify(headers.map((_, index) => row[index]?.v ?? row[index]?.f ?? ""));
        if (seen.has(signature)) { duplicates++; continue; }
        seen.add(signature);
      }
      for (const [name, { actor, count }] of Object.entries(columns)) {
        const value = row[count];
        const flags = metrics[name][5];
        const total = flags ? Number(flags.some(flag => normalize(flag) === normalize(value?.f ?? value?.v))) : quantity(value);
        if (total) {
          entries.push({ name, total, date, actor: String(row[actor]?.f ?? row[actor]?.v ?? "") });
          if (!firstAction || date < firstAction) firstAction = date;
          if (date >= "2026-09-01" && (!recentFirstAction || date < recentFirstAction)) recentFirstAction = date;
        }
      }
    }
    dates.sort();
    return {
      entries, daily, available: Object.keys(columns), first: dates[0], last: dates.at(-1), firstAction, recentFirstAction, duplicates,
      totalRows: dates.length, recentRows: dates.filter(date => date >= "2026-09-01").length,
      stale: Boolean(gw.stale || gw.pendingSourceCheck || gw.refreshing || gw.fresh === false), unmatched: 0
    };
  }

  function attribute(key, source, people) {
    const all = makeLookup(people, key === "lab" ? ["نسمه"] : []);
    const doctors = makeLookup(people.filter(p => p.role === "doctor"));
    const nurses = makeLookup(people.filter(p => p.role === "nurse"));
    const operators = makeLookup(people.filter(p => p.role !== "doctor"));
    const tally = new Map(), sharedTally = new Map(), unresolved = {};
    for (const entry of source.entries) {
      const field = metrics[entry.name][3];
      const bare = normalize(entry.actor);
      // The reviewed work register uses «سمر» for the nurse in the responsible and clinic-officer fields.
      // A bare first name in the responsible field cannot establish that the doctor performed this duty.
      const finder = field === "doctor" ? doctors
        : (bare === "سمر" || (key === "lab" && cleanName(entry.actor) === "سمر")) ? nurses
        : field === "responsible" && /^[ء-ي]+$/.test(bare) ? operators : all;
      const match = finder(entry.actor);
      const peopleWithEvidence = key === "lab" ? match.people.filter(p => !p.labExcluded) : match.people;
      if (match.unresolved) unresolved[entry.date] = (unresolved[entry.date] || 0) + 1;
      const shared = match.parts.length > 1;
      if (shared && peopleWithEvidence.length) {
        const group = [entry.date, entry.name, peopleWithEvidence.map(p=>p.id).sort().join(",")].join("|");
        sharedTally.set(group,(sharedTally.get(group) || 0)+entry.total);
      }
      for (const person of peopleWithEvidence) {
        const id = [entry.date, person.id, entry.name, shared ? 1 : 0].join("|");
        tally.set(id, (tally.get(id) || 0) + entry.total);
      }
    }
    const entries = Array.from(tally, ([k, value]) => {
      const [date, id, metric, shared] = k.split("|");
      return [date, id, metric, Number(shared), value];
    });
    const joint = Array.from(sharedTally, ([group, count]) => {
      const [date, metric, ids] = group.split("|");
      return [date, metric, ids.split(","), count];
    });
    return { daily:source.daily, firstAction:source.firstAction, available:source.available,
      duplicates:source.duplicates, stale:source.stale, unresolved, entries, joint };
  }

  const noteMetrics = {
    fundus: ["فحص قاع العين", "حالة"], committee: ["لجنة عجز", "حالة"],
    reexam: ["إعادة تقييم", "حالة"], assessment: ["تقييم أداء", "حالة"],
    sapChronic: ["حجز الأمراض المزمنة على SAP", "حالة"], noteAudio: ["سمعيات بالملاحظات", "فحص"],
    talks: ["محاضرات توعوية وإسعافات", "محاضرة"],
    training: ["دورة إسعافات أولية", "دورة"], preEmployment: ["كشف ما قبل التعيين", "حالة"]
  };
  const indicators = Object.fromEntries(Object.entries(metrics).map(([key, m]) => [key,m.slice(0,3)]));
  indicators.noteRecords = ["الملاحظات · أعمال إضافية", "نشاط موثّق", "notes"];
  indicators.labActions = ["إجمالي إجراءات المعمل", "إجراء", "lab"];
  const labMetrics = ["fitTube","fitSample","psa"];
  for (const [key, m] of Object.entries(noteMetrics)) indicators[key] = [...m, "notes"];
  const family = p => p.role === "supervisor" ? "nurse" : p.role;
  const inPeriod = (date, from, to) => date >= from && date <= to;
  function makePeriod(input, sourcesByKey, from, to) {
    const staff = input.people.map(person => ({ ...person, values:{}, notes:[], attendance:null }));
    const byId = new Map(staff.map(p => [p.id,p]));
    function record(person, key, date, shared, count) {
      const value = person.values[key] ||= { solo:0, shared:0, months:{}, first:date, last:date };
      if (shared) value.shared += count;
      else {
        value.solo += count;
        const month = date.slice(0,7);
        value.months[month] = (value.months[month] || 0) + count;
      }
      if (date < value.first) value.first = date;
      if (date > value.last) value.last = date;
    }
    for (const source of Object.values(sourcesByKey)) {
      for (const [date,id,key,shared,n] of source?.entries || []) {
        if (!byId.has(id) || !inPeriod(date,from,to)) continue;
        const person=byId.get(id);
        if (labMetrics.includes(key) && person.labExcluded) continue;
        record(person,key,date,shared,n);
        if (labMetrics.includes(key)) record(person,"labActions",date,shared,n);
      }
    }
    for (const row of input.notes || []) {
      if (!inPeriod(row.date,from,to) || !byId.has(row.id)) continue;
      const person = byId.get(row.id);
      person.notes.push(row);
      if (["مؤكد","مشترك"].includes(row.status)) record(person,"noteRecords",row.date,row.status==="مشترك",1);
      if (Object.hasOwn(noteMetrics,row.key) && row.count > 0 && ["مؤكد","مشترك"].includes(row.status)) {
        record(person,row.key,row.date,row.status==="مشترك",row.count);
      }
    }
    for (const person of staff) {
      const original = input.attendance?.[person.id];
      if (!original) continue;
      if (from === start && to === end) person.attendance = { days:original.days, hours:original.hours };
      else if (original.daily) {
        const total = { days:0, hours:0 };
        for (const [date,day,hours] of original.daily) {
          if (inPeriod(date,from,to)) { total.days += day; total.hours += hours; }
        }
        person.attendance = total;
      }
    }
    return staff;
  }
  window.OPMTeamData = { start, end, roles, sources, metrics, indicators, normalize, cleanName, normalizeCode, isoDate,
    prepareRoster, makeLookup, prepareSource, attribute, makePeriod, family, labMetrics };
})();
