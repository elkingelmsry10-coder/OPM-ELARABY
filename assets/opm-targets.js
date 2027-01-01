// Only daily aggregate counts persist. In-memory swipe matching is discarded on sign-out.
(function (global) {
  "use strict";
  const worker = typeof document === "undefined",
    url = worker ? self.location.href : document.currentScript?.src || document.baseURI;
  const reader = "./sheetjs-reader.js?v=3d028df93ea5";
  if (worker) importScripts("./opm-target-engine.js?v=d9820af6e7b5", reader);
  const E = global.OPMTargetEngine;
  async function decode(files, X) {
    const job = E.make();
    let n = 0;
    for (const file of files) {
      if (!/\.(xlsx|xlsb|xls|csv)$/i.test(file.name)) throw Error("اختر ملف Excel أو CSV.");
      const book = X.read(new Uint8Array(await file.arrayBuffer()), {
        type: "array",
        dense: true,
        cellFormula: false,
        cellHTML: false,
        cellText: false,
        cellDates: false,
        raw: true,
        codepage: 65001,
      });
      let found = false;
      for (const title of book.SheetNames) {
        const sh = book.Sheets[title];
        if (!sh["!ref"]) continue;
        const range = X.utils.decode_range(sh["!ref"]);
        if (range.e.r > 1048575) throw Error("قسّم السحبة إلى شهور.");
        const val = (r, c) =>
          (sh["!data"]?.[r]?.[c] || sh[r]?.[c] || sh[X.utils.encode_cell({ r, c })])?.v ?? "";
        let name = "",
          offset = 0;
        for (const [k, cols] of Object.entries(E.headings)) {
          for (const start of k.startsWith("SAP_") ? [0, 2] : [0]) {
            if (cols.every((c, i) => E.code(val(0, i + start)) === E.code(c))) {
              name = k;
              offset = start;
              break;
            }
          }
          if (name) break;
        }
        if (!name) {
          if (E.headings[title]) throw Error("عناوين الأعمدة غير مطابقة في " + title);
          continue;
        }
        found = true;
        const cols = E.headings[name];
        for (let i = 1; i <= range.e.r; i++) {
          const row = cols.map((_, j) => val(i, j + offset));
          if (name === Object.keys(E.headings)[0])
            for (const j of [4, 6, 10])
              if (typeof row[j] === "number") row[j] = X.SSF.format("hh:mm:ss", row[j]);
          try {
            job.read(name, row);
          } catch (err) {
            throw Error(title + " · صف " + (i + 1) + " · " + err.message);
          }
          if (++n % 4000 === 0 && !worker) await new Promise((r) => setTimeout(r, 0));
        }
      }
      if (!found) throw Error("لم يتم التعرف على عناوين الأعمدة في " + file.name);
    }
    const result = job.finish(true);
    if (!result.attendance.size && !result.rows.length)
      throw Error("لم يُعثر على حركات P10 سليمة بين 06:30 و10:00. راجع الوقت وربط أجهزة TID.");
    return result;
  }
  if (worker) {
    global.onmessage = async ({ data }) => {
      try {
        global.postMessage(await decode(data, global.XLSX));
      } catch (err) {
        global.postMessage({ error: err.message });
      }
    };
    return;
  }
  async function local(files) {
    const f = document.createElement("iframe");
    f.hidden = true;
    document.body.append(f);
    try {
      await new Promise((ok, no) => {
        const s = f.contentDocument.createElement("script");
        s.src = global.OPMPreview ? reader : new URL(reader, url);
        s.onload = ok;
        s.onerror = () => no(Error("تعذر تحميل قارئ الملفات."));
        f.contentDocument.head.append(s);
      });
      return await decode(files, f.contentWindow.XLSX);
    } finally {
      f.remove();
    }
  }
  let stop = null;
  async function readFiles(files) {
    if (global.OPMPreview && global.XLSX) return decode(files, global.XLSX);
    if (!global.Worker) return local(files);
    return new Promise((ok, fail) => {
      let w;
      try {
        w = new Worker(url);
      } catch {
        ok(local(files));
        return;
      }
      const finish = () => {
        w.terminate();
        stop = null;
      };
      stop = () => {
        finish();
        fail(Error("أُلغيت القراءة."));
      };
      w.onmessage = ({ data }) => {
        finish();
        data.error ? fail(Error(data.error)) : ok(data);
      };
      w.onerror = (e) => {
        e.preventDefault();
        finish();
        ok(local(files));
      };
      w.postMessage(files);
    });
  }
  const modes = {
    estimated: "تقديري من التواريخ",
    first: "أول قراءة",
    opening: "رصيد افتتاحي",
    reconstructed: "من فترات الاستحقاق",
    mixed: "مصادر مختلفة",
    missing: "غير مؤرشف",
  };
  const serviceNames = {
    survey: "الاستبيانات",
    lab: "إجمالي التحاليل",
    fit: "FIT",
    psa: "PSA",
    periodic: "الكشف الدوري",
    repeat: "التردد",
  };
  const Q = "قويسنا",
    B = "بنها_قليوب";
  const norm = (x) =>
    String(global.__opmNormalizeId?.(x) ?? x ?? "")
      .replace(/^0+(?=\d)/, "")
      .trim();
  const time = () =>
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Cairo",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    }).format(new Date());
  const group = (r) =>
    global.__opmSite?.of?.(r) || global.__opmSite?.code?.(r.workplace) || E.site(r.workplace);
  function capture(facts, d, at) {
    const input = facts.input,
      att = global.__ATTENDANCE_STATE__,
      records = new Map();
    const swipes = at >= "10:00:00" ? global.OPMRewind.morning(att, d) : null;
    const stamped = !!swipes?.size;
    const values = new Map();
    function begin(k, canAttend) {
      for (const b of [...E.sites, "BNQL"])
        values.set(b + "|" + k, [
          d,
          b,
          k,
          0,
          at,
          canAttend ? 0 : null,
          canAttend ? at : "",
          canAttend ? "verified" : "missing",
          "first",
          "live",
          at,
          "am1",
        ]);
    }
    function add(site, k, index) {
      if (site === "BNHA" || site === "QLUP") add("BNQL", k, index);
      const row = values.get(site + "|" + k);
      if (row && row[index] != null) row[index]++;
    }
    function loc(r) {
      const s = group(r);
      if (E.sites.includes(s)) return s;
      const region = global.__opmSite?.category?.(r.workplace);
      return region === B ? "BNQL" : region === Q ? "QUSN" : "OTHER";
    }
    function pending(r, k) {
      const b = loc(r),
        id = norm(r.sap);
      add(b, k, 3);
      if (!id || !stamped || !swipes.has(id)) return;
      if (k === "periodic") add(b, k, 5);
      else {
        const codes = new Set([swipes.get(id)]);
        if (codes?.size === 1) add([...codes][0], k, 5);
      }
    }
    const freshBase =
      input.master?.length > 0 && typeof global.done === "function" && global.navigator?.onLine !== false;
    if (freshBase && input.master.some((r) => r.workplace || global.__opmSite?.of?.(r))) {
      begin("survey", false);
      for (const r of input.master) if (!global.OPMRewind.surveyDone(r)) add(loc(r), "survey", 3);
    }
    const pulse = input.sources?.periodic;
    if (
      input.referenceReady &&
      input.reference?.length &&
      input.reference.some((r) => r.workplace) &&
      pulse?.ready &&
      pulse.bySap &&
      !input.sources.cached &&
      !input.sources.error &&
      !input.sources.loading
    ) {
      begin("periodic", stamped);
      for (const r of input.reference)
        if (
          !pulse.bySap.has(norm(r.sap)) ||
          ["carry", "pending", "due"].includes(pulse.bySap.get(norm(r.sap))?.state)
        )
          pending(r, "periodic");
    }
    const model = global.__V50_TEST__;
    if (
      freshBase &&
      model?.groups &&
      global.OPM27Rules?.loaded === true &&
      input.snapshot?.info?.fresh &&
      global.__OPM_TARGET_V38__?.ready?.() &&
      !global.__opmReopenUnloggedLab
    ) {
      // Daily balances measure people. An unresolved referral can stay visible
      // for follow-up without becoming a confirmed opening count (or a zero).
      const scope = { fit: new Map(), psa: new Map(), lab: new Map() };
      const unknown = new Set();
      for (const r of model.groups()) {
        if (global.OPM27Rules.blocked?.(r, model.state?.grades, String(r.org || "غير محدد").trim())) continue;
        const id = norm(r.sap) || (r.nid ? "nid:" + norm(r.nid) : "");
        for (const k of ["fit","psa"]) {
          if (r[k+"NeedsReview"] || (r[k] && (!id || ["order_review","identity_review"].includes(r[k+"DecisionCode"])))) {
            unknown.add(k);
            unknown.add("lab");
          } else if (r[k]) {
            scope[k].set(id, r);
            scope.lab.set(id, r);
          }
        }
      }
      for (const k of ["lab", "fit", "psa"]) {
        if (unknown.has(k)) continue;
        begin(k, stamped);
        for (const r of scope[k].values()) pending(r, k);
      }
    }
    for (const r of values.values()) records.set(E.ident(r), r);
    return [...records.values()];
  }
  function updateFirst(map, rows) {
    let changed = false;
    for (const raw of rows) {
      const r = E.record(raw),
        key = E.ident(r),
        old = map.get(key);
      if (!old) {
        map.set(key, r);
        changed = true;
      } else if (old[8] === "first" && old[5] == null && r[5] != null) {
        if (r[2] === "periodic" && r[5] > old[3]) continue;
        map.set(key, [...old.slice(0, 5), ...r.slice(5, 8), ...old.slice(8)]);
        changed = true;
      }
    }
    return changed;
  }
  function getDay(c, date, area) {
    const rows = area ? [c.days.get(date).get(area)] : [...c.days.get(date).values()];
    const q = Object.fromEntries(c.comparison(rows).map((m) => [m.key, m]));
    const t = {};
    for (const k of E.services) {
      const parts = rows.map((r) => E.combine(c.archive, date, r.region, c.town, k));
      const sum = (field) =>
        parts.every((p) => p[field] != null) ? parts.reduce((s, p) => s + p[field], 0) : null;
      const flags = new Set(parts.map((p) => p.mode));
      t[k] = {
        target: sum("target"),
        attendance: sum("attendance"),
        mode: sum("target") == null ? "missing" : flags.size === 1 ? parts[0].mode : "mixed",
        records: parts.flatMap((p) => p.rows),
      };
    }
    const data = {};
    for (const k of ["survey", "fit", "psa", "periodic", "repeat"]) {
      const lab = k === "fit" || k === "psa";
      const actual = lab ? (c.labReady ? rows.reduce((sum, r) => sum + r.moh[k], 0) : null) : q[k].a.partial ? null : q[k].actual;
      const logged = q[k].l.partial ? null : q[k].logged;
      data[k] = {
        ...t[k],
        logged,
        actual,
        diff: actual == null || logged == null || q[k].partial ? null : actual - logged,
        ours: lab ? (c.ready.ours ? rows.reduce((a, b) => a + b.actual[k], 0) : null) : q[k].actual,
        estimated: lab ? rows.reduce((s, r) => s + r.moh.inferred[k], 0) : 0,
      };
    }
    data.lab = t.lab;
    return data;
  }
  function create({ session, today, changed, esc, n, fmt }) {
    let index,
      reconstructing=false,
      basis,
      attendance = new Map(),
      cloud = new Map(),
      syncSeq = 0;
    let current = new Map(),
      server = new Map(),
      first = new Map(),
      loaded = new Map(),
      state = "",
      busy = false,
      pending = false,
      who = "",
      syncTime = 0,
      sendAt = 0,
      version = 0,
      lastVisit = "",
      localError = false;
    const mark = () => {
      current = new Map(first);
      if (index) {
        const matched = new Map();
        for (const [k, v] of index.map) {
          if(v[0]!==today() || current.get(k)?.[8]==="first")continue;
          const d = v[0],
            service = v[2],
            roll = [d, "BNQL", service].join("|");
          if(current.get(roll)?.[8]==="first")continue;
          const source = attendance.get(d) || cloud.get(d);
          if (source && !matched.has(d)) matched.set(d, global.OPMRewind.match(index, d, source));
          const uncertain = index.unknownAttendance?.get(service);
          const h = service !== "survey" && (!uncertain || d<uncertain) && matched.has(d)
            ? matched.get(d).get(k) || 0 : null;
          current.set(k, [
            ...v.slice(0, 5),
            h,
            h == null ? "" : "06:30-10:00",
            h == null ? "missing" : "verified",
            "estimated",
            attendance.has(d) ? "file" : cloud.has(d) ? "cloud" : "reverse",
            "",
            "am1",
          ]);
        }
      }
      // Never complete a partial pair of towns from a different source.
      for (const layer of [loaded, server]) {
        // Measured server readings always take priority over reconstructed estimates.
        const layerRows = [...layer.values()];
        for (const v of layerRows) {
          if (["BNHA", "QLUP", "BNQL"].includes(v[1])) {
            for (const town of ["BNHA", "QLUP", "BNQL"]) current.delete([v[0], town, v[2]].join("|"));
          }
        }
        for (const v of layerRows) current.set(E.ident(v), v);
      }
      version++;
      changed();
    };
    function reset() {
      stop?.();
      pause();
      index = basis = null;
      reconstructing=false;
      attendance = new Map();
      cloud = new Map();
      syncSeq++;
      current = new Map();
      server = new Map();
      first = new Map();
      loaded = new Map();
      who = "";
      state = "";
      busy = pending = false;
      syncTime = sendAt = 0;
      archiveFailed=false;readDay="";
      version++;
      lastVisit = "";
      localError = false;
    }
    function start() {
      if (!session() || who === session()) return;
      reset();
      who = session();
      // Older unscoped local readings remain untouched. They are not server observations.
      mark();
    }
    // The registration feed may complete after the annual comparison.
    document.addEventListener?.("opm27OrdersUpdated", () => {
      if (session() && document.body.dataset.activeTab==="regionalDaily") changed();
    });
    let rebuildTimer=0;
    let archiveRequest,archiveFailed=false,readDay="";
    function pause(){
      if(archiveRequest){archiveRequest.abort();archiveRequest=null;pending=false;syncTime=0;}
      clearTimeout(rebuildTimer);
      if(!reconstructing)return;
      basis=null;reconstructing=false;
    }
    function rebuild(facts) {
      if (!session()||pending)return;
      const ds=today();
      if(ds<"2027-01-01"||ds>"2027-12-31"||E.services.every(k=>["قويسنا","بنها_قليوب"].every(
        r=>E.combine(current,ds,r,"",k).mode==="first")))return;
      const input = facts.input,
        att = global.__ATTENDANCE_STATE__,
        sig = [
          today(),
          input.master,
          input.master?.length,
          input.sources?.periodic?.bySap,
          input.sources?.periodic?.ready,
          input.snapshot?.key,
          input.snapshot?.labs?.length,
          global.OPM27Rules?.revision,
          global.__ALL_DATA_RAW,
          global.__dashboardRegion,
          JSON.stringify([...(global.__V50_TEST__?.state?.grades || [])].sort()),
          global.__dataRevision,
          input.reference,
          input.referenceReady,
          att?.rows,
          att?.count,
          global.__opmReferenceRevision,
        ];
      if (basis && sig.every((v, i) => basis[i] === v)) return;
      basis = sig;
      const sid=session(), d=sig[0], revision=global.OPM27Rules?.revision;
      const active=()=>basis===sig && sid===session() && today()===d &&
        global.OPM27Rules?.revision===revision &&
        document.body.dataset.activeTab==="regionalDaily" &&
        document.body.dataset.activeInitiative!=="chronic" && document.body.dataset.checkupsOpen!=="1";
      // Never display an estimate from a superseded source, even while recalculating.
      index=null;
      reconstructing=true;
      mark();
      const finish=async()=>{
        try {
          const result=await global.OPMRewind.buildAsync(facts,d,active);
          if(!result || !active()){
            if(basis===sig){basis=null;reconstructing=false;}
            return;
          }
          index=result;
          const latest=global.OPMRewind.morning(att,d);
          if(latest)cloud.set(d,latest);
        } catch {
          if(basis!==sig)return;
          state="تعذّر احتساب التقديرات. يُعرض المتاح من الأرصدة المسجلة فقط.";
        }
        reconstructing=false;
        mark();
      };
      // Let incoming sources coalesce before beginning the expensive pass.
      clearTimeout(rebuildTimer);
      rebuildTimer=setTimeout(finish,48);
    }
    async function pull(d) {
      const sid = session();
      if (!sid || busy || !d) return;
      const seq = ++syncSeq;
      busy = true;
      state = "جارٍ مطابقة حضور اليوم المحدد…";
      mark();
      try {
        const caps = await global.__opmTransport52?.init?.();
        if (!caps?.includes("morningRosterV1"))
          throw Error("استورد سحبة SAP محليًا أو حدّث خادم Google لقراءة تابة الأرشيف.");
        if (seq !== syncSeq || sid !== session()) return;
        const reply = await global.__opmGatewayAuthCall({ op: "morningRosterV1", day: d }, 90000);
        if (seq !== syncSeq || sid !== session()) return;
        if (reply?.day !== d || !Array.isArray(reply.rows) || !reply.rows.length)
          throw Error("لا توجد بصمات صباحية مؤكدة لليوم. راجع السحبة وأجهزة TID.");
        cloud.set(d, new Map(reply.rows));
        state = "تم ربط حضور " + fmt(d) + " من أرشيف SAP";
      } catch (err) {
        if (seq === syncSeq) state = err.message || "تعذر جلب السحبة";
      } finally {
        if (seq === syncSeq) {
          busy = false;
          mark();
        }
      }
    }
    function checkpoint() { if (session()) start(); }
    async function sync(force = false) {
      if (!session() || pending || (!force && readDay===today() && Date.now() - syncTime < (archiveFailed?60000:300000))) return;
      start();
      const sid = who, req=archiveRequest=new AbortController();
      pending = true;
      syncTime = Date.now();readDay=today();
      try {
        const caps = await global.__opmTransport52?.init?.();
        if (!caps?.includes("regionalTargetsAM1") || sid !== session() || req!==archiveRequest)return;
        // Client counts never enter the shared archive.
        const reply = await global.__opmGatewayAuthCall(
          { op: "regionalTargetsV1" },
          45000,req.signal,
        );
        if (req!==archiveRequest || sid !== session() || sid !== who)return;
        if (reply?.schema !== "opm-targets-v1" || !Array.isArray(reply.rows)) throw Error();
        server = E.rowsToMap(reply.rows);
        archiveFailed=false;
        state="";
        sendAt = Date.now();
        mark();
      } catch {
        if(req===archiveRequest && sid===session()) {
          archiveFailed=true;
          state = "لم يُحدَّث الأرشيف المشترك. راجع مصدر الرصيد.";
          mark();
        }
      } finally {
        if (who === sid&&req===archiveRequest){pending=false;archiveRequest=null;changed();}
      }
    }
    async function load(files) {
      const sid = session();
      if (!sid || busy || !files.length) return;
      busy = true;
      state = "قراءة الأرصدة على الجهاز…";
      mark();
      try {
        const out = await readFiles(files);
        if (sid !== session() || sid !== who) return;
        const next = E.rowsToMap(out.rows);
        if ([...next.values()].some((r) => r[0] > today())) throw Error("الملف يتضمن تواريخ مستقبلية.");
        loaded = next;
        attendance = out.attendance || new Map();
        state =
          "ملف خاص للجلسة · " +
          n(new Set([...out.rows.map((r) => r[0]), ...attendance.keys()]).size) +
          " يوم" +
          (out.invalid ? " · بصمات تحتاج مراجعة " + n(out.invalid) : "") +
          (out.unknown ? " · أجهزة غير معرّفة " + n(out.unknown) : "");
      } catch (err) {
        if (sid === session())
          state = (loaded.size ? "الملف السابق ما زال مستخدمًا. " : "") + (err.message || "تعذّرت القراءة.");
      } finally {
        if (sid === who) {
          busy = false;
          mark();
        }
      }
    }
    function clear() {
      if (busy) {
        stop?.();
        return;
      }
      attendance = new Map();
      loaded = new Map();
      state = "";
      mark();
    }
    const origin = (r) =>
      r[8] === "estimated"
        ? "احتساب عكسي" + (r[5] == null ? "" : r[9] === "file" ? " · بصمة ملف الجلسة" : " · بصمة SAP")
        : loaded.get(E.ident(r)) === r
          ? "ملف الجلسة"
          : server.get(E.ident(r)) === r
            ? "الأرشيف المشترك"
            : "هذا الجهاز";
    const api = {
      rebuild, pause,
      get rebuilding(){return reconstructing;},
      pull,
      get readAt(){return sendAt;},
      get delayed(){return archiveFailed||!!(pending&&sendAt);},
      get omitted() {
        return index?.omitted || 0;
      },
      get map() {
        return current;
      },
      get revision() {
        return version;
      },
      start,
      reset,
      checkpoint,
      sync,
      load,
      clear,
      origin,
      get status() {
        if(reconstructing)return "جارٍ احتساب التقديرات من التواريخ…";
        return (
          state || (localError ? "تعذر حفظ القراءة المحلية" : sendAt ? "أرشيف مشترك" : "أرشيف هذا الجهاز")
        );
      },
      get canClear() {
        return loaded.size || attendance.size || busy;
      },
      get busy() {
        return busy||pending;
      },
    };
    return api;
  }
  global.OPMTargets = { create, getDay, serviceNames, modes, capture, updateFirst };
})(typeof window === "undefined" ? self : window);
