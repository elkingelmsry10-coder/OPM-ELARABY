(() => {
  "use strict";
  const panel = document.getElementById("opmTeamWork");
  const nav = document.getElementById("opmTeamWorkNav");
  const region = document.getElementById("dailyRegionalOperationsPanel");
  if (!panel || !nav || !region) return;

  const D = window.OPMTeamData;
  const ui = Object.fromEntries(Array.from(panel.querySelectorAll("[data-team]"), n => [n.dataset.team, n]));
  const escape = x => String(x ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const number = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 }).format;
  const pctFmt = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 1 }).format;
  const rateFmt = new Intl.NumberFormat("ar-EG", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format;
  const hoursFormat = new Intl.NumberFormat("ar-EG", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format;
  const dateFmt = new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const monthFmt = new Intl.DateTimeFormat("ar-EG", { month: "short", timeZone: "UTC" });
  const dateText = x => dateFmt.format(new Date(x + "T00:00:00Z"));
  const monthText = x => monthFmt.format(new Date(x + "-01T00:00:00Z"));

  const roleNames = { nurse: "التمريض", admin: "الإداريون", doctor: "الأطباء" };
  const roleBadges = { nurse: "تمريض", admin: "إداري", doctor: "طبيب", supervisor: "إشراف تمريض" };
  const roleIcons = { nurse: "🩺", admin: "📋", doctor: "👨‍⚕️" };
  const trackDefaults = { all: "totalAll", lab: "labActions", periodic: "responsible", initiative: "surveys", notes: "noteRecords" };
  const noteStatuses = ["مؤكد", "مشترك", "مرجح", "مشترك / مرجح", "متابعة سابقة", "غير منسوب", "خارج القائمة", "سياق السجل", "جزء من إجمالي السجل"];
  const sourceNames = { periodic: "الكشف الدوري", initiative: "المبادرات", lab: "المعمل", notes: "الملاحظات · أعمال إضافية" };
  const pillarMeta = [
    { key: "lab", label: "المعمل", icon: "🧪" },
    { key: "periodic", label: "الكشف الدوري", icon: "🩺" },
    { key: "initiative", label: "المبادرات", icon: "📋" },
    { key: "notes", label: "الملاحظات · أعمال إضافية", icon: "📝" }
  ];

  const allowed = () => document.documentElement.dataset.elAuthRole === "admin" && !document.documentElement.classList.contains("el-auth-locked") && Boolean(window.__opmAuthToken?.());
  const session = () => allowed() ? String(window.__opmAuthSid?.() || window.__opmAuthToken()) : "";
  const regional = () => document.body.dataset.activeTab === "regionalDaily" && document.body.dataset.activeInitiative !== "chronic" && document.body.dataset.checkupsOpen !== "1";
  const active = () => allowed() && regional() && !panel.hidden;
  const dateOK = s => typeof s === "string" && s >= D.start && s <= D.end && D.isoDate({ v: s }) === s;
  const nonnegative = n => Number.isFinite(n) && n >= 0;
  const samePerson = (a, b) => a?.id === b?.id && a && D.cleanName(a.name) === D.cleanName(b.name);
  const unknownSite = site => !site || /^(?:المقر )?غير (?:محدد|مسجل)$/.test(D.normalize(site));
  const siteLabel = site => !site ? "كل المراكز" : unknownSite(site) ? "المقر غير مسجّل" : site;

  let data = null, live = {}, status = {}, controller = null, currentSession = "", selection = 0, fileName = "", supplementName = "";
  let from = D.start, to = D.end, role = "all", site = "", track = "all", metric = "totalAll", sortBy = "score", opened = "", showAll = false, auditLimit = 12, staff = [], compareIds = [];
  const effective = () => ({ ...data?.sources, ...live });
  const effectiveNotes = () => live.notes?.notes ?? data?.notes ?? [];
  const effectiveNoteReview = () => live.notes?.review ?? data?.noteReview ?? [];
  const hasAnyNotes = () => Boolean(live.notes || data?.hasNotes);
  const noteLabels = {
    previousCommittee:"لجنة عجز بحجز سابق", bookingReview:"مراجعة أعداد الحجز",
    attendanceDesk:"المشاركة في التردد", nursingDuty:"تكليف تمريض",
    previousAttendance:"توقيت التردد", bookingContext:"ملاحظة على الحجز", other:"ملاحظة تحتاج تصنيف"
  };
  const noteStates = new Set(noteStatuses);

  function readNotes(payload, people) {
    if (payload?.status !== "ok" || payload.schema !== "opm-team-notes-v1" ||
        !Array.isArray(payload.records) || payload.gw?.fresh !== true ||
        payload.gw.rows !== payload.records.length ||
        (!payload.records.length && !payload.gw.confirmedEmpty)) throw Error("notes_response");
    const roster = new Set(people.map(person=>person.id));
    const review = payload.records.map(row=>{
      const label = (D.indicators[row.key]?.[2] === "notes" ? D.indicators[row.key][0] : null) ||
        (Object.hasOwn(noteLabels,row.key) ? noteLabels[row.key] : null);
      if (!label || !dateOK(row.date) || !Number.isSafeInteger(row.row) || row.row < 2 ||
          !noteStates.has(row.status) || !Array.isArray(row.people) || !row.people.every(id=>typeof id==="string" && /^\d+$/.test(id)) ||
          (row.count !== null && (!Number.isSafeInteger(row.count) || row.count<0))) throw Error("notes_schema");
      const matched = [...new Set(row.people.filter(id=>roster.has(id)))];
      return {date:row.date,row:row.row,key:row.key,label,count:row.count,
        status:row.people.length && !matched.length ? "خارج القائمة" : row.status,people:matched};
    });
    const notes = review.flatMap(({people:ids,...row})=>ids.map(id=>({...row,id})));
    return { review, notes };
  }

  function notesHint() {
    if (status.notes === "loading") return "جارٍ قراءة الملاحظات من المصدر…";
    if (live.notes) return status.notes === "failed" ? "آخر قراءة ناجحة من سجل الكشف الدوري" : "متصل بسجل الكشف الدوري";
    if (data?.hasNotes) return "نسخة محفوظة من ملف التفاصيل";
    return status.notes === "unsupported" ? "نشر البوابة يحتاج تحديث مسار الملاحظات" : "تعذّرت قراءة الملاحظات من المصدر";
  }

  /* ------------------------------------------------------------------
     1. Zero-Double-Count Comprehensive Portfolio Calculations
     ------------------------------------------------------------------ */
  function pillarKeyFor(person, pillar) {
    if (pillar === "lab") return ["labActions"];
    if (pillar === "periodic") return person.role === "doctor" ? ["doctor"] : ["responsible"];
    if (pillar === "initiative") return ["surveys", "chronic"]; // newSurvey is already inside surveys
    if (pillar === "notes") return ["noteRecords"];
    return [];
  }

  const cachedPillarTotals = new WeakMap();
  function pillarTotals(person) {
    const prior = cachedPillarTotals.get(person);
    if (prior) return prior;
    const out = { lab: 0, periodic: 0, initiative: 0, notes: 0, shared: 0, total: 0 };
    for (const pKey of ["lab", "periodic", "initiative", "notes"]) {
      let s = 0, sh = 0;
      for (const mKey of pillarKeyFor(person, pKey)) {
        const v = person.values[mKey];
        if (!v) continue;
        s += v.solo || 0;
        sh += v.shared || 0;
      }
      out[pKey] = s;
      out.shared += sh;
      out.total += s;
    }
    cachedPillarTotals.set(person,out);
    return out;
  }

  function score(person, key) {
    if (key === "totalAll") return pillarTotals(person).total;
    return person.values[key]?.solo || 0;
  }

  function sharedScore(person, key) {
    if (key === "totalAll") return pillarTotals(person).shared;
    return person.values[key]?.shared || 0;
  }

  function dailyRate(person, key) {
    const days = person.attendance?.days || 0;
    return days > 0 ? score(person, key) / days : 0;
  }

  function metricInfo(key) {
    if (key === "totalAll") return ["إجمالي الأعمال الفردية الموثّقة", "نشاط", "all"];
    return D.indicators[key] || ["المؤشر", "نشاط", track];
  }

  function personMonthlySeries(person, key) {
    const months = {};
    for (let m = Number(from.slice(5, 7)); m <= Number(to.slice(5, 7)); m++) {
      months["2026-" + String(m).padStart(2, "0")] = 0;
    }
    const keys = key === "totalAll"
      ? [...pillarKeyFor(person, "lab"), ...pillarKeyFor(person, "periodic"), ...pillarKeyFor(person, "initiative"), ...pillarKeyFor(person, "notes")]
      : [key];
    for (const k of keys) {
      for (const [m, v] of Object.entries(person.values[k]?.months || {})) {
        if (m in months) months[m] += v;
      }
    }
    return months;
  }

  const rankings = new WeakMap();
  function peerRankInfo(person, peers, key) {
    if (!rankings.has(peers)) rankings.set(peers,new Map());
    const metrics = rankings.get(peers);
    if (!metrics.has(key)) {
      const eligible = peers.filter(p=>p.role!=="supervisor");
      const values = new Map();
      let active = 0;
      for (const p of eligible) {
        const value = score(p,key);
        if (!value) continue;
        values.set(value,(values.get(value) || 0)+1);
        active++;
      }
      let rank = 1;
      const byScore = new Map();
      for (const value of [...values.keys()].sort((a,b)=>b-a)) {
        const count=values.get(value);
        byScore.set(value,{rank,total:eligible.length,active,tie:count>1,supervisor:false});
        rank+=count;
      }
      metrics.set(key,{byScore,total:eligible.length,active});
    }
    const {byScore,total,active}=metrics.get(key);
    const supervisor=person.role==="supervisor";
    return (!supervisor && byScore.get(score(person,key))) || {rank:0,total,active,tie:false,supervisor};
  }

  /* ------------------------------------------------------------------
     2. File Validation, Excel/JSON Import & Live Source Refresh
     ------------------------------------------------------------------ */
  function checkFile(pack) {
    if (pack.schema !== "opm-annual-team-v1" || pack.start !== D.start || pack.end !== D.end) throw Error();
    const people = D.prepareRoster({ schema: "opm-team-roster-v1", people: pack.people }).people;
    const ids = new Set(people.map(p => p.id));
    const attendance = pack.attendance || {}, sources = pack.sources || {}, notes = pack.notes || [], noteReview = pack.noteReview;
    for (const [id, a] of Object.entries(attendance)) {
      if (!ids.has(id) || !Number.isInteger(a.days) || !nonnegative(a.days) || !nonnegative(a.hours)) throw Error();
      if (a.daily) {
        if (!Array.isArray(a.daily)) throw Error();
        const dates = new Set(); let days = 0, hours = 0;
        for (const [d, day, h] of a.daily) {
          if (!dateOK(d) || dates.has(d) || ![0, 1].includes(day) || !nonnegative(h)) throw Error();
          dates.add(d); days += day; hours += h;
        }
        if (days !== a.days || Math.abs(hours - a.hours) > .00501) throw Error();
      }
    }
    for (const [key, s] of Object.entries(sources)) {
      if (!Object.hasOwn(D.sources, key) || !Array.isArray(s.entries) || !s.daily || !Array.isArray(s.available)) throw Error();
      for (const [date, n] of Object.entries(s.daily)) if (!dateOK(date) || !Number.isSafeInteger(n) || n < 1) throw Error();
      for (const [date, id, k, shared, n] of s.entries)
        if (!dateOK(date) || !ids.has(id) || D.metrics[k]?.[2] !== key || ![0, 1].includes(shared) || !Number.isSafeInteger(n) || n < 1) throw Error();
      if (s.firstAction && !dateOK(s.firstAction)) throw Error();
      for (const [date, k, members, n] of s.joint || []) {
        if (!dateOK(date) || D.metrics[k]?.[2] !== key || !Array.isArray(members) || !members.length ||
          !members.every(id => ids.has(id)) || !Number.isSafeInteger(n) || n < 1) throw Error();
      }
    }
    const validNote = n => dateOK(n.date) && Number.isSafeInteger(n.row) && n.row >= 2 &&
      typeof n.label === "string" && noteStatuses.includes(n.status) &&
      (n.count === null || (Number.isSafeInteger(n.count) && n.count >= 0));
    if (!Array.isArray(notes) || !notes.every(n => ids.has(n.id) && validNote(n))) throw Error();
    if (noteReview !== undefined && (!Array.isArray(noteReview) ||
      !noteReview.every(n => validNote(n) && Array.isArray(n.people) && n.people.every(id => ids.has(id))))) throw Error();
    return { people, attendance, sources, notes, noteReview, hasNotes: Array.isArray(pack.notes) };
  }

  async function readExcel(file) {
    const sheets = await window.__opmReadTeamWorkbook(file, ["ملخص الموظفين", "الحضور اليومي"]);
    const rows = sheets["ملخص الموظفين"] || [];
    const columns = [
      ["الرقم الوظيفي", "SAP", "رقم الموظف"], ["اسم الموظف", "الاسم"],
      ["الوظيفة / الموقع", "الوظيفة", "المسمى الوظيفي"],
      ["أيام الحضور"], ["ساعات العمل الفعلية", "الساعات الفعلية"],
      ["المقر", "الموقع", "المركز"]
    ];
    const aliases = columns.map(list => list.map(D.normalize));
    const header = rows.findIndex(row => aliases.slice(0, 3).every(list => row.some(v => list.includes(D.normalize(v)))));
    if (header < 0) throw Error("roster");
    const fields = aliases.map(list => rows[header].findIndex(v => list.includes(D.normalize(v))));
    const people = [], attendance = {};
    const fullPeriod = rows.slice(0, header).some(row => row.some(v => {
      const label = D.normalize(v);
      return /(?:01\/01\/2026|2026-01-01)/.test(label) && /(?:30\/11\/2026|2026-11-30)/.test(label);
    }));
    for (const row of rows.slice(header + 1)) {
      const [idValue, nameValue, description, dayValue, hourValue, siteValue] = fields.map(i => row[i]);
      if (idValue == null || !String(idValue).trim() || /^الاجمالي/.test(D.normalize(idValue))) continue;
      const id = D.normalizeCode(idValue), name = String(nameValue || "").trim(), desc = D.normalize(description);
      const job = /مشرف/.test(desc) ? "supervisor" : /تمريض/.test(desc) ? "nurse" : /طبيب|دكتور/.test(desc) ? "doctor" : /ادار/.test(desc) ? "admin" : "";
      const siteText = String(siteValue ?? "").trim() || String(description || "").replace(/^\s*(?:مشرفة?\s+تمريض|(?:طاقم )?تمريض|طبيب(?:ة)?|دكتور(?:ة)?|[اأإ]داري(?:ة)?)\s*[/–—-]?\s*/u, "").replace(/^\s*منتدب(?:ة)?\s*/u, "").trim();
      const location = job === "supervisor" && unknownSite(siteText) ? "قويسنا" : unknownSite(siteText) ? "غير محدد" : canonicalSite(siteText);
      people.push({ id, name, role: job, site: location, labExcluded: /^ابراهيم طارق(?: |$)/.test(D.cleanName(name)) });
      if (fullPeriod && String(dayValue ?? "").trim() && String(hourValue ?? "").trim()) {
        attendance[id] = { days: Number(dayValue), hours: Number(hourValue) };
      }
    }
    const dates = sheets["الحضور اليومي"];
    if (dates?.length) readAttendanceDays(dates, attendance, new Set(people.map(p => p.id)));
    return checkFile({ schema: "opm-annual-team-v1", start: D.start, end: D.end, people, attendance });
  }

  function canonicalSite(site) {
    const name = site.replace(/^(?:(?:مركز|منطقة|عيادة|مجمع)\s+)+/u, "").trim();
    return ["بنها", "قويسنا", "قليوب", "العباسية", "بني سويف"].find(s => D.normalize(s) === D.normalize(name)) || name;
  }

  function readAttendanceDays(rows, attendance, ids) {
    const labels = ["الرقم الوظيفي", "التاريخ", "يوم حضور", "ساعات فعلية"].map(D.normalize);
    const header = rows.findIndex(row => labels.every((v, i) => D.normalize(row[i]) === v));
    if (header < 0) throw Error("attendance");
    const daily = {};
    for (const [rawId, date, day, rawHours] of rows.slice(header + 1)) {
      if (!String(rawId ?? "").trim()) continue;
      const id = D.normalizeCode(rawId);
      if (!ids.has(id) || !String(day ?? "").trim() || !String(rawHours ?? "").trim()) throw Error("attendance");
      (daily[id] ||= []).push([D.isoDate({ v: /^\d{5}$/.test(date) ? Number(date) : date }), Number(day), Number(rawHours)]);
    }
    for (const [id, days] of Object.entries(daily)) {
      const totals = days.reduce((out, [, day, h]) => ({ days: out.days + day, hours: out.hours + h }), { days: 0, hours: 0 });
      attendance[id] = { ...totals, hours: Math.round(totals.hours * 100) / 100, daily: days };
    }
  }

  function mergeDetails(roster, supplement) {
    const byId = new Map(supplement.people.map(p => [p.id, p]));
    const matched = new Set(roster.people.filter(p => samePerson(p, byId.get(p.id))).map(p => p.id));
    if (!matched.size) throw Error("no_people");
    const attendance = { ...roster.attendance };
    for (const id of matched) {
      const supplied = supplement.attendance[id], original = attendance[id];
      if (!supplied) continue;
      if (!original || (original.days === supplied.days && Math.abs(original.hours - supplied.hours) < .015)) attendance[id] = supplied;
    }
    const sameRoster = matched.size === roster.people.length && matched.size === supplement.people.length &&
      roster.people.every(person => person.role === byId.get(person.id).role && person.labExcluded === byId.get(person.id).labExcluded);
    return {
      ...roster, attendance, notes: supplement.notes.filter(n => matched.has(n.id)), hasNotes: supplement.hasNotes,
      sources: sameRoster ? supplement.sources : roster.sources,
      noteReview: supplement.noteReview?.map(row => ({ ...row, people: row.people.filter(id => matched.has(id)) }))
    };
  }

  let sourceRevision = 0;
  let model = null;
  let displayedGroup = null;
  let pendingPaint = 0;

  function repaintSources(request) {
    if (request.signal.aborted || !active()) return;
    if (pendingPaint) cancelAnimationFrame(pendingPaint);
    pendingPaint = requestAnimationFrame(() => {
      pendingPaint = 0;
      if (controller === request && active()) render();
    });
  }

  async function refresh() {
    if (!active() || !data || controller) return;
    const c = new AbortController(); controller = c;
    const scope = data;
    ui.refresh.disabled = true;
    for (const k of [...Object.keys(D.sources),"notes"]) status[k] = "loading";
    renderSources();
    const sourceJobs = Object.entries(D.sources).map(async ([key, s]) => {
      try {
        const url = new URL(window.OPM_GATEWAY_URL || window.OPM_CONFIG.gateway);
        url.search = new URLSearchParams({op:"q",book:s.book,...(s.gid?{gid:s.gid}:{sheet:s.sheet}),headers:"1",tq:s.query || "select *",fresh:"1"});
        const raw = await window.__opmReadGvizDirect(url.href,{format:"api",priority:4,timeout:18000,signal:c.signal});
        if (raw?.status !== "ok" || (raw.gw?.rows != null && Number(raw.gw.rows) !== raw.table?.rows?.length)) throw Error();
        const source = D.prepareSource(key,raw);
        if (c.signal.aborted || data !== scope || !allowed()) return;
        const next = D.attribute(key, source, scope.people);
        const previous = live[key] || scope.sources[key];
        const missingMetrics = previous?.available.some(k => !next.available.includes(k));
        const previousDates = Object.keys(previous?.daily || {}).sort();
        if (missingMetrics || (previousDates.length && (!source.first || source.first > previousDates[0] || source.last < previousDates.at(-1)))) {
          status[key] = "partial";
          return;
        }
        if (!source.stale || !previous || previous.stale) {
          live[key] = next;
          sourceRevision++;
        }
        status[key] = source.stale ? "cached" : "live";
      } catch { if (!c.signal.aborted && data === scope) status[key] = "failed"; }
      finally { repaintSources(c); }
    });
    const notesJob = (async () => {
      try {
        const url = new URL(window.OPM_GATEWAY_URL || window.OPM_CONFIG.gateway);
        url.search = new URLSearchParams({ op:"teamNotesV1" });
        const payload = await window.__opmReadGvizDirect(url.href,{format:"api",priority:4,timeout:18000,signal:c.signal});
        if (c.signal.aborted || data !== scope || !allowed()) return;
        if (["unknown_op","invalid_op","bad_op","unsupported"].includes(payload?.gw?.reasonCode)) {
          status.notes="unsupported";
          return;
        }
        live.notes = readNotes(payload,scope.people);
        sourceRevision++;
        status.notes="live";
      } catch { if (!c.signal.aborted && data === scope) status.notes="failed"; }
      finally { repaintSources(c); }
    })();
    await Promise.all([...sourceJobs,notesJob]);
    if (controller !== c) return;
    controller = null; ui.refresh.disabled = false;
    if (pendingPaint) cancelAnimationFrame(pendingPaint);
    pendingPaint = 0;
    if (active()) render();
  }

  /* ------------------------------------------------------------------
     3. Rendering: Sources, Sites, Tracks, Executive KPIs, Charts
     ------------------------------------------------------------------ */
  function renderSources() {
    if (!data) return;
    const src = effective();
    const statuses = Object.keys(D.sources).map(k => {
      const st = status[k];
      const base = live[k] ? "آخر قراءة من الموقع" : data.sources[k] ? "نسخة ملف التقييم" : "لا توجد بيانات";
      const stateText = st === "live" ? "قراءة من الموقع" : st === "cached" ? "قراءة محفوظة من الموقع" : st === "loading" ? base + " · جارٍ التحديث" : st === "failed" ? base + " · تعذّر التحديث" : st === "partial" ? base + " · تغطية الرد أقل من النسخة المتاحة" : base;
      const unmatched = Object.entries(src[k]?.unresolved || {}).reduce((sum, [d, n]) => sum + (d >= from && d <= to ? n : 0), 0);
      return "<li><b>" + sourceNames[k] + "</b> " + stateText + (unmatched ? " · " + number(unmatched) + " إشارة نشاط تحتاج مطابقة اسم" : "") + "</li>";
    });
    statuses.push("<li><b>الملاحظات · أعمال إضافية</b> " + notesHint() + "</li>");
    ui.sources.innerHTML = "<ul>" + statuses.join("") + "</ul><p>مؤشر «كل الأعمال» يجمع وحدات الأنشطة الفردية الموثّقة (المعمل + الكشف الدوري للطبيب/المسؤول + مراجعات الاستبيانات والأمراض المزمنة + الملاحظات المؤكدة) داخل كل وظيفة على حدة، مع إظهار الأعمال المشتركة والتفاصيل الفرعية كاملة داخل ملف كل موظف.</p><p>" +
      ("الملاحظات تعرض نوع النشاط وعدده عند وضوحه ورقم الصف في سجل الكشف الدوري.") + "</p>";
    const badges = Object.keys(D.sources).map(k => {
      const st = status[k], remote = live[k];
      const text = st === "loading" ? "جارٍ التحديث" : remote ? (remote.stale ? "قراءة محفوظة من الموقع" : "من الموقع") :
        data.sources[k] ? "نسخة موثّقة من الملف" : "البيانات غير متاحة";
      const reason = st === "partial" ? " • تغطية الرد أقل من النسخة المتاحة" : st === "failed" ? " • تعذّر الاتصال بالمصدر" : "";
      return '<span data-origin="' + (remote ? "live" : data.sources[k] ? "file" : "pending") + '"><b>' + sourceNames[k] + "</b> " + text + reason + "</span>";
    });
    const origin = live.notes ? "live" : data.hasNotes ? "file" : "pending";
    badges.push('<span data-origin="' + origin + '"><b>الملاحظات</b> ' + notesHint() + '</span>');
    ui.sourceBanner.innerHTML = badges.join("");
    ui.fileLabel.textContent = "قائمة الفريق: " + fileName + (supplementName ? " · التفاصيل: " + supplementName : "");
  }

  function paintSites(members) {
    const locations = [...new Set(members.map(p => p.site))];
    locations.sort((a, b) => {
      const order = ["بنها", "قويسنا"];
      return (order.includes(a) ? order.indexOf(a) : a === "غير محدد" ? 3 : 2) - (order.includes(b) ? order.indexOf(b) : b === "غير محدد" ? 3 : 2) || a.localeCompare(b, "ar");
    });
    if (!locations.includes(site)) site = "";
    ui.sites.innerHTML = [["", "كل المراكز"], ...locations.map(s => [s, siteLabel(s)])].map(([k, l]) =>
      '<button type="button" data-site="' + escape(k) + '" aria-pressed="' + (site === k) + '">' + escape(l) + " <bdi>" + number(members.filter(p => !k || p.site === k).length) + "</bdi></button>"
    ).join("");
  }

  function totals(group, key) {
    return group.reduce((n, p) => n + score(p, key), 0);
  }

  function trackMetric() {
    if (track === "all") return "totalAll";
    return track === "periodic" && role === "doctor" ? "doctor" : trackDefaults[track];
  }

  function paintTracks(group) {
    for (const button of ui.tracks.querySelectorAll("button")) {
      const key = button.value;
      button.setAttribute("aria-pressed", String(track === key));
      if (key === "all") {
        const total = totals(group, "totalAll");
        button.querySelector("span").textContent = number(total) + " نشاط موثّق";
        continue;
      }
      const metricKey = key === "periodic" && role === "doctor" ? "doctor" : trackDefaults[key];
      const total = totals(group, metricKey);
      const sourceAvailable = key === "notes" ? hasAnyNotes() : Boolean(effective()[key]);
      button.querySelector("span").textContent = sourceAvailable ? number(total) + " " + D.indicators[metricKey][1] + " فردي"
        : key === "notes" ? notesHint() : "المصدر غير متاح";
    }
  }

  function stats(group) {
    const present = group.filter(p => p.attendance);
    const days = present.reduce((n, p) => n + p.attendance.days, 0);
    const hours = present.reduce((n, p) => n + p.attendance.hours, 0);
    const fmt = (label, v, hint, accent = "") => '<div class="tw-kpi' + (accent ? " " + accent : "") + '"><span>' + label + "</span><strong>" + v + "</strong><small>" + hint + "</small></div>";
    const attHint = present.length === group.length ? "للفترة المحددة" : present.length ? "متاح لـ " + number(present.length) + " من " + number(group.length) : "التفصيل اليومي غير متاح";

    ui.stats.hidden = false;
    if (track === "all") {
      const totalSolo = totals(group, "totalAll");
      const totalShared = group.reduce((n, p) => n + sharedScore(p, "totalAll"), 0);
      const activeCount = group.filter(p => score(p, "totalAll") > 0).length;
      const avgPerDay = days > 0 ? rateFmt(totalSolo / days) : "—";
      ui.stats.innerHTML =
        fmt("إجمالي الأعمال الفردية", number(totalSolo), (totalShared ? "+ " + number(totalShared) + " مشترك · " : "") + "بدون تكرار عبر الـ 4 مسارات", "is-primary") +
        fmt("الأفراد النشطون", number(activeCount) + " / " + number(group.length), "ضمن النطاق والوظيفة المحددة") +
        fmt("متوسط الإنجاز / يوم حضور", avgPerDay, days ? number(days) + " يوم حضور إجمالي" : attHint) +
        fmt("ساعات العمل الفعلية", present.length ? hoursFormat(hours) : "—", attHint);
      return;
    }
    if (track === "lab") {
      ui.stats.innerHTML =
        D.labMetrics.map(k => fmt(D.indicators[k][0], effective().lab?.available.includes(k) ? number(totals(group, k)) : "—", "مسجّل باسم منفّذ واحد")).join("") +
        fmt("إجمالي إجراءات المعمل", effective().lab ? number(totals(group, "labActions")) : "—", "مجموع مراحل FIT وPSA الفردية", "is-primary");
      return;
    }
    const count = totals(group, metric);
    const canRead = track === "notes" ? hasAnyNotes() : Boolean(effective()[track]?.available.includes(metric));
    ui.stats.innerHTML =
      fmt(metricInfo(metric)[0], canRead ? number(count) : "—", "نشاط فردي موثّق", "is-primary") +
      fmt("الأفراد المساهمون", number(group.filter(p => score(p, metric) > 0).length) + " / " + number(group.length), "من إجمالي أفراد النطاق") +
      fmt("أيام الحضور", present.length ? number(days) : "—", attHint) +
      fmt("ساعات العمل الفعلية", present.length ? hoursFormat(hours) : "—", attHint);
  }

  function options() {
    if (track === "all") {
      metric = "totalAll";
      if (ui.metricWrap) ui.metricWrap.hidden = true;
      return;
    }
    if (ui.metricWrap) ui.metricWrap.hidden = false;
    const source = effective()[track];
    const keys = Object.keys(D.indicators).filter(k => D.indicators[k][2] === track);
    const usedNotes = new Set(effectiveNotes().map(n => n.key));
    const usable = keys.filter(k => k === trackMetric() || k === metric || (track === "notes" ? usedNotes.has(k) : source?.available.includes(k)));
    if (!usable.includes(metric)) metric = trackMetric();
    ui.metric.replaceChildren(...usable.map(k => new Option(D.indicators[k][0], k)));
    ui.metric.value = metric;
  }

  function labCoverage(group) {
    const lab = effective().lab;
    if (!lab) return "سجلات المعمل في انتظار الاتصال أو استيراد ملف التفاصيل.";
    const whom = new Set(group.filter(p => !p.labExcluded).map(p => p.id));
    const joint = Array.isArray(lab.joint) ? lab.joint.reduce((sum, [date, , ids, n]) =>
      sum + (date >= from && date <= to && ids.some(id => whom.has(id)) ? n : 0), 0) : null;
    const parts = [];
    if (joint !== null) parts.push(number(joint) + " إجراء مشترك يُحسب مرة واحدة في هذا الملخص");
    else parts.push("التفاصيل المشتركة ظاهرة بجانب كل منفّذ");
    if (lab.firstAction) parts.push("أول إجراء في السجل " + dateText(lab.firstAction));
    parts.push("كل مرحلة من FIT وPSA إجراء مستقل على تاريخ السجل");
    if (!live.lab) parts.push("أرقام من ملف التفاصيل");
    else if (live.lab.stale) parts.push("آخر قراءة محفوظة");
    return parts.join(" · ");
  }

  function paintAudit() {
    ui.audit.hidden = track !== "notes" && track !== "all";
    if (ui.audit.hidden) return;
    const items = effectiveNoteReview().filter(n => n.date >= from && n.date <= to)
      .sort((a, b) => b.date.localeCompare(a.date) || b.row - a.row);
    const rowCount = new Set(items.map(n => n.row)).size;
    ui.auditTitle.textContent = rowCount ? "سجل الملاحظات · أعمال إضافية (" + number(rowCount) + " صف)" : "سجل الملاحظات · أعمال إضافية";
    const names = new Map(staff.map(p => [p.id, p.name]));
    ui.auditRows.innerHTML = items.length ? '<ol class="tw-audit-list">' + items.slice(0, auditLimit).map(n => {
      const people = n.people.map(id => names.get(id)).filter(Boolean).join("، ");
      return "<li><span><strong>" + escape(n.label) + "</strong>" +
        (n.count === null ? "" : " · " + number(n.count)) + "</span><span>" + escape(n.status) + (people ? " · " + escape(people) : "") +
        "</span><small>" + dateText(n.date) + " · صف " + number(n.row) + (n.info ? " · " + escape(n.info) : "") + "</small></li>";
    }).join("") + "</ol>" : "<p>" + (hasAnyNotes() ? "لا توجد ملاحظات مسجّلة في الفترة المحددة." : "اضغط «تحديث الأعمال» لإعادة الاتصال بسجل الكشف الدوري أو أضف ملف التفاصيل المراجَع.") + "</p>";
    ui.auditMore.hidden = items.length <= auditLimit;
  }

  function charts(group, scopeLabel) {
    const [label, unit] = metricInfo(metric);
    ui.chartScope.textContent = label + " · الفردي · " + siteLabel(site);
    const rows = Object.entries(roleNames).map(([key, name]) => {
      const peers = staff.filter(p => D.family(p) === key && (!site || p.site === site));
      return { key, name, count: peers.reduce((s, p) => s + score(p, metric), 0), people: peers.length };
    }).filter(r => r.people).sort((a, b) => b.count - a.count);
    const totalAllRoles = rows.reduce((s, r) => s + r.count, 0) || 1;
    const high = Math.max(...rows.map(r => r.count), 1);
    const leaders = rows.filter(r => r.count === high);
    const compare = rows.filter(r => r.count > 0).length > 1;
    ui.roleChart.innerHTML = rows.map(r => {
      const leading = compare && r.count === high;
      const share = r.count ? pctFmt((r.count / totalAllRoles) * 100) + "%" : "0%";
      return '<div class="tw-hbar" data-job="' + r.key + '" data-leading="' + leading + '"><div><span>' + r.name + " <small>(" + number(r.people) + ")</small>" +
        (leading ? "<b>" + (leaders.length > 1 ? "الأعلى بالتعادل" : "الأعلى") + "</b>" : "") + "</span><strong>" + (r.count ? number(r.count) + " <small>" + share + "</small>" : "—") +
        '</strong></div><div class="tw-track"><i style="width:' + (100 * r.count / high) + '%"></i></div></div>';
    }).join("");

    ui.trendScope.textContent = scopeLabel + " · " + label;
    const months = {};
    for (let m = Number(from.slice(5, 7)); m <= Number(to.slice(5, 7)); m++) months["2026-" + String(m).padStart(2, "0")] = 0;
    for (const p of group) {
      const ser = personMonthlySeries(p, metric);
      for (const [m, v] of Object.entries(ser)) months[m] += v;
    }
    const max = Math.max(1, ...Object.values(months));
    ui.trend.innerHTML = '<div class="tw-columns" role="group" aria-label="' + escape(label) + '">' + Object.entries(months).map(([m, v]) => {
      const exact = v ? number(v) + " " + unit : "لا يوجد نشاط مطابق";
      return '<button type="button" data-month="' + m + '" aria-label="' + monthText(m) + "، " + exact + '" title="' + monthText(m) + " · " + exact + '">' +
        '<span class="tw-column-number">' + (v ? number(v) : "—") + '</span><span class="tw-column-track"><i style="height:' + (100 * v / max) + '%"></i></span><span>' + monthText(m) + "</span></button>";
    }).join("") + "</div>";
  }

  /* ------------------------------------------------------------------
     4. Full Executive Person Dossier & Peer-Ranked Cards + Podium
     ------------------------------------------------------------------ */
  function medalFor(rank) {
    if (rank === 1) return { icon: "🥇", cls: "is-gold" };
    if (rank === 2) return { icon: "🥈", cls: "is-silver" };
    if (rank === 3) return { icon: "🥉", cls: "is-bronze" };
    return { icon: "", cls: "" };
  }

  function renderPodium(jobKey, peers, key) {
    const ranked = peers.filter(p => p.role !== "supervisor" && score(p, key) > 0)
      .sort((a, b) => score(b, key) - score(a, key) || sharedScore(b, key) - sharedScore(a, key) || a.name.localeCompare(b.name, "ar"));
    if (ranked.length < 2) return "";
    const top3 = ranked.slice(0, 3);
    const roleTotal = peers.filter(p => p.role !== "supervisor").reduce((s, p) => s + score(p, key), 0) || 1;
    const [, unit] = metricInfo(key);
    return '<div class="tw-podium" aria-label="المراكز الثلاثة الأولى في ' + roleNames[jobKey] + '">' + top3.map((p, idx) => {
      const info = peerRankInfo(p, peers, key);
      const med = medalFor(info.rank);
      const val = score(p, key);
      const share = pctFmt((val / roleTotal) * 100);
      const pt = pillarTotals(p);
      return '<button type="button" class="tw-podium-card ' + med.cls + '" data-podium-open="' + p.id + '">' +
        '<div class="tw-podium-top"><span class="tw-podium-medal">' + med.icon + " المركز " + number(info.rank) + (info.tie ? " مكرر" : "") + '</span><span class="tw-podium-share">' + share + "% من الوظيفة</span></div>" +
        '<strong class="tw-podium-name">' + escape(p.name) + '</strong>' +
        '<small class="tw-podium-site">' + escape(siteLabel(p.site)) + (p.attendance ? " · " + number(p.attendance.days) + " يوم حضور" : "") + "</small>" +
        '<div class="tw-podium-val"><b>' + number(val) + "</b><span>" + unit + " فردي</span></div>" +
        '<div class="tw-podium-pillars">' +
          (pt.lab ? "<span>🧪 " + number(pt.lab) + "</span>" : "") +
          (pt.periodic ? "<span>🩺 " + number(pt.periodic) + "</span>" : "") +
          (pt.initiative ? "<span>📋 " + number(pt.initiative) + "</span>" : "") +
          (pt.notes ? "<span>📝 " + number(pt.notes) + "</span>" : "") +
        "</div>" +
      "</button>";
    }).join("") + "</div>";
  }

  function renderPersonDossier(person, peers) {
    const pt = pillarTotals(person);
    const att = person.attendance;
    const avgDay = att?.days ? rateFmt(pt.total / att.days) : "—";
    const overallRank = peerRankInfo(person, peers, "totalAll");
    const activeRank = peerRankInfo(person, peers, metric);
    const roleTotalAll = peers.filter(p => p.role !== "supervisor").reduce((s, p) => s + score(p, "totalAll"), 0) || 1;
    const shareAll = pt.total ? pctFmt((pt.total / roleTotalAll) * 100) + "%" : "0%";
    const jobLabel = roleNames[D.family(person)] || "";

    // Build personal monthly sparkline (across selected metric or totalAll)
    const ser = personMonthlySeries(person, metric);
    const maxM = Math.max(1, ...Object.values(ser));
    const sparkHTML = Object.entries(ser).map(([m, v]) =>
      '<div class="tw-spark-col" title="' + monthText(m) + ": " + number(v) + '">' +
        '<span class="tw-spark-v">' + (v ? number(v) : "") + "</span>" +
        '<span class="tw-spark-bar"><i style="height:' + (100 * v / maxM) + '%"></i></span>' +
        '<span class="tw-spark-m">' + monthText(m) + "</span>" +
      "</div>"
    ).join("");

    // Group ALL metrics by the 4 work pillars, showing solo, shared, date range, AND peer rank on that specific metric!
    const groupedHTML = pillarMeta.map(pil => {
      const mKeys = Object.keys(person.values).filter(k =>
        D.indicators[k]?.[2] === pil.key && !["labActions", "noteRecords"].includes(k) &&
        ((person.values[k]?.solo || 0) > 0 || (person.values[k]?.shared || 0) > 0)
      ).sort((a, b) => (person.values[b].solo || 0) - (person.values[a].solo || 0));

      const pilSolo = pt[pil.key];
      const pilRank = pil.key === "lab" ? peerRankInfo(person, peers, "labActions")
        : pil.key === "periodic" ? peerRankInfo(person, peers, person.role === "doctor" ? "doctor" : "responsible")
        : pil.key === "initiative" ? peerRankInfo(person, peers, "surveys")
        : peerRankInfo(person, peers, "noteRecords");

      const itemsHTML = mKeys.map(k => {
        const v = person.values[k];
        const [mName, mUnit] = D.indicators[k];
        const rk = peerRankInfo(person, peers, k);
        const rkBadge = rk.rank && rk.active > 1
          ? '<span class="tw-m-rank' + (rk.rank <= 3 ? " is-top" : "") + '">#' + number(rk.rank) + " من " + number(rk.active) + "</span>"
          : "";
        return '<li>' +
          '<div class="tw-m-head"><span>' + escape(mName) + "</span>" + rkBadge + "</div>" +
          '<div class="tw-m-val"><b>' + (v.solo ? number(v.solo) + " " + mUnit : "0") + "</b>" +
          (v.shared ? '<small class="tw-m-shared">+ ' + number(v.shared) + " مشترك</small>" : "") + "</div>" +
          '<small class="tw-m-dates">' + dateText(v.first) + (v.last !== v.first ? " – " + dateText(v.last) : "") + "</small>" +
        "</li>";
      }).join("");

      const emptyNote = pil.key === "lab" && person.labExcluded
        ? '<p class="tw-pillar-empty">خارج نطاق إسناد حركات المعمل.</p>'
        : '<p class="tw-pillar-empty">لا يوجد نشاط مسجّل في هذا المسار خلال الفترة.</p>';

      return '<div class="tw-pillar-box' + (mKeys.length ? "" : " is-empty") + '">' +
        '<div class="tw-pillar-head">' +
          '<strong>' + pil.icon + " " + pil.label + "</strong>" +
          '<span class="tw-pillar-sum">' + (pilSolo ? number(pilSolo) + " فردي" : "—") +
          (pilRank.rank && pilRank.active > 1 ? " · المركز #" + number(pilRank.rank) : "") + "</span>" +
        "</div>" +
        (itemsHTML ? "<ul>" + itemsHTML + "</ul>" : emptyNote) +
      "</div>";
    }).join("");

    const notesHTML = person.notes.slice().sort((a, b) => a.date.localeCompare(b.date) || a.row - b.row).map(n =>
      "<li><span>" + escape(n.label) + "</span><b>" + (n.count == null ? "دون عدد" : number(n.count)) + " · " + escape(n.status) + "</b><small>" + dateText(n.date) + " · صف " + number(n.row) + (n.info ? " · " + escape(n.info) : "") + "</small></li>"
    ).join("");

    return '<div class="tw-detail">' +
      '<div class="tw-dossier-summary">' +
        '<div><span>الترتيب الشامل في ' + jobLabel + '</span><strong>' + (overallRank.supervisor ? "إشراف تمريض" : overallRank.rank ? "#" + number(overallRank.rank) + " من " + number(overallRank.total) : "—") + '</strong><small>' + (metric !== "totalAll" && activeRank.rank ? "المركز #" + number(activeRank.rank) + " على المؤشر الحالي" : "بناءً على إجمالي الأعمال الفردية") + "</small></div>" +
        '<div><span>إجمالي الأعمال الفردية</span><strong>' + number(pt.total) + '</strong><small>حصة ' + shareAll + " من إجمالي " + jobLabel + (pt.shared ? " · + " + number(pt.shared) + " مشترك" : "") + "</small></div>" +
        '<div><span>أيام وساعات الحضور</span><strong>' + (att ? number(att.days) + " يوم" : "—") + '</strong><small>' + (att ? hoursFormat(att.hours) + " ساعة فعلية" : "التفصيل غير متاح") + "</small></div>" +
        '<div><span>معدل الإنجاز اليومي</span><strong>' + avgDay + '</strong><small>نشاط فردي / يوم حضور</small></div>' +
      "</div>" +
      '<div class="tw-spark-wrap"><h5>التوزيع الشهري الشخصي · ' + escape(metricInfo(metric)[0]) + '</h5><div class="tw-spark">' + sparkHTML + "</div></div>" +
      '<h5 class="tw-dossier-h">ملف الأعمال الكامل حسب المسارات الـ 4</h5>' +
      '<div class="tw-pillar-grid">' + groupedHTML + "</div>" +
      (notesHTML ? '<details class="tw-evidence"><summary>سجل ملاحظات الكشف ومراجع الصفوف (' + number(person.notes.length) + ")</summary><ul>" + notesHTML + "</ul></details>" : "") +
    "</div>";
  }

  function highlight(person, peers) {
    if (track === "lab" && person.labExcluded) return "خارج نطاق تقييم المعمل";
    const eligible = Object.keys(person.values).filter(key =>
      (track === "all" || D.indicators[key][2] === track) && score(person, key) > 0 && !["labActions", "noteRecords"].includes(key)
    );
    const results = eligible.map(key => {
      const val = score(person, key);
      const rk = peerRankInfo(person, peers, key);
      return { key, val, rank: rk.rank || 999, tie: rk.tie, comparable: !rk.supervisor && rk.active > 1 };
    }).sort((a, b) => (b.comparable - a.comparable) || (a.comparable ? a.rank - b.rank : 0) || b.val - a.val);
    const best = results[0];
    if (!best) return sharedScore(person, metric) > 0 ? "مشاركة موثّقة في أعمال مشتركة" : "لا يوجد نشاط فردي مسجّل في الفترة";
    return (best.comparable && best.rank === 1 ? (best.tie ? "🏆 الأعلى بالتعادل: " : "🏆 الأعلى في ") : "أبرز إنجاز: ") + D.indicators[best.key][0] + " (" + number(best.val) + ")";
  }

  function sortPeers(list, key) {
    return list.slice().sort((a, b) => {
      const supDiff = (a.role === "supervisor") - (b.role === "supervisor");
      if (supDiff) return supDiff;
      if (sortBy === "name") return a.name.localeCompare(b.name, "ar");
      if (sortBy === "days") return (b.attendance?.days || 0) - (a.attendance?.days || 0) || score(b, key) - score(a, key);
      if (sortBy === "rate") return dailyRate(b, key) - dailyRate(a, key) || score(b, key) - score(a, key);
      return score(b, key) - score(a, key) || sharedScore(b, key) - sharedScore(a, key) || a.name.localeCompare(b.name, "ar");
    });
  }

  function paintPeople(group, scopeLabel) {
    const q = D.cleanName(ui.search.value);
    const possible = q ? D.makeLookup(group)(q).people.map(p => p.id) : [];
    const visible = group.filter(p => !q || D.cleanName(p.name).includes(q) || p.id.includes(q) || possible.includes(p.id));
    ui.rankScope.textContent = scopeLabel + " · " + number(visible.length) + " فرد";

    const multiple = role === "all";
    const key = metric;
    const [, unit] = metricInfo(key);

    const sections = (multiple ? Object.keys(roleNames) : [role]).map(job => {
      const peers = group.filter(p => D.family(p) === job);
      const matches = sortPeers(visible.filter(p => D.family(p) === job), key);
      const limit = multiple ? 6 : 12;
      const list = showAll || q ? matches : matches.slice(0, limit);
      if (!list.length) return "";

      const nonSupPeers = peers.filter(p => p.role !== "supervisor");
      const high = Math.max(1, ...nonSupPeers.map(p => score(p, key)));
      const roleTotal = nonSupPeers.reduce((s, p) => s + score(p, key), 0) || 1;
      const showPodium = !q && sortBy === "score";

      const headerHTML =
        '<div class="tw-role-banner" data-job="' + job + '">' +
          '<div class="tw-role-title"><span class="tw-role-ico" aria-hidden="true">' + (roleIcons[job] || "👥") + "</span>" +
            "<h4>" + roleNames[job] + "</h4>" +
            '<span class="tw-role-count">' + number(peers.length) + " فرد</span>" +
          "</div>" +
          '<div class="tw-role-meta">إجمالي الوظيفة: <strong>' + number(nonSupPeers.reduce((s, p) => s + score(p, key), 0)) + " " + unit + "</strong></div>" +
        "</div>";

      const podiumHTML = showPodium ? renderPodium(job, peers, key) : "";

      const cardsHTML = list.map(p => {
        const v = score(p, key);
        const sh = sharedScore(p, key);
        const rk = peerRankInfo(p, peers, key);
        const med = medalFor(rk.rank);
        const pt = pillarTotals(p);
        const share = v && !rk.supervisor ? pctFmt((v / roleTotal) * 100) + "%" : "";
        const rate = p.attendance?.days && v ? rateFmt(v / p.attendance.days) : "";
        const isOpen = p.id === opened;

        const chipsHTML = pillarMeta.map(pil => {
          const val = pt[pil.key];
          return '<span class="tw-pchip' + (val ? " has-val" : "") + (track === pil.key ? " is-active" : "") + '" title="' + pil.label + '">' + pil.icon + " " + pil.label + ": <b>" + (val ? number(val) : "0") + "</b></span>";
        }).join("");

        return '<details class="tw-person ' + med.cls + (rk.supervisor ? " is-supervisor" : "") + '" data-id="' + p.id + '"' + (isOpen ? " open" : "") + "><summary>" +
          '<div class="tw-place ' + med.cls + '" aria-label="' + (rk.rank ? "المركز " + rk.rank + " من " + rk.total : rk.supervisor ? "إشراف" : "بدون ترتيب") + '">' +
            (rk.rank ? '<span class="tw-place-num">' + (med.icon || "#" + number(rk.rank)) + "</span><small>من " + number(rk.total) + "</small>"
              : rk.supervisor ? '<span class="tw-place-num">★</span><small>إشراف</small>'
              : '<span class="tw-place-num">—</span>') +
          "</div>" +
          '<div class="tw-main">' +
            '<div class="tw-id-row">' +
              "<strong>" + escape(p.name) + "</strong>" +
              '<span class="tw-badge-role" data-job="' + job + '">' + escape(roleBadges[p.role] || roleNames[job]) + "</span>" +
              '<span class="tw-badge-site">' + escape(siteLabel(p.site)) + "</span>" +
              '<span class="tw-badge-sap" dir="ltr">#' + escape(p.id) + "</span>" +
              '<button type="button" class="tw-cmp-btn' + (compareIds.includes(p.id) ? " is-picked" : "") + '" data-tw-compare="' + p.id + '" title="مقارنة مباشرة مع زميل في نفس الوظيفة">' + (compareIds.includes(p.id) ? "✓ في المقارنة" : "⚖ مقارنة") + "</button>" +
            "</div>" +
            '<div class="tw-best-line">' + escape(highlight(p, peers)) + "</div>" +
            '<div class="tw-pchips">' + chipsHTML + "</div>" +
          "</div>" +
          '<div class="tw-score-col">' +
            '<div class="tw-score-top"><b>' + (v ? number(v) : "—") + "</b>" + (share ? '<span class="tw-share-pill">' + share + "</span>" : "") + "</div>" +
            '<span class="tw-track"><i style="width:' + Math.min(100, 100 * v / high) + '%"></i></span>' +
            '<small>' + (sh ? "+ " + number(sh) + " مشترك" : unit + " فردي") + (rate ? " · " + rate + "/يوم" : "") + "</small>" +
          "</div>" +
          '<div class="tw-att-col">' +
            '<span><b>' + (p.attendance ? number(p.attendance.days) : "—") + "</b><small>يوم حضور</small></span>" +
            '<span><b>' + (p.attendance ? hoursFormat(p.attendance.hours) : "—") + "</b><small>ساعة</small></span>" +
          "</div>" +
          '<span class="tw-chevron" aria-hidden="true">' + (isOpen ? "⌃" : "⌄") + "</span>" +
        "</summary>" + (isOpen ? renderPersonDossier(p, peers) : "") + "</details>";
      }).join("");

      return '<div class="tw-role-section">' + headerHTML + podiumHTML + '<div class="tw-cards-list">' + cardsHTML + "</div></div>";
    }).join("");

    const cmpHTML = (() => {
      const picked = compareIds.map(id => staff.find(p => p.id === id)).filter(Boolean);
      if (!picked.length) return "";
      if (picked.length === 1) return '<div class="tw-compare-bar"><span>⚖ تم اختيار <b>' + escape(picked[0].name) + '</b> — اختر شخصاً ثانياً بالضغط على «⚖ مقارنة» للمقارنة المباشرة.</span><button type="button" data-tw-compare-clear>إلغاء</button></div>';
      const [a, b] = picked, pa = pillarTotals(a), pb = pillarTotals(b);
      const row = (lbl, va, vb) => { const wa = va > vb ? " is-win" : "", wb = vb > va ? " is-win" : ""; return "<tr><td class=\"tw-c-v" + wa + "\">" + number(va) + "</td><th>" + lbl + "</th><td class=\"tw-c-v" + wb + "\">" + number(vb) + "</td></tr>"; };
      return '<div class="tw-compare-panel"><div class="tw-compare-head"><strong>⚖ مقارنة مباشرة بين فردين</strong><button type="button" data-tw-compare-clear>إغلاق المقارنة ✕</button></div><table class="tw-compare-tbl"><thead><tr><th>' + escape(a.name) + " <small>(" + escape(roleBadges[a.role] || "") + " · " + escape(siteLabel(a.site)) + ")</small></th><th>البند</th><th>" + escape(b.name) + " <small>(" + escape(roleBadges[b.role] || "") + " · " + escape(siteLabel(b.site)) + ")</small></th></tr></thead><tbody>" +
        row("⭐ إجمالي الأعمال الفردية", pa.total, pb.total) +
        row("🧪 المعمل", pa.lab, pb.lab) +
        row("🩺 الكشف الدوري", pa.periodic, pb.periodic) +
        row("📋 المبادرات", pa.initiative, pb.initiative) +
        row("📝 الملاحظات · أعمال إضافية", pa.notes, pb.notes) +
        row("🤝 الأعمال المشتركة", pa.shared, pb.shared) +
        row("📅 أيام الحضور", a.attendance?.days || 0, b.attendance?.days || 0) +
        "</tbody></table></div>";
    })();
    ui.people.innerHTML = cmpHTML + (sections || '<p class="tw-blank">لا توجد أسماء مطابقة للبحث أو الفلاتر الحالية.</p>');
    const limitCheck = multiple ? 6 : 12;
    ui.more.hidden = Boolean(q) || (multiple ? Object.keys(roleNames).every(job => visible.filter(p => D.family(p) === job).length <= limitCheck) : visible.length <= limitCheck);
    ui.more.textContent = showAll ? "اختصار القائمة" : "عرض كل الأفراد (" + number(visible.length) + ")";
  }

  /* ------------------------------------------------------------------
     5. One-Click CSV/Excel Export of Full Ranked Team Scorecard
     ------------------------------------------------------------------ */
  function exportCSV() {
    if (!staff.length) return;
    const members = staff.filter(p => role === "all" || D.family(p) === role).filter(p => !site || p.site === site);
    const headers = [
      "الوظيفة", "المركز في الوظيفة", "الرقم الوظيفي", "الاسم", "المقر",
      "إجمالي الأعمال الفردية", "الأعمال المشتركة", "حصة الوظيفة %",
      "المعمل (إجمالي)", "تسليم أنبوبة FIT", "استلام عينة FIT", "سحب PSA",
      "الكشف الدوري", "المبادرات (مراجعة + مزمنة)", "استبيانات جديدة", "أعمال الملاحظات المؤكدة",
      "أيام الحضور", "ساعات العمل الفعلية", "متوسط الإنجاز / يوم"
    ];
    const rows = [headers];
    for (const job of (role === "all" ? Object.keys(roleNames) : [role])) {
      const peers = members.filter(p => D.family(p) === job);
      const roleTotal = peers.filter(p => p.role !== "supervisor").reduce((s, p) => s + score(p, "totalAll"), 0) || 1;
      for (const p of sortPeers(peers, metric)) {
        const pt = pillarTotals(p);
        const rk = peerRankInfo(p, peers, metric);
        const days = p.attendance?.days ?? "";
        const hrs = p.attendance?.hours ?? "";
        const avg = p.attendance?.days ? (pt.total / p.attendance.days).toFixed(2) : "";
        rows.push([
          roleBadges[p.role] || roleNames[job],
          rk.supervisor ? "إشراف" : (rk.rank || "—"),
          p.id, p.name, siteLabel(p.site),
          pt.total, pt.shared, rk.supervisor ? "" : ((pt.total / roleTotal) * 100).toFixed(1) + "%",
          pt.lab, score(p, "fitTube"), score(p, "fitSample"), score(p, "psa"),
          pt.periodic, pt.initiative, score(p, "newSurvey"), pt.notes,
          days, hrs, avg
        ]);
      }
    }
    const safeCell = v => {
      const s = String(v ?? "");
      const guarded = /^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/.test(s) ? "'" + s : s;
      return '"' + guarded.replace(/"/g, '""') + '"';
    };
    const csv = "\ufeff" + rows.map(r => r.map(safeCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "تقييم_أعمال_الفريق_" + from + "_" + to + ".csv";
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  /* ------------------------------------------------------------------
     6. Main Render Loop & Event Wiring
     ------------------------------------------------------------------ */
  function repaintPeople() {
    if (active() && displayedGroup) paintPeople(displayedGroup.group,displayedGroup.scopeLabel);
  }

  function render() {
    if (!active() || !data) return;
    if (!model || model.data !== data || model.from !== from || model.to !== to || model.revision !== sourceRevision) {
      staff = D.makePeriod({...data,notes:effectiveNotes()}, effective(), from, to);
      model = {data,from,to,revision:sourceRevision};
    }
    if (role !== "all" && !staff.some(p => D.family(p) === role)) role = D.family(staff[0]);
    for (const button of ui.roles.querySelectorAll("button")) {
      button.hidden = button.value !== "all" && !staff.some(p => D.family(p) === button.value);
      button.setAttribute("aria-pressed", String(role === button.value));
    }
    const members = staff.filter(p => role === "all" || D.family(p) === role);
    paintSites(members);
    const group = members.filter(p => !site || p.site === site);
    const scopeLabel = (roleNames[role] || "الفريق كله") + " · " + siteLabel(site);
    displayedGroup = {group,scopeLabel};
    options(); paintTracks(group); stats(group); charts(group, scopeLabel); repaintPeople(); renderSources(); paintAudit();
    ui.workTitle.textContent = track === "all" ? "الترتيب الشامل لأعمال الفريق"
      : track === "notes" ? "ترتيب الملاحظات · أعمال إضافية" : "ترتيب " + sourceNames[track];
    ui.coverage.textContent = track === "all"
      ? "الترتيب محسوب داخل كل وظيفة على حدة بناءً على مجموع وحدات الأنشطة الفردية الموثّقة، اضغط على أي اسم لفتح الملف التفصيلي الكامل."
      : track === "lab" ? labCoverage(group)
      : track === "notes"
        ? (hasAnyNotes() ? "عدد الأنشطة يحسب كل نشاط فردي مؤكد مرة من عمود الملاحظات في الكشف الدوري. اضغط على أي اسم لعرض تفاصيل الحالات ومراجع الصفوف." : "اضغط «تحديث الأعمال» لإعادة محاولة قراءة الملاحظات من سجل الكشف الدوري.")
        : "الترتيب للفردي داخل كل وظيفة، وعدد الأعمال المشتركة والملف الشامل ظاهران بجانب كل اسم.";
    ui.periodLabel.textContent = dateText(from) + " – " + dateText(to);
    ui.content.hidden = false; ui.welcome.hidden = true; ui.refresh.hidden = false;
    if (ui.export) ui.export.hidden = false;
  }

  function setDates(a, b) {
    if (!dateOK(a) || !dateOK(b) || a > b) {
      ui.message.textContent = "اختَر بداية ونهاية صحيحتين بين ١ يناير و٣٠ نوفمبر ٢٠٢٦، بحيث تسبق البداية النهاية أو تساويها.";
      return;
    }
    from = a; to = b; auditLimit = 12; ui.from.value = from; ui.to.value = to; ui.message.textContent = ""; opened = ""; showAll = false; render();
  }

  function closePanel() {
    panel.hidden = true; region.removeAttribute("data-team-open"); nav.setAttribute("aria-expanded", "false");
  }

  function clear() {
    controller?.abort(); controller = null; selection++; data = null; live = {}; status = {}; staff = []; fileName = ""; supplementName = "";
    if (pendingPaint) cancelAnimationFrame(pendingPaint);
    pendingPaint = 0; model = null; displayedGroup = null;
    from = D.start; to = D.end; role = "all"; track = "all"; metric = "totalAll"; sortBy = "score"; auditLimit = 12; site = ""; opened = ""; showAll = false; compareIds = [];
    closePanel();
    ui.content.hidden = true; ui.welcome.hidden = false; ui.refresh.hidden = true; ui.refresh.disabled = false;
    if (ui.export) ui.export.hidden = true;
    for (const el of [ui.people, ui.sites, ui.stats, ui.trend, ui.roleChart, ui.sources, ui.metric, ui.auditRows]) el.replaceChildren();
    for (const el of [ui.message, ui.sourceBanner, ui.fileLabel, ui.rankScope, ui.trendScope, ui.chartScope, ui.coverage]) el.textContent = "";
    ui.periodLabel.textContent = dateText(from) + " – " + dateText(to);
    ui.auditTitle.textContent = "سجل مراجعة الملاحظات";
    ui.file.value = ""; ui.supplement.value = ""; ui.supplementControl.hidden = true; ui.search.value = "";
    if (ui.sort) ui.sort.value = "score";
    ui.from.value = from; ui.to.value = to;
  }

  function sync() {
    const id = session();
    if (id !== currentSession || (!id && data)) { clear(); currentSession = id; }
    nav.hidden = !id;
    if (!id || !regional()) closePanel();
  }

  nav.addEventListener("click", () => {
    sync();
    if (!allowed() || !regional()) return;
    region.setAttribute("data-team-open", "1"); panel.hidden = false; nav.setAttribute("aria-expanded", "true");
    document.getElementById("twTitle").focus(); if (data) render();
  });
  ui.back.addEventListener("click", () => { closePanel(); nav.focus(); });
  ui.refresh.addEventListener("click", refresh);
  ui.export?.addEventListener("click", exportCSV);

  ui.file.addEventListener("change", async () => {
    const file = ui.file.files[0]; ui.file.value = "";
    if (!file || !active()) return;
    const seq = ++selection, id = session(); ui.message.textContent = "جارٍ قراءة ملف الفريق…";
    try {
      if (file.size > 16 * 1024 * 1024) throw Error();
      const pack = /\.xlsx$/i.test(file.name) ? await readExcel(file) : checkFile(JSON.parse(await file.text()));
      if (seq !== selection || session() !== id || !active()) return;
      controller?.abort(); controller = null; live = {}; status = {}; data = pack; fileName = file.name; supplementName = "";
      ui.supplementControl.hidden = Boolean(pack.hasNotes);
      opened = ""; site = ""; role = "all"; track = "all"; metric = "totalAll"; sortBy = "score"; showAll = false; compareIds = []; ui.search.value = "";
      if (ui.sort) ui.sort.value = "score";
      ui.message.textContent = ""; ui.refresh.disabled = false;
      setDates(D.start, D.end); void refresh();
    } catch {
      if (seq === selection && active()) ui.message.textContent = "تعذرت قراءة الملف. اختَر Excel فيه صفحة «ملخص الموظفين» بأعمدة الرقم الوظيفي والاسم والوظيفة، أو ملف التقييم الجاهز.";
    }
  });

  ui.supplement.addEventListener("change", async () => {
    const file = ui.supplement.files[0]; ui.supplement.value = "";
    if (!file || !active() || !data) return;
    const seq = ++selection, id = session();
    ui.message.textContent = "جارٍ مطابقة تفاصيل الحضور والملاحظات…";
    try {
      if (file.size > 16 * 1024 * 1024) throw Error();
      const supplement = checkFile(JSON.parse(await file.text()));
      if (seq !== selection || session() !== id || !active()) return;
      const incoming = mergeDetails(data, supplement);
      controller?.abort(); controller = null; ui.refresh.disabled = false;
      data = incoming; supplementName = file.name;
      ui.message.textContent = "تمت إضافة التفاصيل المطابقة للاسم والرقم الوظيفي.";
      render(); void refresh();
    } catch {
      if (seq === selection && active()) ui.message.textContent = "تعذرت إضافة التفاصيل. اختَر ملف التقييم الموافق للقائمة.";
    }
  });

  ui.roles.addEventListener("click", e => {
    const btn = e.target.closest("button");
    if (!active() || !btn) return;
    role = btn.value; site = ""; if (track === "periodic") metric = trackMetric(); opened = ""; showAll = false; ui.search.value = ""; render();
  });
  ui.sites.addEventListener("click", e => {
    const btn = e.target.closest("[data-site]"); if (!active() || !btn) return;
    site = btn.dataset.site; opened = ""; showAll = false; render();
  });
  ui.tracks.addEventListener("click", e => {
    const button = e.target.closest("button");
    if (!active() || !data || !button || track === button.value) return;
    track = button.value;
    metric = trackMetric();
    opened = ""; showAll = false;
    render();
  });
  ui.auditMore.addEventListener("click", () => {
    if (!active() || !data) return;
    auditLimit += 12;
    paintAudit();
  });
  ui.metric.addEventListener("change", () => { metric = ui.metric.value; opened = ""; render(); });
  ui.sort?.addEventListener("change", () => { sortBy = ui.sort.value; opened = ""; repaintPeople(); });
  ui.dates.addEventListener("submit", e => { e.preventDefault(); setDates(ui.from.value, ui.to.value); });
  ui.reset.addEventListener("click", () => setDates(D.start, D.end));
  ui.trend.addEventListener("click", e => {
    const m = e.target.closest("[data-month]")?.dataset.month;
    if (!active() || !m) return;
    const last = new Date(Date.UTC(2026, Number(m.slice(5)), 0)).toISOString().slice(0, 10);
    setDates(m + "-01" < from ? from : m + "-01", last > to ? to : last);
  });
  ui.search.addEventListener("input", () => { opened = ""; repaintPeople(); });
  ui.more.addEventListener("click", () => { showAll = !showAll; repaintPeople(); });

  ui.people.addEventListener("click", e => {
    if (e.target.closest("[data-tw-compare-clear]")) { e.preventDefault(); e.stopPropagation(); compareIds = []; repaintPeople(); return; }
    const cmpBtn = e.target.closest("[data-tw-compare]");
    if (cmpBtn && active()) {
      e.preventDefault(); e.stopPropagation();
      const id = cmpBtn.dataset.twCompare;
      if (compareIds.includes(id)) compareIds = compareIds.filter(x => x !== id);
      else compareIds = [...compareIds.slice(-1), id];
      repaintPeople(); return;
    }
    const pod = e.target.closest("[data-podium-open]");
    if (pod && active()) {
      const id = pod.dataset.podiumOpen;
      opened = id;
      repaintPeople();
      const target = ui.people.querySelector('[data-id="' + id + '"]');
      target?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const row = e.target.closest(".tw-person > summary")?.parentElement;
    if (!active() || !row) return;
    e.preventDefault();
    const id = row.dataset.id;
    opened = opened === id ? "" : id;
    repaintPeople();
    ui.people.querySelector('[data-id="' + id + '"] > summary')?.focus({ preventScroll: true });
  });

  for (const name of ["dashboardTabChanged", "elAuthStateChanged"]) document.addEventListener(name, sync);
  new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ["data-active-tab", "data-active-initiative", "data-checkups-open"] });
  new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ["data-el-auth-role", "class"] });
  clear(); sync();
})();
