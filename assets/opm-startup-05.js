/* OPM startup. Components execute in their original order. */

/* opm-js-bundle-11-v71.js */
try {
  /* opm-v52-daily-workforce-link-bb5bc9111104.js */
  !(function () {
    "use strict";
    const e = (e) =>
        String(e ?? "")
          .replace(/[\u200e\u200f\uFEFF]/g, "")
          .trim(),
      t = (t) =>
        e(t)
          .replace(/[٠-٩]/g, (e) => String("٠١٢٣٤٥٦٧٨٩".indexOf(e)))
          .normalize("NFKC")
          .replace(/[أإآ]/g, "ا")
          .replace(/ى/g, "ي")
          .replace(/ة/g, "ه")
          .replace(/ـ/g, "")
          .replace(/\s+/g, " ")
          .toLowerCase(),
      n = (t) =>
        e(t)
          .replace(/[٠-٩]/g, (e) => String("٠١٢٣٤٥٦٧٨٩".indexOf(e)))
          .replace(/[۰-۹]/g, (e) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(e)))
          .replace(/\.0$/, "")
          .replace(/[\s-]/g, "");
    let a = null,
      r = null,
      o = -1,
      s = -1;
    function i(i) {
      const p = window.__dataRevision || 0;
      if (a === i && o === (i || []).length && s === p && r) return r;
      const l = new Map();
      for (const a of i || []) {
        const r = n(a.nid ?? a.nationalId);
        if (!/^\d+$/.test(r)) continue;
        let o = l.get(r);
        o || ((o = { person: a, places: new Map(), employment: new Map(), saps: new Set() }), l.set(r, o));
        const s = n(a.sap).replace(/^0+(?=\d)/, "");
        /^\d+$/.test(s) && o.saps.add(s);
        const i = e(a.workplace),
          p = e(a.empStatus);
        (i && o.places.set(t(i), i), p && o.employment.set(t(p), p));
      }
      return ((a = i), (o = (i || []).length), (s = p), (r = l), l);
    }
    (document.addEventListener("dataUpdated", () => {
      a = null;
    }),
      (window.__dailyWorkforce = {
        join: function (a, r) {
          if (!a || (Array.isArray(a) && 0 === a.length)) return [];
          const o = i(r);
          return (a || []).map((a) => {
            const r = o.get(n(a.nid)),
              s = new Set(
                ((window.__REFERENCE_BY_NID || {})[n(a.nid)] || []).map((e) => n(e.sap).replace(/^0+(?=\d)/, "")).filter(Boolean),
              ),
              i = !!(
                (r && r.saps.size > 1) ||
                s.size > 1 ||
                (r && 1 === s.size && 1 === r.saps.size && ![...s].every((e) => r.saps.has(e)))
              ),
              p = i ? null : r,
              l = p ? [...p.places.values()] : [],
              c = p ? [...p.employment.values()] : [],
              d = i
                ? "identity-conflict"
                : p
                  ? l.length > 1
                    ? "conflict"
                    : l.length
                      ? "matched"
                      : "missing-workplace"
                  : "unmatched",
              u = "matched" === d ? l[0] : "",
              g = p && p.person ? p.person : null;
            let m = null;
            try {
              !i &&
                "function" == typeof window.__referencePersonByIds &&
                (m = window.__referencePersonByIds(g ? e(g.sap) : "", n(a.nid), u));
            } catch (a) {}
            const w = {
              ...a,
              nid: n(a.nid),
              workplace: u,
              workplaceKey: u ? t(u) : "__unassigned__",
              empStatus: 1 === c.length ? c[0] : "غير محدد",
              sap: g ? e(g.sap) : "",
              job: e((m && m.job) || (g && (g.jobAr || g.job)) || ""),
              group: e((m && m.group) || (g && g.group) || ""),
              building: e((m && m.building) || (g && g.building) || ""),
              department: e((m && m.department) || (g && g.department) || ""),
              activity: e((m && m.activity) || (g && g.activity) || ""),
              org: e((m && m.org) || (g && (g.org || g.org_depth)) || ""),
              matchState: d,
            };
            return (
              m &&
                (w.sap || (w.sap = e(m.sap)),
                !w.workplace && m.workplace && ((w.workplace = e(m.workplace)), (w.workplaceKey = t(w.workplace))),
                (w.empStatus && "غير محدد" !== w.empStatus) || !m.status || (w.empStatus = e(m.status))),
              (w.search = t(
                [
                  w.name,
                  w.nid,
                  w.phone,
                  w.sap,
                  w.job,
                  w.group,
                  w.building,
                  w.department,
                  w.activity,
                  w.org,
                  w.workplace,
                  w.empStatus,
                  w.center,
                  w.governorate,
                  w.lab,
                  w.provider,
                  w.result,
                ].join(" "),
              )),
              w
            );
          });
        },
        region: function (e, t) {
          return window.__opmRegionMatches(e, t);
        },
        norm: t,
        id: n,
      }));
  })(); /* opm-lab-calendar-v606.js */
  !(function () {
    "use strict";
    const e = "1OPM27_AUTHORIZED_MOH_______________________",
      t = "129733076",
      o = {
        rows: [],
        latestFitByNid: {},
        latestPsaByNid: {},
        fitHistoryByNid: {},
        psaHistoryByNid: {},
        loaded: !1,
        cached: !1,
        loading: !1,
        error: "",
        rejected: 0,
        trace: {},
        traceRows: [],
        syncedAt: null,
        date: "",
        month: "",
        from: "",
        to: "",
        type: "",
        status: "",
        provider: "",
        search: "",
        workplace: "",
        employment: "",
        view: "month",
        page: 0,
        regPage: 0,
      },
      a = e + ":" + t + ":v4";
    let r = !1,
      n = null,
      s = null,
      i = null,
      l = 0,
      d = "",
      c = !1,
      u = 0,
      p = !0,
      m = !0,
      y = !1;
    const b = () => "dailyLab" === document.body.dataset.activeTab && "chronic" !== document.body.dataset.activeInitiative;
    function w() {
      return (
        s ||
        (s = new Promise((e, t) => {
          let o,
            a = !1;
          const r = setTimeout(() => n(new Error("storage timeout")), 6e3);
          function n(o, n) {
            a ? n?.close() : ((a = !0), clearTimeout(r), o ? t(o) : e(n));
          }
          try {
            ((o = indexedDB.open("health-moh-cache", 1)),
              (o.onupgradeneeded = () => {
                o.result.objectStoreNames.contains("snapshots") || o.result.createObjectStore("snapshots");
              }),
              (o.onsuccess = () => n(null, o.result)),
              (o.onerror = () => n(o.error || new Error("storage unavailable"))),
              (o.onblocked = () => n(new Error("storage blocked"))));
          } catch (e) {
            n(e);
          }
        }).catch((e) => {
          throw ((s = null), e);
        }))
      );
    }
    // Persist only the legacy 2026 pair in its authenticated owner's cache.
    // Annual comparison packets and unsigned keys must not cross accounts.
    async function h() {
      const owner=window.opmClinicalScope27();
      if(!owner || window.__labYearFeed?.active)return;
      try {
        const e = await w();
        if(owner!==window.opmClinicalScope27() || window.__labYearFeed?.active)return;
        const
          t = {
            schema: 4,
            hash: o.hash,
            rejected: o.rejected,
            savedAt: o.syncedAt.getTime(),
            rows: o.rows,
            latestFitByNid: o.latestFitByNid,
            latestPsaByNid: o.latestPsaByNid,
            fitHistoryByNid: o.fitHistoryByNid,
            psaHistoryByNid: o.psaHistoryByNid,
          };
        (await new Promise((o, r) => {
          const n = e.transaction("snapshots", "readwrite");
          (n.objectStore("snapshots").put(t, [a,owner]),
            (n.oncomplete = o),
            (n.onerror = () => r(n.error)),
            (n.onabort = () => r(n.error)));
        }),
          (c = !1));
      } catch (e) {
        c = !0;
      }
      G();
    }
    function f() {
      const owner=window.opmClinicalScope27();
      if(!owner || window.__labYearFeed?.active)return Promise.resolve(false);
      return (
        n ||
        (n = (async function () {
          try {
            const e = await w(),
              t = await new Promise((t, o) => {
                const r = e.transaction("snapshots").objectStore("snapshots").get([a,owner]);
                ((r.onsuccess = () => t(r.result)), (r.onerror = () => o(r.error)));
              });
            owner===window.opmClinicalScope27() && !window.__labYearFeed?.active &&
              t && 4 === t.schema &&
              Array.isArray(t.rows) &&
              Number.isFinite(t.savedAt) &&
              ((o.rows = t.rows.filter(
                (e) => e && "string" == typeof e.execDate && e.execDate >= "2026-01-01" && e.execDate <= "2026-12-31",
              )),
              (o.latestFitByNid = t.latestFitByNid && "object" == typeof t.latestFitByNid ? t.latestFitByNid : {}),
              (o.latestPsaByNid = t.latestPsaByNid && "object" == typeof t.latestPsaByNid ? t.latestPsaByNid : {}),
              (o.fitHistoryByNid = t.fitHistoryByNid && "object" == typeof t.fitHistoryByNid ? t.fitHistoryByNid : {}),
              (o.psaHistoryByNid = t.psaHistoryByNid && "object" == typeof t.psaHistoryByNid ? t.psaHistoryByNid : {}),
              (o.rejected = Number(t.rejected || 0)),
              (o.syncedAt = new Date(t.savedAt)),
              (o.hash = t.hash || ""),
              (o.loaded = !0),
              (o.cached = !0),
              l++,
              V(),
              o.rows.length !== t.rows.length && h(),
              document.dispatchEvent(new CustomEvent("mohLabUpdated", { detail: { count: o.rows.length, cached: !0 } })));
          } catch (e) {
            c = !0;
          } finally {
            ((r = !0), o.loaded && window.__labLedger?.setLab(o.rows));
          }
        })())
      );
    }
    async function g() {
      if(window.__labYearFeed?.active){if(b()&&!window.__labYearFeed.pending)Q();return;}
      (await f(), b() && (Q(), !o.loaded && U(!1)));
    }
    const v = (e) => String(e ?? "").trim(),
      _ = (e) => v(e).replace(/[&<>"']/g, (e) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[e]),
      D = (e) =>
        v(e)
          .replace(/[٠-٩]/g, (e) => String("٠١٢٣٤٥٦٧٨٩".indexOf(e)))
          .normalize("NFKC")
          .replace(/[أإآ]/g, "ا")
          .replace(/ة/g, "ه")
          .replace(/ى/g, "ي")
          .replace(/[ـ\u200e\u200f]/g, "")
          .replace(/\s+/g, " ")
          .trim()
          .toLowerCase(),
      L = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit" });
    let S = 0,
      k = "";
    function A() {
      if (Date.now() - S > 1e3 || !k) {
        const e = Object.fromEntries(L.formatToParts(new Date()).map((e) => [e.type, e.value]));
        ((k = e.year + "-" + e.month + "-" + e.day), (S = Date.now()));
      }
      return k;
    }
    function N(e) {
      return window.__opmDate.parse(e, "dmy");
    }
    function B(e) {
      return e?.v instanceof Date || /^Date\(/.test(String(e?.v || "")) ? e.v : x(e);
    }
    function x(e) {
      return e ? (null != e.f && "" !== e.f ? e.f : null == e.v ? "" : e.v) : "";
    }
    function R(e) {
      return window.__dailyWorkforce.id(e);
    }
    let E = [],
      P = null,
      F = null,
      C = -1;
    function $() {
      const e = Array.isArray(window.__ALL_DATA_MASTER) ? window.__ALL_DATA_MASTER : [],
        t = window.__dataRevision || 0;
      return (
        (P === o.rows && F === e && C === t) ||
          ((E = window.__dailyWorkforce.join(o.rows, e).map(function (e, t) {
            const a = q(e),
              r = { ...e, ...a, _mohSourceSap: R(o.rows[t]?.sap || ""), _mohSourceNid: R(o.rows[t]?.nid || "") };
            return (
              (r.search = D(
                [
                  r.name,
                  r.nid,
                  r.phone,
                  r.sap,
                  r.job,
                  r.group,
                  r.building,
                  r.department,
                  r.activity,
                  r.org,
                  r.workplace,
                  r.empStatus,
                  r.center,
                  r.governorate,
                  r.lab,
                  r.provider,
                  r.result,
                  r.labLabel,
                  r.visitMode,
                ].join(" "),
              )),
              r
            );
          })),
          (P = o.rows),
          (F = e),
          (C = t)),
        E
      );
    }
    function H(e, t) {
      return window.__opmRegionMatches(e, t);
    }
    function M() {
      return $().filter((e) => H(e, window.__dashboardRegion || "all"));
    }
    function j(e) {
      const t = v(e),
        o = D(t).replace(/[\u064b-\u065f\u0670]/g, "");
      return !o ||
        /^(?:[-–—]+|[#].*|n\/?a|none|nan|null|undefined|pending|result pending|not (?:done|needed|available|yet)|awaiting (?:result|approval)|لم يظهر.*|لم تظهر.*|بانتظار النتيجه|قيد (?:التنفيذ|المراجعه)|جاري (?:التنفيذ|الاعتماد)|غير متاح|لا يوجد|مطلوب)$/i.test(
          o,
        )
        ? ""
        : t;
    }
    function T(e) {
      const t = D(e);
      return t.includes("البرج")
        ? "معمل البرج"
        : t.includes("المختبر")
          ? "معمل المختبر"
          : t.includes("الوزاره") || t.includes("وزاره")
            ? "فرق الوزارة"
            : "جهة أخرى";
    }
    window.__opmLabResultValue = j;
    const I = {
      q_borg: { label: "معمل البرج قويسنا", region: "قويسنا" },
      q_mokhtabar: { label: "معمل المختبر قويسنا", region: "قويسنا" },
      b_borg: { label: "معمل البرج بنها", region: "بنها_قليوب" },
      b_mokhtabar: { label: "معمل المختبر بنها", region: "بنها_قليوب" },
      b_mokhtabar2: { label: "معمل المختبر بنها 2", region: "بنها_قليوب" },
    };
    function q(e) {
      const t = (function (e) {
        const t = v(e),
          o = D(t)
            .replace(/[٠-٩]/g, (e) => String("٠١٢٣٤٥٦٧٨٩".indexOf(e)))
            .replace(/[()\[\]{}،,.;:|\\/]+/g, " ")
            .replace(/[-_]+/g, " ")
            .replace(/\s+/g, " ")
            .trim(),
          a = o.includes("البرج") || /\b(el|al)?\s*borg\b/.test(o) || o.includes("elborg") || o.includes("alborg"),
          r =
            o.includes("المختبر") ||
            /\b(el|al)?\s*mokhtab(ar|er)?\b/.test(o) ||
            o.includes("almokhtabar") ||
            o.includes("elmokhtabar"),
          n = o.includes("قويسنا") || /\b(q(ue|w|wei|wei)?sna|quesna|quweisna|qweisna|qwesna)\b/.test(o),
          s = o.includes("بنها") || /\b(banha|benha)\b/.test(o),
          i = /(^|\s)2(?=$|\s)/.test(o) || o.includes("بنها2") || o.includes("banha2") || o.includes("benha2");
        let l = "";
        return (
          r && s && i
            ? (l = "b_mokhtabar2")
            : a && n
              ? (l = "q_borg")
              : r && n
                ? (l = "q_mokhtabar")
                : a && s
                  ? (l = "b_borg")
                  : r && s && (l = "b_mokhtabar"),
          l ? { key: l, ...I[l], raw: t } : { key: "", label: t || "معمل غير محدد", region: "other", raw: t }
        );
      })(e && e.lab);
      return t.key
        ? { labKey: t.key, labLabel: t.label, labOwnerRegion: t.region, visitMode: "تابع الموقع", isSelf: !1 }
        : {
            labKey: "raw:" + D(t.raw || t.label || "غير محدد"),
            labLabel: t.raw || t.label || "معمل غير محدد",
            labOwnerRegion: "other",
            visitMode: "تم التوجه بنفسه",
            isSelf: !0,
          };
    }
    const O = new WeakMap();
    function W(e, t, o, a, r, n, s, i, l, year=2026) {
      const d = D(t).replace(/[\u064b-\u065f\u0670]/g, ""),
        c =
          "FIT" === e
            ? /^(?:تم )?(?:استلام|تسليم) (?:انبوبه العينه|العينه)|^sample received$|^المريض سلم الكاب$/.test(d)
            : /^(?:جاري|جارى) التنفيذ$|^(?:تم )?سحب (?:العينه|psa)|^sample drawn$|^in progress$/.test(d),
        u = /^(?:تم (?:اعتماد|اصدار|نشر) (?:النتيجه|نتيجه التحليل)|result (?:approved|published)|approved)$/.test(d),
        p = j(r),
        m = N(a),
        y = !(!p || !(c || u || m)),
        b = N(o),
        w = b || (u || y ? m : "");
      function h(a) {
        i.trace.push({ type: e, nid: s.nid, name: s.name, status: v(t), execDate: v(o), result: y ? p : "", reason: a });
      }
      if (
        ("FIT" === e &&
          y &&
          /^\d{14}$/.test(s.nid) &&
          (!w || w <= l) &&
          i.allFit.push({
            nid: s.nid,
            name: s.name,
            result: p,
            approved: u,
            execDate: b || "",
            resultDate: m || "",
            effectiveDate: m || b || "",
            lab: v(n),
            status: v(t),
          }),
        "PSA" === e &&
          y &&
          /^\d{14}$/.test(s.nid) &&
          (!w || w <= l) &&
          i.allPsa.push({
            nid: s.nid,
            name: s.name,
            result: p,
            approved: u,
            execDate: b || "",
            resultDate: m || "",
            effectiveDate: m || b || "",
            lab: v(n),
            status: v(t),
          }),
        w && w < year+"-01-01")
      )
        return void ((c || u) && h("before_2026"));
      if (w && (w > l || w > year+"-12-31")) return void ((c || u || y) && h("future_date"));
      if (!w || (!c && !u && !y))
        return void (
          (c || u || y || w) &&
          d &&
          !/^(?:not done|not needed|لم يبدا|لم يتم|المريض استلم الكاب|تم تسليم الانبوبه)$/.test(d) &&
          (i.rejected++, h(c || u || y ? "missing_date" : "unknown_status"))
        );
      const f = {
        ...s,
        type: e,
        execDate: w,
        resultDate: m,
        result: y ? p : "",
        lab: v(n),
        provider: T(n),
        approved: u,
        status: u
          ? "تم اعتماد النتيجة"
          : y
            ? "نتيجة مسجلة بانتظار الاعتماد"
            : "FIT" === e
              ? "تم إستلام أنبوبة العينة"
              : "جاري التنفيذ",
        dateFromResult: (!b && !!m) || void 0,
      };
      ((f.search = D(
        [f.name, f.nid, f.phone, f.sap, f.workplace, f.center, f.governorate, f.lab, f.provider, f.result].join(" "),
      )),
        i.rows.push(f));
    }
    function K(o, a) {
      return window.__opmReadGviz(
        "https://docs.google.com/spreadsheets/d/" +
          e +
          "/gviz/tq?gid=" +
          t +
          "&headers=1&tq=" +
          encodeURIComponent(
            "select A,B,D,E,F,I,J,K,M,N,O,P,Q,S,T where I = 'تم إستلام أنبوبة العينة' or I = 'تم استلام أنبوبة العينة' or I = 'تم اعتماد النتيجة' or O = 'جاري التنفيذ' or O = 'تم اعتماد النتيجة'",
          ),
        { priority: 2, fresh: !!o, once: !0, timeout: 9e4, ...a },
      );
    }
    function U(e, t, a = {}) {
      const owner=window.opmClinicalScope27();
      if(!owner || window.__labYearFeed?.active)return Promise.resolve([]);
      const r = !!e && !t;
      return (
        i ||
        ((i = (async function () {
          if ((await f(), !e && (o.loaded || Date.now() - u < 6e4))) return o.rows;
          ((u = Date.now()), (o.loading = !0), (o.error = ""), o.loaded ? G() : Q());
          try {
            const e = await K(r, a);
            if(owner!==window.opmClinicalScope27() || window.__labYearFeed?.active)return [];
            ((o.changedAt = e?.gw?.changedAt || o.changedAt || ""),
              (o.gwMode = e?.gw?.mode || o.gwMode || ""),
              (o.lossless = e?.gw?.lossless || o.lossless || null));
            const t = o.hash;
            if (e?.gw?.hash && e.gw.hash === t && o.loaded)
              return (
                (o.loaded = !0),
                (o.cached = !1),
                (o.revision = Number(e.gw.verifiedSourceVersion) || 0),
                (o.syncedAt = new Date()),
                o.rows
              );
            const n = (function (e) {
                const t = e?.table;
                if (!Array.isArray(t?.cols) || t.cols.length < 15 || !Array.isArray(t.rows))
                  throw Error("استجابة MOH لا تشمل أعمدة FIT وPSA المطلوبة.");
                const o = A(),
                  a = [],
                  r = {},
                  n = [],
                  s = Object.create(null),
                  i = Object.create(null),
                  l = Object.create(null),
                  d = Object.create(null);
                let c = 0;
                const u = (e, t) =>
                  !t ||
                  (e.effectiveDate !== t.effectiveDate
                    ? e.effectiveDate > t.effectiveDate
                    : e.execDate !== t.execDate
                      ? e.execDate > t.execDate
                      : e.approved !== t.approved
                        ? e.approved
                        : e.rowIndex >= t.rowIndex);
                for (let e = 0; e < t.rows.length; e++) {
                  const p = t.rows[e];
                  let m = O.get(p);
                  if (!m || m.day !== o) {
                    const e = p.c || [],
                      t = {
                        nid: R(e[0]?.v ?? x(e[0])),
                        name: v(x(e[1])),
                        center: v(x(e[2])),
                        governorate: v(x(e[3])),
                        phone: v(x(e[4])),
                      };
                    ((m = { day: o, rows: [], allFit: [], allPsa: [], trace: [], rejected: 0 }),
                      W("FIT", x(e[5]), B(e[6]), B(e[7]), x(e[8]), x(e[9]), t, m, o),
                      W("PSA", x(e[10]), B(e[11]), B(e[12]), x(e[13]), x(e[14]), t, m, o),
                      O.set(p, m));
                  }
                  for (const e of m.rows) a.push(e);
                  for (const t of m.allFit) {
                    const o = s[t.nid],
                      a = { ...t, rowIndex: e, fitCount: (o?.fitCount || 0) + 1 };
                    (u(a, o) ? (s[t.nid] = a) : (o.fitCount = (o.fitCount || 1) + 1),
                      (l[t.nid] ||= []).push({
                        result: t.result,
                        effectiveDate: t.effectiveDate || "",
                        execDate: t.execDate || "",
                        resultDate: t.resultDate || "",
                        approved: !!t.approved,
                        lab: t.lab || "",
                        status: t.status || "",
                        rowIndex: e,
                      }));
                  }
                  for (const t of m.allPsa) {
                    const o = i[t.nid],
                      a = { ...t, rowIndex: e, psaCount: (o?.psaCount || 0) + 1 };
                    (u(a, o) ? (i[t.nid] = a) : (o.psaCount = (o.psaCount || 1) + 1),
                      (d[t.nid] ||= []).push({
                        result: t.result,
                        effectiveDate: t.effectiveDate || "",
                        execDate: t.execDate || "",
                        resultDate: t.resultDate || "",
                        approved: !!t.approved,
                        lab: t.lab || "",
                        status: t.status || "",
                        rowIndex: e,
                      }));
                  }
                  for (const e of m.trace) ((r[e.reason] = (r[e.reason] || 0) + 1), n.length < 3e3 && n.push(e));
                  c += m.rejected;
                }
                const p = (e) => {
                  for (const t of Object.keys(e)) {
                    const o = e[t];
                    o.sort((e, t) =>
                      e.effectiveDate !== t.effectiveDate
                        ? e.effectiveDate
                          ? t.effectiveDate
                            ? e.effectiveDate.localeCompare(t.effectiveDate)
                            : 1
                          : -1
                        : e.execDate !== t.execDate
                          ? (e.execDate || "").localeCompare(t.execDate || "")
                          : (e.rowIndex || 0) - (t.rowIndex || 0),
                    );
                    const a = [];
                    for (const e of o) {
                      const t = (e.effectiveDate || "") + "|" + (e.execDate || "") + "|" + String(e.result || "").trim(),
                        o = a.length ? a[a.length - 1] : null,
                        r = o ? (o.effectiveDate || "") + "|" + (o.execDate || "") + "|" + String(o.result || "").trim() : "";
                      o && t === r ? e.approved && !o.approved && (a[a.length - 1] = e) : a.push(e);
                    }
                    e[t] = a;
                  }
                };
                return (
                  p(l),
                  p(d),
                  a.sort((e, t) => t.execDate.localeCompare(e.execDate) || e.name.localeCompare(t.name, "ar")),
                  {
                    rows: a,
                    latestFitByNid: s,
                    latestPsaByNid: i,
                    fitHistoryByNid: l,
                    psaHistoryByNid: d,
                    traces: r,
                    details: n,
                    rejected: c,
                  }
                );
              })(e),
              s = n.rows;
            if (!s.length && o.rows.length && !e?.gw?.confirmedEmpty) throw Error("رد المعمل فارغ فجأة؛ آخر نسخة مكتملة معروضة.");
            const i = o.rows.length !== s.length || o.rows.some((e, t) => e !== s[t]);
            return (
              (o.rejected = n.rejected),
              (o.trace = n.traces),
              (o.traceRows = n.details),
              (o.latestFitByNid = n.latestFitByNid || {}),
              (o.latestPsaByNid = n.latestPsaByNid || {}),
              (o.fitHistoryByNid = n.fitHistoryByNid || {}),
              (o.psaHistoryByNid = n.psaHistoryByNid || {}),
              i && (o.rows = s),
              (o.loaded = !0),
              (o.cached = !1),
              (o.hash = e?.gw?.hash || ""),
              (o.revision = Number(e?.gw?.verifiedSourceVersion) || 0),
              (o.syncedAt = new Date()),
              i && l++,
              i && V(),
              (i || o.hash !== t) && h(),
              document.dispatchEvent(new CustomEvent("mohLabUpdated", { detail: { count: s.length } })),
              o.rows
            );
          } catch (e) {
            if (((o.error = e && e.message ? e.message : "تعذر تحميل بيانات MOH."), !o.loaded)) throw e;
            return o.rows;
          } finally {
            ((o.loading = !1), document.dispatchEvent(new Event("mohLabSettled")), b() && Q(), G());
          }
        })().finally(function () {
          i = null;
        })),
        i.catch(function () {}),
        i)
      );
    }
    function limitDay(){
      const feed=window.__labYearFeed;
      return feed?.active && A()>feed.stop ? feed.stop:A();
    }
    function V() {
      if(window.__labYearFeed?.active)return;
      if (!m && o.date) return;
      const e = window.__labReviewModel?.workDays?.() || [],
        t = M()
          .map((e) => N(e.execDate))
          .filter((e) => e && e <= A())
          .sort()
          .pop(),
        a = e[0]?.date || t;
      a &&
        (o.from !== a || o.to !== a || p) &&
        ((p = !1),
        (o.date = a),
        (o.month = a.slice(0, 7)),
        (o.from = o.to = a),
        (o.view = "day"),
        (o.period = "day"),
        window.__opmLabPeriod?.setDay(a, !1));
    }
    function Z() {
      const feed=window.__labYearFeed;
      if(feed?.active)return '<span class="moh-sync ok">'+_(feed.checked?"آخر قراءة: "+new Date(feed.checked).toLocaleString("ar-EG",{timeZone:"Africa/Cairo",hour:"2-digit",minute:"2-digit",day:"numeric",month:"numeric"}):"جاري التحقق…")+'</span>';
      return o.loading
        ? '<span class="moh-sync loading">' +
            (o.loaded ? "النسخة المحفوظة معروضة · تحديث في الخلفية…" : "جاري تحديث بيانات MOH…") +
            "</span>"
        : o.error
          ? '<span class="moh-sync error">تعذر التحديث' + (o.loaded ? " · آخر نسخة محفوظة معروضة" : "") + "</span>"
          : o.loaded
            ? o.syncedAt
              ? '<span class="moh-sync ok">' +
                (o.cached ? "آخر بيانات محفوظة: " : c ? "آخر اتصال مؤكد (تعذر الحفظ على الجهاز): " : "آخر اتصال مؤكد: ") +
                _(
                  o.syncedAt.toLocaleString("ar-EG", {
                    timeZone: "Africa/Cairo",
                    day: "numeric",
                    month: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  }),
                ) +
                "</span>"
              : ""
            : '<span class="moh-sync">بيانات المعمل لم تُحمّل بعد</span>';
    }
    function G() {
      const e = document.getElementById("mohSyncState");
      e && ((e.innerHTML = Z()), (e.title = e.textContent.trim()));
      const t = window.__labReviewModel?.sourceInfo?.() || {},
        a = document.querySelector("#dailyLabDashboard .lab130-source-value");
      if (a) {
        const e = t.checkedAt
            ? new Date(t.checkedAt).toLocaleString("ar-EG", {
                timeZone: "Africa/Cairo",
                hour: "2-digit",
                minute: "2-digit",
                day: "numeric",
                month: "numeric",
              })
            : "لم يصل تحديث",
          o = t.error ? "تعذر التحديث" : t.loading ? "جارٍ التحديث" : t.referenceLoaded ? "آخر قراءة: " + e : "بانتظار البيانات";
        (a.textContent !== o && (a.textContent = o), (a.title = t.error || window.__labYearFeed?.source || "حالة تسجيلاتنا"));
      }
      document.querySelectorAll("#dailyLabDashboard [data-gs39-export]").forEach((e) => (e.disabled = !t.exportReady));
      const r = document.querySelector("#dailyLabDashboard .opm47-status-note"),
        n = t.message || "المصدران متاحان للمقارنة.";
      if (r) {
        r.dataset.state = t.message ? "warning" : "clear";
        const e = r.querySelector("span");
        (e.textContent !== n && (e.textContent = n), (e.title = n));
        let o = r.querySelector("[data-opm47-retry]");
        const a = window.__mohLab?.info?.() || {};
        (!t.error && !a.error) || t.loading || a.loading
          ? o?.remove()
          : o ||
            ((o = document.createElement("button")),
            (o.type = "button"),
            (o.dataset.opm47Retry = ""),
            (o.textContent = "إعادة المحاولة"),
            r.append(o));
      }
      const s = document.getElementById("mohRefresh"),
        i = o.loading || !!window.__labReviewModel?.sourceInfo?.().loading;
      s && ((s.disabled = i), s.setAttribute("aria-busy", String(i)), (s.textContent = i ? "جارٍ التحديث…" : "تحديث المصدرين"));
    }
    let z = "";
    function Q() {
      try {
        const e = (function () {
            const e = document.getElementById("dailyLabDashboard");
            if (!e) return;
            V();
            // The scoped annual feed owns this panel while active. A skipped
            // cache restore resolves immediately and must never queue another
            // render: doing so can block all input and the incoming response.
            if (!r && !window.__labYearFeed?.active && window.opmClinicalScope27()) {
              f().then(() => {
                if (r && b() && !window.__labYearFeed?.active && window.opmClinicalScope27()) Q();
              });
            }
            const t = window.__labReviewModel,
              a = t?.sourceInfo?.() || {},
              n = JSON.stringify([
                l,
                o.loaded,
                o.from,
                o.to,
                o.type,
                o.provider,
                o.employment,
                o.workplace,
                window.__dashboardRegion,
                window.__banhaQalyoubSubFilter,
                window.__dataRevision,
                window.__LAB_HANDOVER_REVISION__,
                window.__orgFilters.revision("moh-daily"),
                t?.viewKey?.() || t?.filter?.(),
                window.__LAB_HANDOVER_REVISION__ || 0,
              ]);
            if (d === n && e.querySelector(".opm-daily-review")) return void G();
            d = n;
            const s = document.activeElement,
              i = e.contains(s) ? s.id : "",
              c = "mohSearch" === i ? [s.selectionStart, s.selectionEnd] : null,
              u = t?.workDays?.() || [],
              y = z || o.to.slice(0, 7) || e.querySelector("#opmWorkMonth")?.value || A().slice(0, 7),
              w = [...new Set([y, ...u.map((e) => e.date.slice(0, 7))])].sort().reverse(),
              h = (e) =>
                u
                  .filter((t) => t.date.startsWith(e))
                  .map(
                    (e) =>
                      `<button type="button" data-opm-workday="${e.date}" aria-pressed="${o.from === e.date && o.to === e.date}"><span>${new Date(e.date + "T12:00:00Z").toLocaleDateString("ar-EG", { weekday: "long", timeZone: "Africa/Cairo" })}</span><strong dir="ltr">${e.date.slice(8, 10)}/${e.date.slice(5, 7)}</strong><small class="opm-lab-source-counts"><span class="opm-lab-day-ours" title="عدد تسجيلاتنا المؤهلة بتاريخ تسجيلنا الفعلي">تسجيلنا <b>${a.referenceLoaded ? Number(e.oursActualCount || 0).toLocaleString("en-US") : "—"}</b></span><span class="opm-lab-day-matched" title="تحاليل تسجيلنا في هذا اليوم التي لها تسجيل مطابق في المعمل">المطابق <b>${a.coherent ? Number(e.matchedCount || 0).toLocaleString("en-US") : "—"}</b></span></small></button>`,
                  )
                  .join("") || '<p class="muted">لا توجد تسجيلات مؤكدة في هذا الشهر ضمن نطاق الموقع المختار.</p>',
              g =
                (new Map(M().map((e) => [e.labKey, e.labLabel || e.lab])).entries(),
                t?.tableBox?.(t?.page?.() ?? o.page) || { page: 0, html: "<p>جاري تجهيز المقارنة…</p>" });
            o.page = g.page;
            const v = a.checkedAt
              ? new Date(a.checkedAt).toLocaleString("ar-EG", {
                  timeZone: "Africa/Cairo",
                  hour: "2-digit",
                  minute: "2-digit",
                  day: "numeric",
                  month: "numeric",
                })
              : "لم يصل تحديث";
            (window.__opmLabView.page(
              e,
              `<div class="dl-simple moh-daily labx-page opm-daily-review">\n<section class="lab138-controls" data-opm-part="controls"><header class="opm-review-head lab130-header lab131-header"><div class="opm-review-title"><h2>متابعة تسجيل المعامل</h2></div><div class="lab131-sync"><div class="lab130-sources" aria-label="حالة بيانات التسجيل"><div class="lab130-source"><span class="lab130-source-title">تسجيلنا</span><span class="lab130-source-value" role="status" title="${_(a.error || "حالة تسجيلاتنا")}">${a.error ? "تعذر التحديث" : a.loading ? "جارٍ التحديث" : a.referenceLoaded ? "آخر قراءة: " + _(v) : "بانتظار البيانات"}${a.fromCache ? " · محفوظة" : ""}</span></div><div class="lab130-source"><span class="lab130-source-title">المعمل</span><span id="mohSyncState" role="status">${Z()}</span></div></div><button id="mohRefresh" type="button" class="dl-btn">↻ تحديث المصدرين</button></div></header>\n<section class="opm-workdays lab131-calendar" aria-label="أيام العمل وفترة المقارنة"><div class="opm-lab-toolbar-v2"><div class="opm-lab-toolbar-scope"><div class="opm-lab-family-choices" role="group" aria-label="المعمل بكل فروعه">${[
                ["all", "كل المعامل"],
                ["borg", "البرج"],
                ["mokhtabar", "المختبر"],
                ["other", "معامل أخرى"],
              ]
                .map(
                  ([e, t]) =>
                    `<button type="button" data-opm-lab-family="${e}" aria-pressed="${(window.__opmLabPeriod?.labFamily?.() || "all") === e}" title="${t} · كل الفروع">${t}</button>`,
                )
                .join(
                  "",
                )}</div><button type="button" id="opmCalendarMode" title="تبديل الأيام المعروضة دون تغيير الفترة المختارة" aria-pressed="${"ours" === window.__opmLabPeriod?.calendarMode?.()}">${"ours" === window.__opmLabPeriod?.calendarMode?.() ? "أيام تسجيلنا فقط" : "كل الأيام"}</button></div><div class="opm-lab-toolbar-period"><label for="opmWorkMonth">الشهر<select id="opmWorkMonth" aria-label="اختر شهر العمل">${w.map((e) => `<option value="${e}" ${e === y ? "selected" : ""}>${new Date(e + "-01T12:00:00Z").toLocaleDateString("ar-EG", { month: "long", year: "numeric", timeZone: "Africa/Cairo" })}</option>`).join("")}</select></label><label for="mohFrom">من<input id="mohFrom" type="date" min="${window.__labYearFeed?.start||"2026-01-01"}" max="${limitDay()}" value="${o.from}"></label><label for="mohTo">إلى<input id="mohTo" type="date" min="${window.__labYearFeed?.start||"2026-01-01"}" max="${limitDay()}" value="${o.to}"></label><div class="opm-v76-presets" role="group" aria-label="فترة سريعة"><button type="button" data-opm-lab-period="all">من يناير</button><button type="button" data-opm-lab-period="month30">30 يوم</button><button type="button" data-opm-lab-period="week">7 أيام</button><button type="button" id="opmReviewToday">اليوم</button></div></div></div><div id="opmWorkDays" class="opm-workdays-list">${h(y)}</div><div id="opmClinicOfficersHost" class="opm-co-bar"><button type="button" class="opm-co-trigger" id="opmOpenOfficersRankBtn" aria-haspopup="dialog"><span>🏆 ترتيب مسؤولي العيادات</span><span class="opm-co-tbadge" hidden></span></button></div><div id="opmLabTrendHost" class="opm-lt-inline"></div></section></section>\n<section class="opm-unified-comparison labx-compare">${g.html}</section></div>`,
            ),
              window.__opmRenderLabTrend?.());
            const D = (e) => document.getElementById(e),
              L = (event) => {
                const e = D("mohFrom"),
                  t = D("mohTo");
                e.value &&
                  t.value &&
                  e.validity.valid &&
                  t.validity.valid &&
                  (e.value > t.value && (event?.target === t ? (e.value = t.value) : (t.value = e.value)),
                  (p = !1),
                  (m = !1),
                  (o.from = e.value),
                  (o.to = t.value),
                  (o.date = o.to),
                  (o.month = o.to.slice(0, 7)),
                  (o.period = "custom"),
                  (o.view = o.from === o.to ? "day" : "month"),
                  (o.page = 0),
                  window.__opmLabPeriod?.setCustom(o.from, o.to, !1),
                  Q());
              };
            (e.querySelectorAll("[data-opm-lab-family]").forEach(
              (e) =>
                (e.onclick = () => {
                  (window.__opmLabPeriod?.setLabFamily?.(e.dataset.opmLabFamily, !1), (o.page = 0), (d = ""), Q());
                }),
            ),
              (D("opmCalendarMode").onclick = () => {
                (window.__opmLabPeriod?.setCalendarMode?.("ours" === window.__opmLabPeriod?.calendarMode?.() ? "all" : "ours"),
                  (d = ""),
                  Q());
              }),
              (D("opmWorkMonth").onchange = (e) => {
                ((z = e.target.value), (D("opmWorkDays").innerHTML = h(z)));
              }),
              (D("opmWorkDays").onclick = (e) => {
                const t = e.target.closest("[data-opm-workday]");
                t && ((D("mohFrom").value = D("mohTo").value = t.dataset.opmWorkday), L());
              }),
              (D("mohFrom").onchange = L),
              (D("mohTo").onchange = L),
              (D("opmReviewToday").onclick = () => {
                ((D("mohFrom").value = D("mohTo").value = limitDay()), L());
              }),
              e.querySelectorAll("[data-opm-lab-period]").forEach(
                (e) =>
                  (e.onclick = () => {
                    const t = window.__opmLabPeriod?.setPreset(e.dataset.opmLabPeriod, !1);
                    t &&
                      ((p = !1),
                      (m = !1),
                      (o.from = t.from),
                      (o.to = t.to),
                      (o.date = o.to),
                      (o.month = o.to.slice(0, 7)),
                      (o.period = e.dataset.opmLabPeriod),
                      (o.view = "month"),
                      (o.page = 0),
                      (d = ""),
                      Q());
                  }),
              ),
              (D("mohRefresh").onclick = async () => {
                const e = D("mohRefresh");
                e.disabled = true;
                e.textContent = "جارٍ التحديث…";
                try {
                  await window.__opmRefreshLabGroup?.();
                } catch {
                  window.uiToast?.("تعذّر تحديث بيانات المعمل. اضغط على تحديث المصدرين لإعادة المحاولة.");
                } finally {
                  d = "";
                  Q();
                }
              }));
            const S = e.querySelector(".gs45-table");
            (S &&
              window.__orgFilters?.bind &&
              window.__orgFilters.bind(
                "moh-daily",
                S,
                () => t?.optionRows?.() || [],
                () => {
                  ((o.page = 0), (d = ""), Q());
                },
              ),
              S &&
                requestAnimationFrame(() => {
                  const t = e.querySelector("#opmReviewOrg"),
                    o = e.querySelector(".gs39-main .psf-toolbar");
                  t && o && o.parentElement !== t && t.append(o);
                }),
              S && (S.__exportData = () => t.exportData()),
              i && D(i) && (D(i).focus({ preventScroll: !0 }), c && D(i).setSelectionRange(...c)),
              G());
          })(),
          t = document.querySelector("#dailyLabDashboard > .lab59-recovery");
        return (t && t.remove(), e);
      } catch (e) {
        (console.error("[OPM V59] Laboratory page render", e),
          (window.__OPM_LAB_LAST_ERROR__ = { where: "registration", message: String(e?.message || e), at: Date.now() }),
          (d = ""));
        const t = document.getElementById("dailyLabDashboard");
        if (!t) return;
        const o =
          '<section class="lab59-recovery" role="alert"><strong>تعذّر عرض جزء من تسجيل المعمل.</strong><p>يمكن إعادة المحاولة، والبيانات الأصلية محفوظة في مصادرها.</p><button type="button" data-lab-v59-retry>إعادة تحميل الصفحة</button></section>';
        t.querySelector(".labx-page")
          ? t.querySelector(":scope > .lab59-recovery") || t.insertAdjacentHTML("afterbegin", o)
          : (t.innerHTML =
              '<div class="labx-page"><div class="labx-topline"><div><strong>تسجيل المعمل</strong><span>سجلات المعمل من 01/01/2026، ومقارنتنا تبدأ 28/09/2026</span></div></div>' +
              o +
              "</div>");
      }
    }
    (document.addEventListener(
      "click",
      (e) => {
        e.target.closest?.("[data-lab-v59-retry]") && (e.preventDefault(), e.stopPropagation(), (d = ""), Q());
      },
      !0,
    ),
      (window.renderDailyLab = function () {
        g();
      }),
      (window.refreshMohDailyLab = () => U(!0)),
      (window.__mohLab = {
        parseAnnual(rows,year){
          const day=A();
          const bucket={rows:[],allFit:[],allPsa:[],trace:[],rejected:0};
          for(const v of rows){
            if(v.registered===false||!v.execDate)continue;
            W(v.type,v.status|| (v.registered ? (v.type==="FIT"?"sample received":"sample drawn"):""),v.execDate,v.resultDate,v.result,v.lab,
            {orderKey:v.key||"",orderConflict:!!v.conflict,anchored:v.registered===true,
             name:v.name,sap:v.sap,nid:v.nid,workplace:v.workplace,empStatus:v.workplace,
             center:v.center||"",governorate:v.governorate||"",phone:v.phone||""},bucket,day,year);
          }
          return bucket.rows;
        },
        yearView(day,reset){
          m=p=false;
          if(reset){
            z="";
            Object.assign(o,{from:day,to:day,date:day,month:day.slice(0,7),period:"day",view:"day",
              type:"",status:"",provider:"",search:"",workplace:"",employment:"",page:0,regPage:0});
          }
          d="";
          if(b())Q();
        },
        setUnifiedPeriod(e) {
          ((m = !1), (o.period = e), (o.view = "month"));
          const t = window.__opmLabPeriod?.setPreset(e, !1);
          (t && ((o.from = t.from), (o.to = t.to), "all" !== e && (o.month = t.to.slice(0, 7))), (d = ""), b() && Q());
        },
        setUnifiedType(e, t = !0) {
          ((o.type = "all" === e ? "" : e), (d = ""), t && b() && Q());
        },
        holdPeriod() {
          ((m = !1), (p = !1));
        },
        focusPerson() {
          ((o.search = o.type = o.status = o.provider = o.workplace = o.employment = ""),
            (o.page = 0),
            window.__orgFilters.clear("moh-daily"),
            (d = ""));
        },
        inCurrentRegion: (e) => H(e, window.__dashboardRegion || "all"),
        selectDay(e) {
          /^\d{4}-\d{2}-\d{2}$/.test(e) &&
            ((p = !1),
            (m = !1),
            (o.date = e),
            (o.month = e.slice(0, 7)),
            (o.view = "day"),
            (o.period = "day"),
            (o.from = o.to = e),
            (o.type = o.status = o.provider = o.search = o.workplace = o.employment = ""),
            (o.page = 0),
            window.__opmLabPeriod?.setDay(e, !1),
            window.__orgFilters.clear("moh-daily"),
            Q());
        },
        rows: () => $(),
        rawRows: () => o.rows,
        latestFitByNid: () => o.latestFitByNid || {},
        latestFit: (e) => {
          const t = R(e);
          return (/^\d{14}$/.test(t) && o.latestFitByNid?.[t]) || null;
        },
        fitHistoryByNid: () => o.fitHistoryByNid || {},
        fitHistory: (e) => {
          const t = R(e);
          return (/^\d{14}$/.test(t) && o.fitHistoryByNid?.[t]) || [];
        },
        latestPsaByNid: () => o.latestPsaByNid || {},
        latestPsa: (e) => {
          const t = R(e);
          return (/^\d{14}$/.test(t) && o.latestPsaByNid?.[t]) || null;
        },
        psaHistoryByNid: () => o.psaHistoryByNid || {},
        psaHistory: (e) => {
          const t = R(e);
          return (/^\d{14}$/.test(t) && o.psaHistoryByNid?.[t]) || [];
        },
        restore: f,
        refresh: (e, t) => U(!0, !1, t),
        refreshSoft: () => U(!0, !0),
        confirmUnchanged: () => {
          o.loaded && !o.loading && ((o.cached = !1), (o.error = ""), G());
        },
        info: () => ({
          loaded: o.loaded,
          loading: o.loading,
          cached: o.cached,
          syncedAt: o.syncedAt,
          error: o.error,
          rejected: o.rejected,
          hash: o.hash || "",
          revision: o.revision || 0,
          changedAt: o.changedAt || "",
          mode: o.gwMode || "",
          lossless: o.lossless || null,
        }),
        trace: () => ({ counts: { ...o.trace }, rows: o.traceRows.slice() }),
        scope: () => ({ ...o, rows: void 0, region: window.__dashboardRegion || "all" }),
        filterRows: (e, t = !1) =>
          (function (e, t, a, r, n) {
            !o.from && o.to;
            const s = D(o.search),
              i = (n || M()).filter(
                (e) =>
                  !(
                    (n && !H(e, window.__dashboardRegion || "all")) ||
                    (o.workplace && e.workplaceKey !== o.workplace) ||
                    (o.employment && e.empStatus !== o.employment) ||
                    (o.type && e.type !== o.type) ||
                    (o.status && ("approved" === o.status ? !e.approved : e.approved)) ||
                    (o.provider && e.labKey !== o.provider) ||
                    (s && !e.search.includes(s))
                  ),
              );
            return r ? i : window.__orgFilters.apply("moh-daily", i);
          })(0, 0, 0, t, e),
        prepareRows: (e) =>
          window.__dailyWorkforce.join(e, Array.isArray(window.__ALL_DATA_MASTER) ? window.__ALL_DATA_MASTER : []).map((t, o) => {
            const a = e[o],
              r = { ...t, ...q(t) };
            for (const e of ["sap", "job", "group", "building", "department", "activity", "org"]) v(r[e]) || (r[e] = a[e] || "");
            return (
              !r.workplace && a.workplace && ((r.workplace = a.workplace), (r.workplaceKey = D(r.workplace))),
              "غير محدد" === r.empStatus && a.empStatus && (r.empStatus = a.empStatus),
              (r.search = D(
                [
                  r.name,
                  r.nid,
                  r.phone,
                  r.sap,
                  r.job,
                  r.group,
                  r.building,
                  r.department,
                  r.activity,
                  r.org,
                  r.workplace,
                  r.empStatus,
                  r.lab,
                  r.result,
                  r.labLabel,
                ].join(" "),
              )),
              r
            );
          }),
        repaint: (e = !1) => {
          b() && Q();
        },
      }),
      document.addEventListener(
        "click",
        (e) => {
          e.target.closest('[data-dashboard-tab="dailyLab"]') && setTimeout(g, 0);
        },
        !0,
      ));
    let J = window.__dashboardRegion || "all",
      Y = !1;
    function X() {
      b() &&
        !Y &&
        ((Y = !0),
        requestAnimationFrame(() => {
          ((Y = !1), b() && Q());
        }));
    }
    function ee() {
      const e = document.querySelector("#dailyLabPanel > .muted");
      (e && (e.textContent = "تاريخ تسجيلنا في Excel_Sync هو مرجع المقارنة. يظهر تاريخ المعمل لكل تحليل مطابق."),
        f().then(() => {
          b() && g();
        }),
        new MutationObserver(() => {
          const e = b();
          (e && !y && ((m = !0), (p = !0), (d = "")), (y = e));
          const t = window.__dashboardRegion || "all";
          (t !== J && ((J = t), (p = !0), (m = !0), (o.workplace = ""), (o.employment = ""), (o.page = 0), (d = "")), e && g());
        }).observe(document.body, {
          attributes: !0,
          attributeFilter: ["data-active-tab", "data-active-initiative", "data-active-region", "data-checkups-open"],
        }));
    }
    (document.addEventListener("dashboardRegionChanged", () => {
      ((p = !0), (m = !0), (o.workplace = o.employment = ""), (o.page = 0), (d = ""), X());
    }),
      document.addEventListener("dataUpdated", () => {
        ((F = null), l++, (d = ""), X());
      }),
      document.addEventListener("attendanceUpdated", () => {
        ((F = null), l++, (d = ""), X());
      }),
      document.addEventListener("referenceWorkforceUpdated", () => {
        ((P = null), (F = null), (C = -1), l++, (d = ""), X());
      }),
      document.addEventListener("lookupUpdated", () => {
        window.__REFERENCE_WORKFORCE_READY__ && ((P = null), (F = null), (C = -1), l++, (d = ""), X());
      }),
      "loading" === document.readyState ? document.addEventListener("DOMContentLoaded", ee, { once: !0 }) : ee());
  })(); /* opm-health-workspace-ui-3f41cbff9d.js */
  !(function () {
    "use strict";
    const e = (t) => document.getElementById(t),
      t = {
        journey: '<path d="M4 12h4l3-6 4 12 2-6h3"/><circle cx="12" cy="12" r="9"/>',
        overview:
          '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
        survey:
          '<path d="M9 5H6a2 2 0 0 0-2 2v13h16V7a2 2 0 0 0-2-2h-3"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="m8 12 2 2 5-5M8 17h8"/>',
        tests: '<path d="M9 3h6M10 3v7L4 20q-1 1 1 1h14q2 0 1-1l-6-10V3M7 15h10"/>',
        clinical: '<path d="M6 3v6a5 5 0 0 0 10 0V3M4 3h4M14 3h4M11 14v2a5 5 0 0 0 10 0v-3"/><circle cx="21" cy="11" r="2"/>',
        medicalFiles: '<path d="M3 6h7l2 3h9v12H3zM3 9h18M12 12v6M9 15h6"/>',
        dailyLab:
          '<path d="m6 18 3-3"/><path d="M22 22H4"/><path d="M10 19a6 6 0 0 0 6-6V3"/><path d="M13.5 6.5 17 10"/><path d="m17 3 3 3"/><path d="M20 6 14 12"/>',
        regionalDaily: '<path d="M4 6.5 9 4l6 2.5L20 4v13.5L15 20l-6-2.5L4 20V6.5Z"/><path d="M9 4v13.5M15 6.5V20"/>',
        details: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
        menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
        print: '<path d="M7 8V3h10v5M7 17H3V9h18v8h-4M7 14h10v7H7z"/>',
        heart: '<path d="M20 4c-3-2-6 0-8 2-2-2-5-4-8-2-5 4 1 10 8 16C19 14 25 8 20 4Z"/><path d="M3 11h5l2-4 4 8 2-4h5"/>',
        info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v1"/>',
      },
      s = {
        brand:
          '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 3.5 6 7.2v7.3c0 6.6 4.3 11.4 10 14 5.7-2.6 10-7.4 10-14V7.2L16 3.5Z" opacity=".95"/><path class="oh-live-path" pathLength="100" d="M9.5 16.5h3.6l1.8-3.6 2.6 7.2 1.9-4.1h3.1"/></svg>',
        journey:
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path class="oh-live-path" pathLength="100" d="M4 12h4l3-6 4 12 2-6h3"/></svg>',
        overview:
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><path class="oh-live-path" pathLength="100" d="M13.5 18h2l1.2-2.5 1.8 5 1.2-2.5h1.3"/></svg>',
        survey:
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5H6.5A1.5 1.5 0 0 0 5 6.5v13A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-13A1.5 1.5 0 0 0 17.5 5H15"/><rect x="9" y="3" width="6" height="4" rx="1.2"/><path class="oh-live-path" pathLength="100" d="m8.5 13.5 2.3 2.3 4.7-4.8"/></svg>',
        tests:
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6M10 3v6.5L4.6 18.7A1.5 1.5 0 0 0 5.9 21h12.2a1.5 1.5 0 0 0 1.3-2.3L14 9.5V3"/><path d="M7 15h10"/><circle class="oh-float" cx="10.5" cy="17.6" r=".9" fill="currentColor"/><circle class="oh-float" style="animation-delay:-1.2s" cx="13.8" cy="16.6" r=".7" fill="currentColor"/></svg>',
        clinical:
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3v5.5a4.5 4.5 0 0 0 9 0V3M4.5 3H7.5M13.5 3h3M10.5 13v2.5a4.5 4.5 0 0 0 9 0V13"/><circle class="oh-beat" cx="19.5" cy="11" r="2"/></svg>',
        medicalFiles:
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 6h7l2 3h9v12H3zM3 9h18M12 12v6M9 15h6"/></svg>',
        dailyLab:
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 18 3-3"/><path d="M22 22H4"/><path d="M10 19a6 6 0 0 0 6-6V3"/><path d="M13.5 6.5 17 10"/><path d="m17 3 3 3"/><path d="M20 6 14 12"/></svg>',
        regionalDaily:
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 7 9 4.5l6 2.5 5.5-2.5v12.5L15 19.5 9 17l-5.5 2.5V7Z"/><path d="M9 4.5V17M15 7v12.5"/><g class="oh-float"><path d="M18.5 3.2a2.6 2.6 0 0 0-2.6 2.6c0 1.9 2.6 4.2 2.6 4.2s2.6-2.3 2.6-4.2a2.6 2.6 0 0 0-2.6-2.6Z" fill="var(--surface)"/><circle cx="18.5" cy="5.8" r=".8" fill="currentColor"/></g></svg>',
        chronic:
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="oh-beat" d="M19.8 5.6a5 5 0 0 0-7.1 0L12 6.3l-.7-.7a5 5 0 0 0-7.1 7.1l7.8 7.8 7.8-7.8a5 5 0 0 0 0-7.1Z"/><path class="oh-live-path" pathLength="100" d="M3.5 12.5h4l1.6-3 2.4 6 1.8-3.6h7.2"/></svg>',
        checkup:
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 17.5h16M5.5 17.5a6.5 6.5 0 0 1 13 0"/><path d="M10 11.2V8.5h4v2.7"/><path d="M3.5 20.5h17"/><path class="oh-live-path" pathLength="100" d="m9.6 14.4 1.7 1.6 3.2-3.2"/></svg>',
        hardhat:
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 17h18M4.5 17a7.5 7.5 0 0 1 15 0"/><path d="M10 9.7V6.5h4v3.2"/><path d="M3 20h18"/></svg>',
        gear: '<svg class="oh-gear" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/></svg>',
        ecgStrip:
          '<svg viewBox="0 0 400 30" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M0 17h40l4-6 4 11 6-19 6 22 4-8h26l3-4 4 8 3-4h100l4-6 4 11 6-19 6 22 4-8h26l3-4 4 8 3-4h97"/></svg>',
        liveEcg:
          '<svg viewBox="0 0 46 22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path pathLength="100" d="M1 12h10l3-6 4 11 4-14 4 15 3-6h16"/></svg>',
      };
    function o(t, s = !1) {
      if (s) {
        const s = '<path class="oh-care-trace" pathLength="100" d="M106 47h16l5-8 7 17 6-11 5 2h17"/>';
        return (
          '<svg class="oh-scene" viewBox="0 0 220 92" aria-hidden="true" focusable="false"><circle class="oh-soft" cx="116" cy="46" r="35"/>' +
          ("chronic" === t
            ? '<path class="oh-metal" d="M50 29h102a5 5 0 0 1 5 5v35H45V34a5 5 0 0 1 5-5ZM90 69v9M77 79h27"/><path class="oh-care-trace" pathLength="100" d="M52 50h19l6-12 8 24 8-19 6 7h17"/><path d="M153 17c7-11 24-3 14 9l-14 13-14-13c-10-12 7-20 14-9Z"/>'
            : "checkup" === t
              ? '<path class="oh-warm" d="M48 49h58M55 49a22 22 0 0 1 44 0M70 28V17h14v11M52 57h50"/><path d="M126 51v-7a20 20 0 0 1 40 0v7M126 47h6v21h-6q-5-11 0-21ZM166 47h-6v21h6q5-11 0-21ZM132 70q15 12 25 0"/><path class="oh-care-trace" pathLength="100" d="M142 45v14M149 41v22M156 46v11"/>'
              : "clinical" === t
                ? '<path class="oh-metal" d="M52 23v19a18 18 0 0 0 36 0V23M47 24h10M83 24h10M70 60v4a20 20 0 0 0 40 0V45"/><circle cx="110" cy="39" r="7"/><circle cx="110" cy="39" r="2"/>' +
                  s
                : "tests" === t || "dailyLab" === t
                  ? '<path class="oh-metal" d="M55 23h19M58 23v45a6.5 6.5 0 0 0 13 0V23M58 45h13M88 17h19M91 17v49a6.5 6.5 0 0 0 13 0V17M91 39h13"/><circle class="oh-factory-light" cx="65" cy="57" r="2"/><circle class="oh-factory-light" cx="98" cy="51" r="2"/><path d="M124 62h31m-22-18 11-11 9 9-11 11Z M129 55l-4 8v8h35M148 48q18 15-1 22M142 33l4-4 8 8-4 4"/>'
                  : "survey" === t
                    ? '<rect class="oh-metal" x="62" y="18" width="42" height="58" rx="5"/><rect x="72" y="13" width="22" height="10" rx="3"/><path class="oh-shield-tick" pathLength="100" d="m72 41 6 6 15-16"/><path class="oh-metal" d="M73 58h19M73 65h12"/>' +
                      s
                    : "regionalDaily" === t
                      ? '<path class="oh-metal" d="M43 72V42l24-13v13l24-13v43M49 38V17h10v16M98 72V34h40v38M109 72V58h16v14M37 74h123"/><path d="M103 44h7M119 44h7M52 54h8M72 54h8"/><path class="oh-shield-tick" pathLength="100" d="m146 26 7 7 12-13"/>'
                      : '<path d="m75 18-21 8v18c0 16 9 25 21 31 12-6 21-15 21-31V26L75 18Z"/><path class="oh-shield-tick" pathLength="100" d="m64 45 8 8 15-17"/>' +
                        s) +
          "</svg>"
        );
      }
      return (
        '<svg class="oh-scene" viewBox="0 0 220 92" aria-hidden="true" focusable="false"><path class="oh-ground" d="M5 80h207"/><circle class="oh-soft" cx="178" cy="47" r="32"/><path class="oh-metal" d="M12 75V48l17-10v10l17-10v37M16 45V25h9v17M9 75h46"/><path class="oh-metal" d="M33 75V62h9v13"/><g class="oh-factory-light"><rect class="oh-window" x="17" y="54" width="5" height="5" rx="1"/><rect class="oh-window" x="27" y="54" width="5" height="5" rx="1"/><rect class="oh-window" x="37" y="54" width="5" height="5" rx="1"/></g><path class="oh-warm" d="M77 34h32M81 34a12 12 0 0 1 24 0M90 23v-6h7v6"/><path d="M84 39v4a9 9 0 0 0 18 0v-4M84 54l9 8 9-8M77 74v-7M109 74v-7M70 75v-9c0-5 6-9 14-12M116 75v-9c0-5-6-9-14-12M86 64v11M100 64v11"/><path class="oh-ground" d="M121 48c8-6 16-6 28 0M128 44l5-7M138 44l4 9"/>' +
        ("chronic" === t
          ? '<path d="M154 42c-1-15 17-19 23-9 7-10 25-6 24 9-1 13-24 30-24 30s-22-17-23-30Z"/><path class="oh-care-trace" pathLength="100" d="M151 50h13l5-9 7 19 7-14 4 4h17"/>'
          : "checkup" === t || "survey" === t
            ? '<rect x="157" y="27" width="39" height="49" rx="5"/><path d="M169 27v-5h15v5M169 36h14M176 29v14"/><path class="oh-shield-tick" pathLength="100" d="m167 58 6 6 13-15"/>'
            : "tests" === t || "dailyLab" === t
              ? '<path d="M164 23h25M169 23v19l-13 25q-3 8 5 8h32q8 0 5-8l-14-25V23M162 59h30"/><circle class="oh-factory-light" cx="174" cy="66" r="2"/><circle cx="184" cy="54" r="2"/>'
              : '<path d="m177 25-18 7v15c0 15 8 23 18 28 10-5 18-13 18-28V32l-18-7Z"/><path class="oh-shield-tick" pathLength="100" d="m167 49 7 7 13-15"/>') +
        "</svg>"
      );
    }
    let l;
    function r(t) {
      "IntersectionObserver" in window &&
        (l ||
          (l = new IntersectionObserver((t) => t.forEach((t) => (t.target.dataset.inView = String(t.isIntersecting))), {
            threshold: 0,
          })),
        t.querySelectorAll(".oh-scene:not([data-care-observed])").forEach((t) => {
          ((t.dataset.careObserved = "1"), l.observe(t));
        }));
    }
    function i(t) {
      const s = e("ohPageArt");
      s &&
        s.dataset.mode !== t &&
        (s.querySelectorAll(".oh-scene").forEach((t) => l?.unobserve(t)), (s.dataset.mode = t), (s.innerHTML = o(t, !0)), r(s));
      const u = e("ohSidebarArt");
      u &&
        u.dataset.mode !== t &&
        (u.querySelectorAll(".oh-scene").forEach((t) => l?.unobserve(t)), (u.dataset.mode = t), (u.innerHTML = o(t)), r(u));
    }
    function c(s) {
      return (
        '<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' +
        (t[s] || t.overview) +
        "</svg>"
      );
    }
    window.__ohLiveIcons = s;
    const u = {
        journey: "الرحلة التاريخية للكشف المبكر",
        overview: "نظرة عامة",
        survey: "الاستبيانات",
        tests: "التحاليل",
        clinical: "متابعة الفحوصات",
        dailyLab: "متابعة تسجيل المعامل",
        medicalFiles: "الملفات الطبية",
        regionalDaily: "الموقف التنفيذي للمناطق",
      },
      y = {
        journey: "من الاستبيانات إلى التحاليل والنتائج والفحوصات التأكيدية عبر السنوات.",
        overview: "موقف تنفيذ الاستبيانات والتحاليل ومتابعة العاملين.",
        survey: "تابع التنفيذ حسب التاريخ والموقع وموقف التشغيل.",
        tests: "تابع التحاليل المطلوبة والنتائج المسجّلة.",
        clinical: "اختر الفحص لمراجعة مراحل المتابعة.",
        dailyLab: "قارن تسليماتنا بما سجله المعمل، واعرف فورًا ما تم وما ينتظر وما يحتاج متابعة.",
        medicalFiles: "رقم الملف والبيانات والسجلات المتاحة لكل عامل، حسب نطاق الموقع.",
        regionalDaily: "ملخص الإنجاز والأشخاص والتغطية وأولويات المتابعة حسب الفترة.",
      };
    let M,
      f = null;
    const w = {};
    function v(t) {
      (document.body.classList.toggle("ui-nav-open", t),
        e("uiMenuButton").setAttribute("aria-expanded", String(t)),
        t
          ? ((e("uiSidebar").inert = !1),
            (f = document.activeElement),
            [...e("uiSidebar").querySelectorAll("button")].find((t) => t.getClientRects().length)?.focus())
          : f && (f.focus(), (f = null)));
    }
    function p() {
      const t = "1" === document.body.getAttribute("data-checkups-open"),
        l = "chronic" === document.body.dataset.activeInitiative,
        M = document.body.dataset.activeTab || "overview",
        f = t ? "checkup" : l ? "chronic" : s[M] ? M : "overview",
        w = e("uiPageIcon"),
        k = e("auroraCheckupNav");
      (k && ((k.hidden = !t), k.setAttribute("aria-hidden", String(!t))),
        w && w.dataset.key !== f && ((w.dataset.key = f), (w.innerHTML = s[f])),
        i(f),
        (e("uiPageTitle").textContent = t ? "الدوري والمبادرة والسمعيات" : l ? "الأمراض المزمنة" : u[M] || u.overview),
        (e("uiPageHint").textContent = t
          ? "متابعة الحجوزات والتنفيذ والسجلات حسب اليوم والموقع."
          : l
            ? "موقف الكشف والمتابعة للأمراض المزمنة."
            : y[M] || ""));
      const x = window.__dashboardRegion || "all";
      e("uiScope").textContent =
        { all: "كل المواقع", قويسنا: "قويسنا", بنها_قليوب: "بنها + قليوب", باقي_المواقع: "باقي المواقع" }[x] || "كل المواقع";
      const L = document.querySelector('[data-initiative="chronic"]');
      if (L?.hidden) L.hidden=false;
      if (L?.disabled) L.disabled=false;
      if (L?.hasAttribute("aria-disabled")) L.removeAttribute("aria-disabled");
      if (L?.hasAttribute("aria-hidden")) L.removeAttribute("aria-hidden");
      (
        (e("uiNavCaption").textContent = t ? "الدوري والمبادرة والسمعيات" : l ? "مبادرة الأمراض المزمنة" : "مساحة العمل"),
        document.querySelectorAll("[data-dashboard-tab]").forEach((t) => {
          const s = !l && t.dataset.dashboardTab === M;
          if(t.classList.contains("active")!==s)t.classList.toggle("active", s);
          if (t.getAttribute("role") !== "tab") t.setAttribute("role", "tab");
          if (t.getAttribute("aria-selected") !== String(s)) t.setAttribute("aria-selected", String(s));
          if (!s) {if(t.hasAttribute("aria-current"))t.removeAttribute("aria-current");}
          else if (t.getAttribute("aria-current") !== "page") t.setAttribute("aria-current", "page");
          const index = s ? 0 : -1;
          if (t.getAttribute("tabindex") !== String(index)) t.tabIndex = index;
        }),
        m());
    }
    function m() {
      const t = e("uiDataNotice");
      if (!t) return;
      if ("dailyLab" === document.body.dataset.activeTab && "chronic" !== document.body.dataset.activeInitiative)
        return void (t.hidden = !0);
      const s =
        "chronic" === document.body.dataset.activeInitiative
          ? window.chronicHasRows && window.chronicHasRows()
          : Array.isArray(window.__ALL_DATA_MASTER) && window.__ALL_DATA_MASTER.length;
      if (((t.hidden = !!s), !s)) {
        const s = e("dualRefreshBtn")?.disabled;
        ((t.querySelector("strong").textContent = s
          ? "جاري تحميل البيانات"
          : document.documentElement.classList.contains("opm-initial-data-delayed")
            ? "تأخر تحميل البيانات"
            : "لا توجد بيانات محمّلة بعد"),
          (t.querySelector("p").textContent = s
            ? "يمكنك التنقل بين الأقسام أثناء الاتصال بمصدر البيانات."
            : document.documentElement.classList.contains("opm-initial-data-delayed")
              ? "لم تكتمل قراءة البيانات الأساسية بعد. يمكنك إعادة المحاولة من زر تحديث."
              : "اتصل بالإنترنت واضغط «تحديث». الأرقام الحالية لا تمثل نتائج فعلية قبل التحميل."));
      }
    }
    function b(t) {
      t &&
        t.querySelectorAll &&
        (window.__auroraDecorateRecords?.(t),
        (function (t) {
          const l = [
            [".moh-workspace-head h3", "labs"],
            [".ckx-service-title h3", "checkup"],
            [".ch10-box-title>b", "chronic"],
            [".drp-matrix-head h3", "labs"],
            ["#clinicalPanel>h3", "clinical"],
            [".tests-title", "clinical"],
            [".ckx-booking-head h3", "hardhat"],
          ];
          for (const [u, y] of l)
            t.querySelectorAll(u).forEach((t) => {
              if (t.querySelector(".oh-section-symbol")) return;
              const l = document.createElement("span");
              ((l.className = "oh-section-symbol"),
                l.setAttribute("aria-hidden", "true"),
                (l.innerHTML = s[y] || c(y)),
                t.prepend(l));
            });
        })(t),
        t.querySelectorAll("input:not([aria-label]),select:not([aria-label])").forEach((t) => {
          t.closest("label") ||
            t.setAttribute(
              "aria-label",
              t.getAttribute("placeholder") || t.title || ("SELECT" === t.tagName ? t.options[0]?.text : "") || "تصفية البيانات",
            );
        }),
        t
          .querySelectorAll(
            "[onclick]:not(button):not(a),[data-chronic-action],[data-chronic-month],[data-chronic-day],[data-chronic-row],[data-survey-prod-mode]",
          )
          .forEach((t) => {
            t.matches("input,select,option") ||
              (t.hasAttribute("tabindex") || (t.tabIndex = 0), t.hasAttribute("role") || t.setAttribute("role", "button"));
          }),
        t.querySelectorAll(".analysis-data").forEach((t) => {
          if (t.parentElement.matches("details")) return;
          const s = document.activeElement,
            l = t.contains(s),
            u = l ? s.selectionStart : null,
            y = l ? s.selectionEnd : null,
            M = t.closest("#fit,#psa")?.id || "analysis",
            f = document.createElement("details");
          ((f.className = "ui-data-disclosure"), (f.open = !!w[M]));
          const k = document.createElement("summary");
          ((k.textContent = "عرض الحالات والبحث والتصدير"),
            f.append(k),
            t.before(f),
            f.append(t),
            f.addEventListener("toggle", () => (w[M] = f.open)),
            l && ((f.open = !0), s.focus({ preventScroll: !0 }), null !== u && s.setSelectionRange && s.setSelectionRange(u, y)));
        }),
        wrapScrollableTables(t));
    }
    function wrapScrollableTables(root) {
      // Read overflow for the whole batch before moving any table in the DOM.
      const tables = Array.from(root.querySelectorAll("table")).filter(table => {
        const parent = table.parentElement;
        if (!parent || parent.tagName === "TABLE" || parent.classList.contains("ui-scroll-table")) return false;
        const overflow = getComputedStyle(parent).overflowX;
        return overflow !== "auto" && overflow !== "scroll";
      });
      for (const table of tables) {
        const wrapper = document.createElement("div");
        wrapper.className = "ui-scroll-table";
        wrapper.tabIndex = 0;
        wrapper.setAttribute("role", "region");
        wrapper.setAttribute("aria-label", "جدول بيانات قابل للتمرير");
        table.before(wrapper);
        wrapper.append(table);
      }
    }
    function g() {
      const t = document.createElement("aside");
      ((t.id = "uiSidebar"),
        t.setAttribute("aria-label", "التنقل الرئيسي"),
        (t.innerHTML =
          '<div class="ui-brand"><span class="ui-brand-mark">' +
          s.brand +
          '</span><div><strong dir="ltr"><span class="opm-wordmark">OPM</span><i aria-hidden="true"></i><span>ELARABY</span></strong><b class="opm-brand-ar">الطب المهني والوقائي</b><small>Occupational &amp; Preventive Medicine</small></div></div><div class="ui-nav-caption" id="uiNavCaption">مساحة العمل</div><div class="ui-sidebar-bottom"><button type="button" id="opmLabSheetsBtn" class="opm-ls-side-btn" title="شيتات المعامل (البرج والمختبر)" aria-label="فتح أداة شيتات المعامل"><span class="opm-ls-side-r"><span class="opm-ls-side-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6"/><path d="M10 3v5.2L5.3 16.5A2.5 2.5 0 0 0 7.4 20h9.2a2.5 2.5 0 0 0 2.1-3.5L14 8.2V3"/><path d="M7.2 15h9.6" stroke-opacity=".55"/><circle cx="10.2" cy="17.3" r="0.8" fill="currentColor" stroke="none"/><circle cx="13.8" cy="16.8" r="0.95" fill="currentColor" stroke="none"/><path d="M16.5 4.5h4v4h-4z" stroke-width="1.5"/></svg></span><span class="opm-ls-side-txt">شيتات المعامل</span></span><span class="opm-ls-side-badge">أداة</span></button><section class="oh-identity" aria-label="هوية الطب المهني الوقائي"><div class="oh-identity-head"><strong>صحة العاملين</strong><span>الطب الوقائي</span></div><div class="oh-side-scene" id="ohSidebarArt" aria-hidden="true"></div><div class="oh-identity-labels"><span>سلامة</span><i aria-hidden="true"></i><span>وقاية</span><i aria-hidden="true"></i><span>رعاية</span></div></section><div class="oh-cobrand"></div></div>'),
        document.body.prepend(t));
      const l = matchMedia("(max-width:1180px)");
      function n() {
        t.inert =
          (l.matches && !document.body.classList.contains("ui-nav-open")) ||
          document.documentElement.classList.contains("el-auth-locked");
      }
      (l.addEventListener("change", n),
        new MutationObserver(n).observe(document.body, { attributes: !0, attributeFilter: ["class"] }),
        new MutationObserver(n).observe(document.documentElement, { attributes: !0, attributeFilter: ["class"] }),
        n());
      const y = e("dashTabs");
      (y.setAttribute("role", "tablist"),
        y.setAttribute("aria-orientation", "vertical"),
        y.setAttribute("aria-label", "أقسام المتابعة"),
        t.querySelector(".ui-sidebar-bottom").before(y),
        document.querySelectorAll("[data-dashboard-tab]").forEach((t) => {
          let s = t.dataset.dashboardTab;
          ((t.innerHTML = c(s) + "<span>" + (u[s] || t.textContent) + "</span>"), (t.type = "button"));
        }),
        [
          ["dailyLab", "المعمل والمناطق"],
          ["performance", "التحليلات"],
        ].forEach(([t, s]) => {
          const l = y.querySelector('[data-dashboard-tab="' + t + '"]');
          if (!l) return;
          const u = document.createElement("div");
          ((u.className = "ui-nav-group"), u.setAttribute("role", "presentation"), (u.textContent = s), l.before(u));
        }));
      {
        const s = t.querySelector(".oh-cobrand"),
          l = document.querySelector(".brand-logo-elaraby"),
          u = document.querySelector(".brand-logo-moh");
        s && l && u
          ? ((s.innerHTML =
              '<img alt="' +
              l.alt +
              '" src="' +
              l.getAttribute("src") +
              '"><span>بالتعاون مع<br>وزارة الصحة والسكان</span><img alt="' +
              u.alt +
              '" src="' +
              u.getAttribute("src") +
              '">'),
            l.remove(),
            u.remove())
          : s && s.remove();
      }
      const M = document.createElement("div");
      ((M.id = "uiBackdrop"), M.addEventListener("click", () => v(!1)), document.body.append(M));
      const k = document.createElement("div");
      ((k.className = "ui-header-actions"),
        (k.innerHTML =
          '<button type="button" id="uiPrintButton" title="طباعة القسم الحالي" aria-label="طباعة القسم الحالي">' +
          c("print") +
          '</button><button type="button" id="uiMenuButton" title="القائمة" aria-label="فتح القائمة" aria-controls="uiSidebar" aria-expanded="false">' +
          c("menu") +
          "</button>"),
        document.querySelector(".brand-inner").append(k),
        document.getElementById("el-auth-userchip") && k.append(document.getElementById("el-auth-userchip")),
        e("themeToggleBtn") && k.prepend(e("themeToggleBtn")),
        (e("uiMenuButton").onclick = () => v(!document.body.classList.contains("ui-nav-open"))),
        (e("uiPrintButton").onclick = () => window.print()));
      const x = document.querySelector("main.wrap");
      ((x.id = "dashboardMain"), (x.tabIndex = -1));
      const L = document.createElement("a");
      ((L.href = "#dashboardMain"),
        (L.className = "ui-skip"),
        (L.textContent = "الانتقال إلى المحتوى"),
        document.body.prepend(L));
      const E = document.createElement("div");
      ((E.className = "ui-page-heading"),
        (E.innerHTML =
          '<div><span class="ui-page-icon" id="uiPageIcon" aria-hidden="true"></span><div class="ui-page-titles"><div class="ui-eyebrow" id="uiScope"></div><h2 id="uiPageTitle"></h2><p id="uiPageHint"></p></div></div><div class="oh-page-aside"><div class="oh-page-art" id="ohPageArt" aria-hidden="true"></div><div class="ui-date">' +
          c("dailyLab") +
          "<span>" +
          new Intl.DateTimeFormat("ar-EG", { timeZone: "Africa/Cairo", day: "numeric", month: "long", year: "numeric" }).format(
            new Date(),
          ) +
          "</span></div></div>"));
      const A = e("dualRefreshBar");
      const prayer = e("opmSalawatBanner");
      if (prayer) E.insertBefore(prayer, E.querySelector(".oh-page-aside"));
      if ((x.prepend(E), A && !A.querySelector(".oh-live-ecg"))) {
        const t = document.createElement("span");
        ((t.className = "oh-live-ecg"), t.setAttribute("aria-hidden", "true"), (t.innerHTML = s.liveEcg), A.prepend(t));
      }
      const S = document.createElement("div");
      ((S.className = "oh-care-network"),
        S.setAttribute("aria-hidden", "true"),
        (S.innerHTML =
          '<svg class="oh-scene oh-network-scene" viewBox="0 0 760 80" aria-hidden="true" focusable="false"><g class="oh-vessels"><path d="M6 41c45 0 69-13 108-6s61 10 87 6 42-5 68-1 51 8 73 3M754 41c-45 0-69-13-108-6s-61 10-87 6-42-5-68-1-51 8-73 3"/><path d="M89 35c20-3 33-15 58-18m-28 8 8-14M183 43c18 4 21 17 40 19m-24-11 1 18M258 40c19-5 27-16 50-19m-26 11 1-16M671 35c-20-3-33-15-58-18m28 8-8-14M577 43c-18 4-21 17-40 19m24-11-1 18M502 40c-19-5-27-16-50-19m26 11-1-16"/><circle cx="147" cy="17" r="2"/><circle cx="223" cy="62" r="2"/><circle cx="308" cy="21" r="2"/><circle cx="613" cy="17" r="2"/><circle cx="537" cy="62" r="2"/><circle cx="452" cy="21" r="2"/></g><path class="oh-network-flow" pathLength="100" d="M100 35c45-1 59 13 101 6s42-5 68-1 51 8 73 3M660 35c-45-1-59 13-101 6s-42-5-68-1-51 8-73 3"/><circle class="oh-soft" cx="380" cy="41" r="31"/><g transform="translate(352 18)"><path d="M4 2v11a10 10 0 0 0 20 0V2M1 3h6M21 3h6M14 23v7a10 10 0 0 0 20 0v-8"/><circle cx="34" cy="18" r="4"/><path class="oh-warm" d="M35 43h20M38 39a7 7 0 0 1 14 0M44 31v-4h3v4M36 39h18"/></g></svg>'),
        x.append(S),
        r(S));
      const C = document.createElement("div");
      ((C.id = "uiDataNotice"),
        (C.className = "ui-data-notice"),
        C.setAttribute("role", "status"),
        (C.innerHTML = c("info") + "<div><strong></strong><p></p></div>"),
        E.after(C));
      const q = e("initiativeSwitcher"),
        B = e("regionalSwitcher"),
        H = document.createElement("nav");
      ((H.className = "workspace-navigation"),
        H.setAttribute("aria-label", "المبادرات الصحية"),
        document.querySelector(".brand-header").append(H),
        H.append(q));
      const V = document.createElement("section");
      ((V.className = "nova-context"),
        V.setAttribute("aria-label", "نطاق البيانات والتحديث"),
        B && V.append(B),
        A && V.append(A),
        E.after(V));
      {
        const t = document.querySelector(".brand-inner");
        t && H.parentElement !== t && t.insertBefore(H, k);
      }
      document.querySelector(".brand-copy .nova-header-label")?.remove();
      const D = document.createElement("button");
      ((D.type = "button"),
        (D.id = "novaCloseNav"),
        D.setAttribute("aria-label", "إغلاق القائمة"),
        (D.innerHTML =
          '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="m6 6 12 12M18 6 6 18"/></svg>'),
        t.prepend(D),
        (D.onclick = () => v(!1)));
      const _ = {
        oncology:
          '<svg viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m18 4-11 4v10c0 7 5 11 11 14 6-3 11-7 11-14V8L18 4Z"/><path class="oh-tab-trace" pathLength="100" d="M14 12c0-5 8-5 8 0 0 3-8 12-8 12m8 0-8-12"/><path class="oh-tab-orbit" d="M3 15v7M33 11v7" opacity=".35"/></svg>',
        chronic:
          '<svg viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M18 29 6 17C-1 9 10 1 18 10 26 1 37 9 30 17L18 29Z"/><path class="oh-tab-trace" pathLength="100" d="M5 18h7l3-6 5 13 3-7h8"/><circle class="oh-tab-beacon" cx="29" cy="6" r="2" fill="currentColor" stroke="none"/></svg>',
        checkup:
          '<svg viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 16h28M7 16a11 11 0 0 1 22 0M15 6V3h6v3M5 20h26"/><path class="oh-tab-trace" pathLength="100" d="M11 23v3a5 5 0 0 0 10 0v-3M16 31v1q0 3 5 3h4q5 0 5-5"/><circle class="oh-tab-beacon" cx="30" cy="27" r="2.5"/></svg>',
      };
      [
        ["oncology", "الكشف المبكر عن الأورام", "الاستبيانات والتحاليل والمتابعة", "heart"],
        ["chronic", "الأمراض المزمنة", "السكر · الضغط · القلب", "chronic"],
        ["checkup", "الدوري والمبادرة والسمعيات", "الحضور والحجوزات والسمعيات", "checkup"],
      ].forEach(([t, s, l, u]) => {
        const y = "checkup" === t ? e("ckuBtn") : document.querySelector('[data-initiative="' + t + '"]');
        y &&
          (y.innerHTML =
            '<span class="oh-tab-symbol" aria-hidden="true">' +
            _[t] +
            '</span><span class="initiative-copy"><strong>' +
            s +
            "</strong><small>" +
            l +
            "</small></span>");
      });
      const R = e("overviewPanel");
      if (R) {
        const t = document.createElement("div");
        t.className = "nova-overview";
        const s = R.querySelector(".simple-main"),
          l = R.querySelector(".overview-analysis");
        s && l && (s.before(t), t.append(s, l));
      }
      const j = e("surveyProductionPanel")?.querySelector(":scope > .muted");
      j && (j.textContent = "اختر التاريخ وموقف التشغيل لعرض إجمالي التنفيذ وتفاصيل الأشخاص.");
      const P = e("banhaQalyoubSubFilterWrap");
      if (P) {
        P.className = "combined-sub-scope";
        const t = document.getElementById("regionBasis");
        t?.before(P);
      }
      const Z = document.querySelector(".combined-tests-head .muted");
      Z && (Z.textContent = "اختر أي رقم لعرض أسمائه وتصفية الجدول.");
      const F = document.querySelector(".brand-copy h1");
      F && ((F.textContent = "OPM · ELARABY"), (F.dir = "ltr"));
      const O = document.querySelector(".brand-copy .subtitle");
      O && (O.textContent = "مجموعة شركات العربي");
      const K = document.querySelector(".regional-switcher-actions");
      (K && K.setAttribute("role", "group"),
        document.addEventListener(
          "click",
          (t) => {
            const s = t.target.closest("[data-analysis-card]");
            if (s) {
              const t = s.dataset.analysisCard.toLowerCase();
              w[t] = !0;
            }
          },
          !0,
        ),
        document.querySelectorAll("img").forEach((t) => (t.decoding = "async")),
        y.addEventListener("click", (t) => {
          t.target.closest("[data-dashboard-tab]") && v(!1);
        }),
        y.addEventListener("keydown", (t) => {
          if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(t.key)) return;
          t.preventDefault();
          const s = [...y.querySelectorAll("button")].filter((t) => "none" !== getComputedStyle(t).display);
          let l = s.indexOf(document.activeElement);
          ((l =
            "Home" === t.key ? 0 : "End" === t.key ? s.length - 1 : (l + ("ArrowDown" === t.key ? 1 : -1) + s.length) % s.length),
            s[l]?.focus(),
            s[l]?.click());
        }),
        document.addEventListener("keydown", (t) => {
          if ("Tab" === t.key && document.body.classList.contains("ui-nav-open")) {
            const s = [...e("uiSidebar").querySelectorAll("button,a,input,select")].filter(
                (t) => !t.disabled && t.tabIndex >= 0 && t.getClientRects().length,
              ),
              l = s[0],
              u = s[s.length - 1];
            t.shiftKey && document.activeElement === l
              ? (t.preventDefault(), u?.focus())
              : t.shiftKey || document.activeElement !== u || (t.preventDefault(), l?.focus());
          }
          "Escape" === t.key &&
            (v(!1),
            ["chronicPersonModal", "dlModal", "v35DataModal"].forEach((t) => {
              const s = e(t);
              s?.classList.contains("open") && (s.classList.remove("open"), f?.focus());
            }));
          const s = t.target;
          ("Enter" !== t.key && " " !== t.key) ||
            !s.matches('[role="button"]:not(button):not(input):not(select)') ||
            s.onkeydown ||
            (t.preventDefault(), s.click());
        }),
        new MutationObserver(p).observe(document.body, {
          attributes: !0,
          attributeFilter: ["data-active-tab", "data-active-initiative", "data-active-region", "data-checkups-open"],
        }),
        A &&
          new MutationObserver(window.__rafCoalesce(m)).observe(A, {
            subtree: !0,
            childList: !0,
            attributes: !0,
            attributeFilter: ["disabled"],
          }),
        document.addEventListener("dataUpdated", m));
      let z = new Set(),
        Y = !1;
      (new MutationObserver((t) => {
        for (const change of t) {
          // A table render may insert hundreds of siblings into the same container.
          if (z.has(change.target)) continue;
          for (const node of change.addedNodes) {
            if (node.nodeType !== 1 || node.matches("svg,path,span,.ui-scroll-table")) continue;
            if (node.closest(".jc-report,#opmChatOverlay,#opmQuranOverlay,#opmChatToast,#opmChatPinAlert")) continue;
            const parent = node.parentElement || node;
            z.add(parent);
            if (parent === change.target) break;
          }
        }
        !Y &&
          z.size &&
          ((Y = !0),
          setTimeout(
            () =>
              requestAnimationFrame(() => {
                Y = !1;
                const roots = [...z].filter((node) => node.isConnected);
                z.clear();
                const candidates = new Set(roots);
                for (const node of roots) {
                  let parent = node.parentElement;
                  while (parent && !candidates.has(parent)) parent = parent.parentElement;
                  if (!parent) b(node);
                }
              }),
            150,
          ));
      }).observe(x, { childList: !0, subtree: !0 }),
        document.addEventListener("visibilitychange", () => document.body.classList.toggle("oh-motion-paused", document.hidden)),
        document.body.classList.toggle("oh-motion-paused", document.hidden),
        (function (t) {
          const a = (t) =>
            String(t ?? "").replace(
              /[&<>"']/g,
              (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t],
            );
          const y = document.createElement("nav");
          ((y.id = "auroraCheckupNav"),
            (y.hidden = !0),
            y.setAttribute("aria-hidden", "true"),
            y.setAttribute("aria-label", "أقسام الكشف الدوري والمبادرة"),
            (y.innerHTML = [
              [
                ".ck6-header,.ckx-service-panels,.ckx-today-layout",
                "أولوية اليوم",
                '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
              ],
              [".ck6-subbar,.ckx-bookings,.ckx-exec-grid", "الإنجاز والحجوزات", '<path d="M4 3v17h17M8 15l4-5 4 2 5-7"/>'],
              [
                "#ckxPeopleTable,.ckx-table-card",
                "قائمة العمل اليومية",
                '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
              ],
            ]
              .map(
                (t, s) =>
                  '<button type="button" data-target="' +
                  t[0] +
                  '"' +
                  (0 === s ? ' class="active"' : "") +
                  '><svg viewBox="0 0 24 24" aria-hidden="true">' +
                  t[2] +
                  "</svg><span>" +
                  t[1] +
                  "</span></button>",
              )
              .join("")),
            document.querySelector("#uiSidebar .ui-sidebar-bottom").before(y),
            y.addEventListener("click", (t) => {
              const s = t.target.closest("button");
              if (!s) return;
              y.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === s));
              document.body.classList.remove("ui-nav-open");
              const mb = document.getElementById("uiMenuButton");
              mb && mb.setAttribute("aria-expanded", "false");
              const panel = document.getElementById("checkupPanel");
              const sels = String(s.dataset.target || "").split(",");
              let l = null;
              for (const sel of sels) {
                l = panel && panel.querySelector(sel.trim());
                if (l) break;
              }
              if (l) {
                if (l.classList.contains("ck6-subbar")) {
                  const det = l.querySelector("details.ckx-bookings");
                  if (det) det.open = !0;
                } else if ("DETAILS" === l.tagName) l.open = !0;
                requestAnimationFrame(() => {
                  l.scrollIntoView({ behavior: "instant", block: "start" });
                });
              }
            }));
          const k = document.createElement("dialog");
          function v(t) {
            const s = t.closest("table"),
              l = s?.tHead?.rows[0];
            if (!l) return;
            const u = [...t.cells];
            if (u.length < 3 || t.querySelector("[colspan]")) return;
            const y = u
              .map((t, s) => ({ label: l.cells[s]?.textContent.trim(), value: t.textContent.trim() }))
              .filter((t) => t.label && "اتصال" !== t.label && t.value);
            k.querySelector("dl").innerHTML = y
              .map((t) => "<div><dt>" + a(t.label) + "</dt><dd>" + a(t.value) + "</dd></div>")
              .join("");
            const M = y.find((t) => /^(الاسم|الإسم|اسم العامل)$/.test(t.label));
            ((k.querySelector("h3").textContent = M?.value || "تفاصيل السجل"), k.open || k.showModal());
          }
          ((k.className = "aurora-dialog aurora-record"),
            k.setAttribute("aria-labelledby", "auroraRecordTitle"),
            (k.innerHTML =
              '<div class="aurora-dialog-head"><div><h3 id="auroraRecordTitle">تفاصيل السجل</h3><p>بيانات السجل المعروض في الجدول.</p></div><button type="button" class="aurora-dialog-close" aria-label="إغلاق تفاصيل السجل">×</button></div><dl></dl>'),
            document.body.append(k),
            (k.querySelector("button").onclick = () => k.close()),
            t.addEventListener("dblclick", (t) => {
              if (t.target.closest("button,a,input,select")) return;
              const s = t.target.closest("tbody tr");
              s && "1" === s.dataset.auroraRecord && v(s);
            }),
            t.addEventListener("click", (t) => {
              const s = t.target.closest(".aurora-record-name");
              s && v(s.closest("tr"));
            }),
            t.addEventListener("keydown", (t) => {
              "Enter" === t.key && t.target.matches('tr[data-aurora-record="1"]') && (t.preventDefault(), v(t.target));
            }),
            k.addEventListener("click", (event) => {
              if (event.target !== k) return;
              const bounds = k.getBoundingClientRect();
              if (event.clientX < bounds.left || event.clientX > bounds.right ||
                  event.clientY < bounds.top || event.clientY > bounds.bottom) k.close();
            }));
          const x = document.createElement("button");
          ((x.id = "auroraTop"),
            (x.type = "button"),
            (x.hidden = !0),
            (x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 14 6-6 6 6"/></svg>أعلى الصفحة'),
            (x.onclick = () =>
              window.scrollTo({
                top: 0,
                behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "instant" : "smooth",
              })),
            document.body.append(x));
          let L = !1;
          (window.addEventListener(
            "scroll",
            () => {
              L ||
                ((L = !0),
                requestAnimationFrame(() => {
                  ((L = !1), (x.hidden = scrollY < 700));
                }));
            },
            { passive: !0 },
          ),
            (window.__auroraDecorateRecords = (t) => {
              t.querySelectorAll("table").forEach((t) => {
                if ("chronicDataTable" === t.id) return;
                const s = t.tHead?.rows[0];
                if (!s) return;
                const l = [...s.cells].findIndex((t) => /^(الاسم|الإسم|اسم العامل)$/.test(t.textContent.trim()));
                l < 0 ||
                  t.querySelectorAll("tbody tr").forEach((t) => {
                    if (t.cells.length < 3 || t.querySelector("[colspan]")) return;
                    ((t.dataset.auroraRecord = "1"),
                      (t.tabIndex = 0),
                      t.setAttribute("aria-label", "اضغط Enter لعرض تفاصيل السجل"));
                    const s = t.cells[l];
                    if (s && !s.querySelector("button,a,input") && s.textContent.trim()) {
                      const t = document.createElement("button");
                      for (
                        t.type = "button",
                          t.className = "aurora-record-name",
                          t.setAttribute("aria-label", "عرض بطاقة " + s.textContent.trim());
                        s.firstChild;

                      )
                        t.append(s.firstChild);
                      s.append(t);
                    }
                  });
              });
            }));
        })(x),
        b(x),
        p());
    }
    ((window.__openAnalysisTable = (t) => {
      const s = String(t).toLowerCase();
      if (!["fit", "psa"].includes(s)) return;
      w[s] = !0;
      const l = document.querySelector("#" + s + " .ui-data-disclosure");
      l && (l.open = !0);
    }),
      (window.uiToast = function (t) {
        let s = e("uiToast");
        (s ||
          ((s = document.createElement("div")), (s.id = "uiToast"), s.setAttribute("role", "status"), document.body.append(s)),
          (s.textContent = t),
          (s.hidden = !1),
          clearTimeout(M),
          (M = setTimeout(() => (s.hidden = !0), 6e3)));
      }),
      "loading" === document.readyState ? document.addEventListener("DOMContentLoaded", g, { once: !0 }) : g());
  })();
  !(function () {
    "use strict";
    function t() {
      const t = document.getElementById("uiSidebar");
      if (!t) return;
      const e = document.getElementById("chronicPersonModal");
      let n = null;
      e &&
        (new MutationObserver(() => {
          e.classList.contains("open")
            ? ((n = document.activeElement), document.getElementById("chronicModalClose")?.focus())
            : (n?.focus(), (n = null));
        }).observe(e, { attributes: !0, attributeFilter: ["class"] }),
        e.addEventListener("keydown", (t) => {
          if ("Tab" === t.key) {
            const n = [...e.querySelectorAll('button,a,input,select,[tabindex="0"]')].filter(
              (t) => !t.disabled && t.getClientRects().length,
            );
            if (!n.length) return;
            const o = n[0],
              r = n[n.length - 1];
            t.shiftKey && document.activeElement === o
              ? (t.preventDefault(), r.focus())
              : t.shiftKey || document.activeElement !== r || (t.preventDefault(), o.focus());
          }
        }));
      const o = document.createElement("nav");
      ((o.id = "chronicSidebarNav"), o.setAttribute("aria-label", "أقسام مبادرة الأمراض المزمنة"));
      const r = [
        [
          "chronicKpiGrid",
          "نظرة على الحالات",
          '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
        ],
        ["chronicInsights", "التنفيذ وتوزيع الحالات", '<path d="M4 3v17h17M8 15l4-5 4 2 5-7"/>'],
        [
          "chronicDailySection",
          "أيام العمل",
          '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 11h18"/>',
        ],
        ["chronicRecords", "سجلات الأشخاص", '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'],
      ];
      if (
        ((o.innerHTML = r
          .map(
            (t, e) =>
              '<button type="button" data-scroll-section="' +
              t[0] +
              '"' +
              (0 === e ? ' class="active" aria-current="location"' : "") +
              '><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
              t[2] +
              "</svg><span>" +
              t[1] +
              "</span></button>",
          )
          .join("")),
        t.querySelector(".ui-sidebar-bottom").before(o),
        o.addEventListener("click", (t) => {
          const e = t.target.closest("button");
          if (!e) return;
          const n = document.getElementById(e.dataset.scrollSection);
          n &&
            ((n.tabIndex = -1),
            n.focus({ preventScroll: !0 }),
            n.scrollIntoView({
              behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
              block: "start",
            }),
            document.body.classList.remove("ui-nav-open"),
            document.getElementById("uiMenuButton")?.setAttribute("aria-expanded", "false"));
        }),
        "IntersectionObserver" in window)
      ) {
        const t = new IntersectionObserver(
          (t) => {
            if ("chronic" !== document.body.dataset.activeInitiative) return;
            const e = t.filter((t) => t.isIntersecting).sort((t, e) => t.boundingClientRect.top - e.boundingClientRect.top)[0];
            e &&
              o.querySelectorAll("button").forEach((t) => {
                const n = t.dataset.scrollSection === e.target.id;
                (t.classList.toggle("active", n),
                  n ? t.setAttribute("aria-current", "location") : t.removeAttribute("aria-current"));
              });
          },
          { rootMargin: "-5% 0px -50% 0px", threshold: 0 },
        );
        r.forEach((e) => {
          const n = document.getElementById(e[0]);
          n && t.observe(n);
        });
      }
      document
        .querySelectorAll(
          "#chronicPanel [data-chronic-action],#chronicPanel [data-chronic-month],#chronicPanel [data-chronic-day]",
        )
        .forEach((t) => {
          (t.hasAttribute("role") || t.setAttribute("role", "button"), (t.tabIndex = 0));
        });
    }
    "loading" === document.readyState ? document.addEventListener("DOMContentLoaded", t, { once: !0 }) : t();
  })();
  !(function () {
    "use strict";
    function e(e, t, o, n, r) {
      const i = XLSX.utils.aoa_to_sheet(o),
        c = {
          font: { name: "Arial", sz: 12, bold: !0, color: { rgb: "FFFFFF" } },
          fill: { fgColor: { rgb: "234D68" } },
          alignment: { horizontal: "center", vertical: "center", wrapText: !0 },
        },
        l = {
          font: { name: "Arial", sz: 11, color: { rgb: "17324C" } },
          alignment: { horizontal: "right", vertical: "center", wrapText: !0 },
        };
      return (
        o.forEach((e, t) =>
          e.forEach((e, o) => {
            const r = XLSX.utils.encode_cell({ r: t, c: o });
            i[r] && (i[r].s = t === n ? c : l);
          }),
        ),
        (i["!cols"] = r.map((e) => ({ wch: e }))),
        (i["!rows"] = o.map((e, t) => ({ hpt: t === n ? 30 : 25 }))),
        o.length > n + 1 &&
          (i["!autofilter"] = { ref: XLSX.utils.encode_range({ s: { r: n, c: 0 }, e: { r: o.length - 1, c: r.length - 1 } }) }),
        (i["!views"] = [{ RTL: !0 }]),
        XLSX.utils.book_append_sheet(e, i, t),
        i
      );
    }
    function t(e, t, o, n) {
      const r = t.reduce((e, t) => e + t.total, 0),
        i = [[o], [n], ["عدد الحالات", r], [], ["الموقع", "مكان السكن", "عدد الحالات", "النسبة من الإجمالي"]];
      return (t.forEach((e) => e.resList.forEach((t) => i.push([e.site, t.name, t.count, r ? t.count / r : 0]))), i);
    }
    function o(o) {
      const n = XLSX.utils.book_new();
      ((n.Workbook = { Views: [{ RTL: !0 }] }),
        (n.Props = {
          Title: "متابعة الفحوصات — " + o.title,
          Subject: "الحالات وبيان المواقع ومراكز السكن",
          CreatedDate: new Date(),
        }),
        (e(n, "الحالات", o.people, 0, [14, 30, 20, 10, 30, 22, 24, 24, 24, 18, 20, 18, 18, 22, 18, 18, 38, 23, 15, 15, 38, 34])[
          "!views"
        ] = [{ RTL: !0 }]));
      const r = t(0, o.selectedStats, "إحصائية الحالات المصدرة", o.title + (o.search ? " · البحث: " + o.search : "")),
        i = t(
          0,
          o.chartStats,
          "بيان المواقع وأماكن السكن",
          o.chartTitle + " · كامل بيانات البيان، قبل تصفية الموقع والسكن والبحث",
        );
      return (
        [
          [e(n, "إحصائية الحالات المصدرة", r, 4, [30, 30, 18, 23]), r],
          [e(n, "بيان المواقع وأماكن السكن", i, 4, [30, 30, 18, 23]), i],
        ].forEach(([e, t]) => {
          ((e["!merges"] = [
            { s: { r: 0, c: 0 }, e: { r: 0, c: 3 } },
            { s: { r: 1, c: 0 }, e: { r: 1, c: 3 } },
          ]),
            (e["!rows"][1] = { hpt: 44 }));
          for (let o = 5; o < t.length; o++) {
            const t = e[XLSX.utils.encode_cell({ r: o, c: 3 })];
            t && (t.z = "0.0%");
          }
        }),
        n
      );
    }
    window.__buildClinicalReportWorkbook = o;
    let n = !1;
    window.exportClinicalReport = async function (e) {
      if (n) return;
      const t = document.getElementById("clinicalReportExport");
      ((n = !0), t && ((t.disabled = !0), t.setAttribute("aria-busy", "true")));
      try {
        if ((await window.__clinicalMOH.ensure(), !window.__clinicalMOH.info().loaded))
          throw Error("لم تُحمّل تواريخ MOH بعد؛ حدّث التواريخ وأعد التصدير.");
        if (!window.__REFERENCE_WORKFORCE_READY__ && "function" == typeof window.loadLookupSheet) {
          await window.loadLookupSheet();
          try {
            var r = window.__renderClinicalLocked || window.renderClinical;
            "function" == typeof r && r();
          } catch (e) {}
        }
        if (!(e = document.querySelector("#clinicalFollowup .cl44-scroll table") || e) || "function" != typeof e.__clinicalReport)
          throw Error("افتح جدول متابعة الفحوصات أولًا.");
        const t = e.__clinicalReport();
        if (t.people.length < 2) return void window.uiToast?.("لا توجد حالات مطابقة للتصدير.");
        if ("undefined" == typeof XLSX) {
          if (!window.__ensureExportLibraries) throw Error("أداة التصدير غير متاحة.");
          await window.__ensureExportLibraries();
        }
        const n = o(t);
        window.__opmExcelDatesV72?.normalizeBook(n);
        const i = new Date().toISOString().slice(0, 10);
        await window.__downloadReadyExcel(n, "متابعة_الفحوصات_والإحصائية_" + i + ".xlsx");
      } catch (e) {
        window.uiToast?.("تعذر تصدير التقرير: " + (e.message || "حاول مرة أخرى."));
      } finally {
        ((n = !1), t && ((t.disabled = !1), t.removeAttribute("aria-busy")));
      }
    };
    const r = window.exportAnyTableToExcel;
    ((window.exportAnyTableToExcel = function (e, t) {
      return "function" == typeof e?.__clinicalReport ? window.exportClinicalReport(e) : r?.apply(this, arguments);
    }),
      document.addEventListener("click", (e) => {
        e.target.closest("#clinicalReportExport") && (e.preventDefault(), window.exportClinicalReport());
      }));
  })();
  !(function () {
    "use strict";
    document.addEventListener("click", function (t) {
      const e = t.target.closest("[data-source-url]");
      if (!e) return;
      const r = e.getAttribute("data-source-url");
      if (r) {
        t.preventDefault();
        try {
          const t = new URL(r);
          if ("https:" !== t.protocol) throw Error("عنوان المصدر غير صالح.");
          window.open(t.href, "_blank", "noopener,noreferrer");
        } catch (t) {
          window.uiToast?.(t.message || "تعذر فتح المصدر.");
        }
      }
    });
  })();
} catch (error) {
  console.error("OPM startup: opm-js-bundle-11-v71.js", error);
}

/* opm-checkup-v53-c77968f50884.js */
try {
  !(function () {
    "use strict";
    const e = document.getElementById("checkupPanel");
    if (!e) return;
    window.__CHECKUP_WORKFORCE_SOURCE__ = {
      workbook: "MOH",
      sheet: "البيانات المرجعية",
      gid: "1641178878",
      columns: "all; final two columns = residence",
      role: "MASTER_WORKFORCE",
    };
    const t = {
        gid: "502748916",
        label: "حالة تحديث SAP",
        query: "select A,B,C,D,E,F,G",
        range: "A1:G3",
        minCols: 7,
        headers: [
          ["التقرير"],
          ["آخر تحديث مؤكد (القاهرة)"],
          ["السجلات المؤكدة"],
          ["الجديدة في آخر تشغيل"],
          ["ملف المصدر"],
          ["الحالة"],
          ["السنة"],
        ],
        positional: !0,
      },
      n = {
        gid: "1431183742",
        label: "SAP المبادرة",
        query: "select A,B where A is not null",
        minCols: 2,
        dateCols: [1],
        headers: [["Personnel Number"], ["Created On"]],
        positional: !0,
      },
      i = {
        gid: "656628087",
        label: "كشف السمعيات",
        query: "select A,B where A is not null",
        minCols: 2,
        headers: [
          ["الساب", "sap"],
          ["موقف السمعيات", "الحالة", "status"],
        ],
      },
      o = (e) =>
        String(e ?? "")
          .replace(/[\u200e\u200f\uFEFF]/g, "")
          .replace(/\s+/g, " ")
          .trim(),
      a = (e) => typeof e==="string" && /^(?:0|[1-9]\d*)$/.test(e) ? e :
        ((e) => {
          let t = o(e).replace(/[٠-٩]/g, (e) => String("٠١٢٣٤٥٦٧٨٩".indexOf(e)));
          if (/[eE][+-]?\d+$/.test(t)) {
            const e = Number(t);
            Number.isFinite(e) && (t = e.toFixed(0));
          }
          return t.replace(/\.0+$/, "").replace(/\D/g, "");
        })(e).replace(/^0+(?=\d)/, ""),
      r = (e) => o(e).replace(/[&<>"']/g, (e) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[e]),
      s = (e) =>
        o(e).normalize("NFKC").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/ـ/g, "").toLowerCase(),
      c = (e) => String(e).padStart(2, "0");
    function d() {
      return OPM27Rules.cairo();
    }
    function l(e, t) {
      return window.__opmDate.parse(e, t || "dmy");
    }
    const u = (e) => {
        const t = l(e);
        return t ? t.slice(8, 10) + "/" + t.slice(5, 7) + "/" + t.slice(0, 4) : o(e) || "—";
      },
      p = (e) => Number(e || 0).toLocaleString("en-US"),
      g = [
        { key: "group", label: "المجموعة", all: "كل المجموعات" },
        { key: "building", label: "المبنى", all: "كل المباني" },
        { key: "department", label: "الإدارة", all: "كل الإدارات" },
        { key: "activity", label: "النشاط", all: "كل الأنشطة" },
        { key: "section", label: "القسم", all: "كل الأقسام" },
        { key: "manager", label: "المدير", all: "كل المديرين" },
      ],
      h = {
        deferred: "مؤجل · الكشف الدوري",
        initiativeDeferred:"مؤجل · المبادرة", hearingDeferred:"مؤجل · السمعيات",
        periodicTarget:"مستهدف · الدوري", initiativeTarget:"مستهدف · المبادرة", hearingTarget:"مستهدف · السمعيات",
        pendingInitiative: "إجمالي المتبقي للمبادرة",
        pendingPeriodic: "إجمالي المتبقي للكشف الدوري",
        pendingHearing: "إجمالي المتبقي للسمعيات",
        target: "المستهدفون اليوم",
        multi: "أولوية متعددة",
        initiative: "محتاج مبادرة",
        periodic: "محتاج كشف دوري",
        hearing: "محتاج سمعيات",
        present: "كل الحاضرين",
        doneInitiative: "تمت المبادرة اليوم",
        donePeriodic: "تم الدوري اليوم",
        doneHearing: "منفذ السمعيات",
        completedInitiative: "منفذ المبادرة · جميع التواريخ",
        completedPeriodic: "منفذ الكشف الدوري · جميع التواريخ",
        issues: "مراجعة البيانات",
        dateIssues: "مراجعة التواريخ الفعلية",
        evidenceIssues: "توثيق تنفيذ غير مكتمل",
        statusIssues: "مراجعة موقف التنفيذ",
        all: "كل العمالة",
      },
      k = {
        model: [],
        mode: "target",
        userMode: !1,
        search: "",
        page: 1,
        pageSize: window.innerWidth<=680 ? 22 : 40,
        org: {
          workplace: new Set(),
          building: new Set(),
          department: new Set(),
          group: new Set(),
          activity: new Set(),
          section: new Set(),
          manager: new Set(),
        },
        menu: null,
        loading: !1,
        lastBuild: 0,
        metricsCache: null,
        dateCounts: { initiative: new Map(), periodic: new Map() },
        bookingDate: d(),
        bookingType: "",
        sources: null,
        sourcePromise: null,
        sourceRetryAfter: 0,
        opened: !1,
      };
    let m = 0,
      b = 0,
      y = 0;
    function S() {
      return {
        loaded: !1,
        loading: !1,
        error: "",
        updatedAt: "",
        checkedAt: "",
        cacheSavedAt: "",
        periodic: {
          ready: !1,
          bySap: new Map(),
          dateCounts: new Map(),
          bookingDateCounts: new Map(),
          bookingProtocolDates: new Map(),
          rows: 0,
          doneUnique: 0,
        },
        initiative: {
          ready: !1,
          bySap: new Map(),
          byNid: new Map(),
          dateCounts: new Map(),
          bookingDateCounts: new Map(),
          rows: 0,
          doneUnique: 0,
        },
        hearing: { ready: !1, bySap: new Map(), rows: 0, targetUnique: 0, doneUnique: 0 },
      };
    }
    function _() {
      return window.__REFERENCE_WORKFORCE_READY__ && Array.isArray(window.__REFERENCE_WORKFORCE__)
        ? window.__REFERENCE_WORKFORCE__
        : [];
    }
    function E() {
      return !!window.__REFERENCE_WORKFORCE_READY__;
    }
    function T(e) {
      const t = s(e && e.workplace);
      return t
        ? "قويسنا" === t || t.includes("araby menofya") || t.includes("menofya")
          ? "قويسنا"
          : "بنها" === t || "قليوب" === t || t.includes("araby qalyoubia") || t.includes("qalyoubia") || t.includes("qalyub")
            ? "بنها_قليوب"
            : "other"
        : "other";
    }
    function A(e, t, n) {
      if (!t || !n) return;
      let i = e.get(t);
      (i || e.set(t, (i = new Set())), i.add(n));
    }
    function C() {
      const e = k.sources || S();
      return !!(e.periodic.ready && e.initiative.ready && e.hearing.ready);
    }
    ((k.sources = S()), (window.__CHECKUP_EXECUTION_STATE__ = k.sources), (window.__checkupRegionByWorkplace = T));
    const P = {
      gid: "1247029273",
      label: "SAP الدوري",
      query: "select A,B,C where A is not null",
      minCols: 3,
      dateCols: [1],
      headers: [["Person ID"], ["Date Perf."], ["Health S. protocol"]],
      positional: !0,
    };
    function M(e, t) {
      const n = new Map(),
        i = new Map(),
        o = new Map(),
        r = new Map();
      let c = 0;
      e.forEach((e) => {
        const t = a(e[0]);
        if (!t) return;
        c++;
        const d = l(e[1], "dmy"),
          u = (function (e) {
            const t = s(e)
              .replace(/[\u2010-\u2015\u2212]/g, "-")
              .replace(/\s*-\s*/g, "-");
            return "general-per" === t ? "periodic" : "consul-gen" === t ? "repeat" : "other";
          })(e[2]);
        if (d) {
          A(o, d, "s:" + t);
          let e = r.get(d);
          e || ((e = new Map()), r.set(d, e));
          let n = e.get(t);
          (n || e.set(t, (n = new Set())), n.add(u));
        }
        if ("periodic" !== u) return;
        let p = n.get(t);
        (p || n.set(t, (p = { done: !0, date: "", raw: "General-Per", dates: new Set() })),
          d &&
            (p.dates.add(d),
            (p.date = (function (e, t) {
              return e ? (t && t > e ? t : e) : t || "";
            })(p.date, d)),
            A(i, d, t)));
      });
      const d = new Map();
      (r.forEach((e, t) => {
        const n = { periodic: new Set(), repeat: new Set(), other: new Set() };
        (e.forEach((e, t) => e.forEach((e) => n[e].add("s:" + t))), d.set(t, n));
      }),
        (t.periodic = {
          ready: !0,
          bySap: n,
          dateCounts: i,
          bookingDateCounts: o,
          bookingProtocolDates: d,
          rows: c,
          doneUnique: n.size,
          dateOrder: "dmy",
        }));
    }
    function I(e, t) {
      const n = new Map(),
        i = new Map(),
        o = new Map();
      let r = 0;
      for (const t of e) {
        const e = a(t[0]);
        if (!e) continue;
        r++;
        const s = l(t[1], "mdy"),
          c = n.get(e);
        ((!c || s > c.date) && n.set(e, { done: !0, date: s, raw: "مسجل في SAP" }), A(i, s, e), A(o, s, "s:" + e));
      }
      t.initiative = { ready: !0, bySap: n, byNid: new Map(), dateCounts: i, bookingDateCounts: o, rows: r, doneUnique: n.size };
    }
    function R(e, t) {
      const n = new Map();
      let i = 0;
      e.forEach((e) => {
        const t = a(e[0]);
        if (!t) return;
        i++;
        const r = o(e[1]),
          c = s(r);
        let d = n.get(t);
        (d || n.set(t, (d = { target: !0, done: !1, raw: "", statuses: new Set() })),
          r && d.statuses.add(r),
          "done" === c && (d.done = !0),
          (d.raw && "done" !== c) || (d.raw = r));
      });
      let r = 0;
      (n.forEach((e) => {
        e.done && r++;
      }),
        (t.hearing = { ready: !0, bySap: n, rows: i, targetUnique: n.size, doneUnique: r }));
    }
    let H = 0,
      L = 0,
      B = null;
    const q = ["periodic", "initiative", "hearing"],
      O = "1OPM27_AUTHORIZED_MOH_______________________",
      F = new Map();
    function $() {
      const e = document.documentElement;
      return !e.classList.contains("el-auth-locked") && "qc" !== e.dataset.elAuthRole;
    }
    function U(e, t) {
      ((k.sources = window.__CHECKUP_EXECUTION_STATE__ = e), document.dispatchEvent(new CustomEvent(t, { detail: e })));
    }
    let annualEpoch = 0, annualController;
    function stopAnnualRead(){
      ++annualEpoch;
      annualController?.abort();
      annualController = null;
      k.sourcePromise = null;
      k.sources.loading = false;
    }
    function clearYear() {
      stopAnnualRead();
      k.sourceRetryAfter = 0;
      k.model = [];
      k.metricsCache = null;
      k.search = "";
      k.page = 1;
      k.mode = "all";
      k.userMode = false;
      k.bookingType = "";
      k.bookingDate = "";
      k.bookingDateTo = "";
      k.issueFilter = "";
      W = null;
      X = "";
      facetCache = null;
      for (const set of Object.values(k.org)) set.clear();
      U(S(), "checkupSourcesStatus");
      e.replaceChildren();
    }
    window.resetAnnual27 = clearYear;
    function N() {
      return j(true);
    }
    async function j(force = false) {
      if (!$() || !window.__opmAuthToken?.()) return k.sources;
      const year = OPM27.year("annual");
      if (k.sourcePromise) return k.sourcePromise;
      if (!force && k.sources.loaded && k.sources.year === year && k.sources.today === d() && !k.sources.error) return k.sources;
      const run = ++annualEpoch, controller=annualController=new AbortController();
      k.sources.loading = true;
      _e(0);
      const work = async () => {
        const result = S();
        try {
          const data = await OPM27.call("annual", { year }, controller.signal);
          if (run !== annualEpoch || year !== OPM27.year("annual")) return k.sources;
          result.year = year;
          result.bookings=data.bookings;result.bookingYears=data.bookingYears;
          result.today = data.today;
          result.blank = data.blank;
          const labels = { initiative: "المبادرة", periodic: "الدوري", hearing: "السمعيات" };
          result.error = (data.issues || []).map((x) => labels[x.type] + " · " + x.reason).join(" | ");
          result.loaded = true;
          for (const type of q) {
            const items = data.services?.[type];
            if (!Array.isArray(items)) continue;
            const map = new Map(items),
              done = items.filter(([, r]) => r.done);
            if (type === "periodic")
              M(
                items.flatMap(([sap, row]) => (row.visits || []).map(([date, kind]) => [sap, date, kind])),
                result,
              );
            if (type === "initiative")
              I(
                done.map(([sap, row]) => [sap, row.date]),
                result,
              );
            Object.assign(result[type], {
              bySap: map,
              ready: true,
              doneUnique: done.length,
              rows: items.length,
              targetUnique: items.length,
              changedAt: "قراءة " + data.today,
            });
          }
        } catch (err) {
          if(run!==annualEpoch || controller.signal.aborted)return k.sources;
          result.error = err.message;
          result.year = year;
          k.sourceRetryAfter = Date.now() + 30000;
        }
        if (run === annualEpoch) {
          result.loading = false;
          U(result, "checkupSourcesUpdated");
          _e(0);
        }
        return k.sources;
      };
      k.sourcePromise = work().finally(() => {
        if (run === annualEpoch) {k.sourcePromise = null;annualController=null;}
      });
      return k.sourcePromise;
    }
    const statusLabels = {
      done: "تم",
      undated: "تم دون تاريخ مؤكد",
      pending: "مطلوب",
      carry: "متبقي",
      due: "متبقي",
      deferred: "مؤجل",
      review: "يحتاج مراجعة التاريخ",
      outside: "غير مستهدف",
      unknown: "غير متاح",
    };
    // A missing execution field is a source/evidence gap, not a malformed
    // date. Keep all review records out of confirmed execution and distinguish
    // the actionable date, status and evidence categories in the UI.
    function reviewKind27(data) {
      if (["date","evidence","status"].includes(data.reviewKind)) return data.reviewKind;
      const reason=String(data.reason || "");
      if (/تاريخ الإنشاء لا يثبت التنفيذ|لا يوجد دليل كاف|لا يوجد تاريخ قياس صالح أو تأكيد بعدم التنفيذ|تم بلا تاريخ تنفيذ موثق|تاريخ التنفيذ غير متاح|تاريخ التنفيذ غير مؤكد/.test(reason))return "evidence";
      if (/حالة|موقف/.test(reason))return "status";
      if (/تاريخ|اليوم والشهر|السنة تخالف|تعارض أعمدة التنفيذ|التنفيذ مؤرخ/.test(reason))return "date";
      return "evidence";
    }
    function z(row, today) {
      const sap = a(row.sap),
        issues = [], issueKinds=new Set();
      function service(key, label) {
        const src = k.sources[key],
          item = src.bySap.get(sap);
        const data = item
          ? { ...item }
          : { state: key === "hearing" && src.ready ? "outside" : "unknown", done: false, target: false, date: "", due: "" };
        data.known = src.ready && data.state !== "unknown";
        data.raw = statusLabels[data.state];
        data.issues = [];
        data.needed = ["carry", "pending", "due"].includes(data.state);
        if (data.state === "review") {
          const kind=reviewKind27(data);
          data.reviewKind=kind;issueKinds.add(kind);
          data.raw=kind==="evidence"?"توثيق غير مكتمل":kind==="status"?"موقف يحتاج مراجعة":statusLabels.review;
          issues.push(label + " · " + (data.reason || "دليل التنفيذ غير مؤكد"));
        }
        return data;
      }
      return {
        initiative: service("initiative", "المبادرة"),
        periodic: service("periodic", "الدوري"),
        hearing: service("hearing", "السمعيات"),
        issues,issueKinds:[...issueKinds],
      };
    }
    function K(e) {
      const t = [];
      return (
        !0 === e.needInitiative && t.push("مبادرة"),
        !0 === e.needPeriodic && t.push("دوري"),
        !0 === e.needHearing && t.push("سمعيات"),
        t
      );
    }
    window.__checkupRefreshSapClock = N;
    let W = null,
      G = 0,
      X = "",
      V = 0,
      Y = null;
    function Q() {
      const e = k.sources || S();
      return JSON.stringify([
        G,
        E(),
        window.__LOOKUP_STATE__?.error,
        k.mode,
        k.issueFilter || "",
        k.search,
        k.page,
        k.bookingDate,
        k.bookingDateTo,
        k.bookingType,
        g.map((e) => [e.key, [...k.org[e.key]].sort()]),
        e.loading,
        e.error,
        e.cached,
        e.periodic.changedAt,
        e.initiative.changedAt,
        e.hearing.changedAt,
      ]);
    }
    function Z(t) {
      const n = Q(),
        i = '<div class="ckx-workspace">' + t + "</div>";
      (window.__opmStableView?.paint ? window.__opmStableView.paint(e, i, ".ckx-workspace", { viewKey: n }) : (e.innerHTML = i),
        (X = n));
    }
    // The same input signature owns both the full table and all three totals.
    // Never publish a partially calculated cohort or a superseded year.
    function annualInputs() {
        const e = window.__ATTENDANCE_STATE__ || {},
          t = k.sources || S();
        return [
          _(),
          _().length,
          window.__opmReferenceRevision || 0,
          window.__dashboardRegion || "all",
          window.__banhaQalyoubSubFilter || "all",
          e.ids,
          e.loaded,
          e.day,
          e.dayVerified,
          e.snapshotSignature,
          e.count,
          d(),
          t.periodic.bySap,
          t.initiative.bySap,
          t.hearing.bySap,
          t.periodic.ready,
          t.initiative.ready,
          t.hearing.ready, t, t.loaded, t.blank, window.__opmAuthSid?.(),
          OPM27.year("annual"), OPM27.blank("annual"),
        ];
    }
    const sameInputs=(a,b)=> !!b && a.length===b.length && a.every((x,i)=>x===b[i]);
    function* annualRows(e) {
      if(sameInputs(e,W))return false;
      const t = (function () {
          const e = window.__ATTENDANCE_STATE__ && window.__ATTENDANCE_STATE__.ids,
            t = new Set();
          return (
            e &&
              "function" == typeof e.forEach &&
              e.forEach((e) => {
                const n = a(e);
                n && t.add(n);
              }),
            t
          );
        })(),
        n = d(),
        i = [];
      if (!OPM27.blank("annual") && k.sources.loaded && !k.sources.blank) {
        const site=window.__dashboardRegion || "all", src=k.sources;
        const base=_();
        for(let index=0;index<base.length;index++){
          if(index && index%320===0)yield;
          const row=base[index];
          if(src.periodic.ready || src.initiative.ready){
            const key=a(row.sap);
            if(!src.periodic.bySap.has(key) && !src.initiative.bySap.has(key) && !src.hearing.bySap.has(key))continue;
          }
          if(site!=="all"){
            const region=T(row);
            if(site==="قويسنا" ? region!=="قويسنا" :
               site==="بنها_قليوب" ? region!=="بنها_قليوب" || !window.__townMatches(row) :
               region==="قويسنا" || region==="بنها_قليوب")continue;
          }
          i.push(row);
        }
      }
      const
        o = new Array(i.length),
        r = (function () {
          const e = k.sources || S();
          return {
            ready: C(),
            loading: !!e.loading,
            error: e.error || "",
            periodic: !!e.periodic.ready,
            initiative: !!e.initiative.ready,
            hearing: !!e.hearing.ready,
          };
        })(),
        s = {
          total: i.length,
          present: 0,
          target: r.periodic && r.initiative && r.hearing ? 0 : null,
          multi: r.periodic && r.initiative && r.hearing ? 0 : null,
          pendingI: r.initiative ? 0 : null,
          pendingP: r.periodic ? 0 : null,
          pendingH: r.hearing ? 0 : null,
          needI: r.initiative ? 0 : null,
          needP: r.periodic ? 0 : null,
          needH: r.hearing ? 0 : null,
          doneIToday: r.initiative ? 0 : null,
          donePToday: r.periodic ? 0 : null,
          doneI: r.initiative ? 0 : null,
          doneP: r.periodic ? 0 : null,
          hearingTargets: r.hearing ? 0 : null,
          doneH: r.hearing ? 0 : null,
          issues: 0,
          today: n,
        };
      for (let e = 0; e < i.length; e++) {
        if(e && e%128===0)yield;
        const r = i[e] || {},
          c = a(r.sap),
          d = a(r.nid),
          l = !!((c && t.has(c)) || (d && t.has(d))),
          u = z(r, n),
          p = u.initiative.known ? u.initiative.needed : null,
          g = u.periodic.known ? u.periodic.needed : null,
          h = u.hearing.needed,
          k = {
            section: r.section || "",
            manager: r.manager || "",
            ...window.__opmReferenceOrg?.(r),
            sap: r.sap || "",
            name: r.name || "",
            nid: r.nid || "",
            job: r.job || "",
            group: r.group || "",
            building: r.building || "",
            department: r.department || "",
            activity: r.activity || "",
            org: r.org || "",
            workplace: r.workplace || "",
            empStatus: r.status || "",
            present: l,
            initiative: u.initiative,
            periodic: u.periodic,
            hearing: u.hearing,
            needInitiative: p,
            needPeriodic: g,
            needHearing: h,
            issues: u.issues,
            issueKinds: u.issueKinds,
            search: "",
            searchRaw: "",
          },
          m = K(k);
        ((k.pendingCount = m.length),
          (k.action = m.length
            ? m.join(" + ")
            : [k.periodic, k.initiative, k.hearing].some((x) => ["unknown", "review"].includes(x.state))
              ? "للمراجعة"
              : [k.periodic, k.initiative, k.hearing].some((x) => x.state === "deferred")
                ? "مؤجل"
                : "مكتمل"),
          (k.doneInitiativeToday = k.initiative.done && k.initiative.date === n),
          (k.donePeriodicToday = k.periodic.done && k.periodic.date === n),
          (k.searchRaw = [
            k.sap,
            k.name,
            k.nid,
            k.job,
            k.group,
            k.building,
            k.department,
            k.activity,
            k.section,
            k.manager,
            k.org,
            k.workplace,
            k.empStatus,
            k.action,
            k.initiative.raw,
            k.periodic.raw,
            k.hearing.raw,
            k.issues.join(" "),
          ].join(" ")),
          l && s.present++,
          null != s.target && l && m.length && s.target++,
          null != s.multi && l && m.length >= 2 && s.multi++,
          null != s.pendingI && !0 === p && s.pendingI++,
          null != s.pendingP && !0 === g && s.pendingP++,
          null != s.pendingH && !0 === h && s.pendingH++,
          null != s.needI && l && !0 === p && s.needI++,
          null != s.needP && l && !0 === g && s.needP++,
          null != s.needH && l && !0 === h && s.needH++,
          null != s.doneI && k.initiative.done && s.doneI++,
          null != s.doneP && k.periodic.done && s.doneP++,
          null != s.hearingTargets && k.hearing.target && s.hearingTargets++,
          null != s.doneH && k.hearing.target && k.hearing.done && s.doneH++,
          null != s.doneIToday && k.doneInitiativeToday && s.doneIToday++,
          null != s.donePToday && k.donePeriodicToday && s.donePToday++,
          k.issues.length && s.issues++,
          (o[e] = k));
      }
      const c = new Map(),
        l = new Map();
      let visits=0;
      for (const e of o) {
        if(++visits%512===0)yield;
        (e.initiative.done && e.initiative.date && c.set(e.initiative.date, (c.get(e.initiative.date) || 0) + 1),
          e.periodic.done && e.periodic.date && l.set(e.periodic.date, (l.get(e.periodic.date) || 0) + 1));
      }
      if (
        ((k.model = o),
        (W = e),
        G++,
        (k.metricsCache = s),
        (k.dateCounts = { initiative: c, periodic: l }),
        (k.lastBuild = Date.now()),
        !k.userMode)
      ) {
        const e = !!(window.__ATTENDANCE_STATE__ || {}).loaded;
        k.mode = !archive5() && e && r.periodic && r.initiative && r.hearing && s.target > 0 ? "target" : "all";
      }
    }
    function ee(e, t) {
      for (const n of g) {
        if (n.key === t) continue;
        const i = k.org[n.key];
        if (i.size && !i.has(o(e[n.key]))) return !1;
      }
      return !0;
    }
    function te(e) {
      for (const key of ["periodic","initiative","hearing"]) {
        if(k.mode===key+"Target") return e[key].known && e[key].target && (e[key].done || e[key].needed);
        if(k.mode===(key==="periodic"?"deferred":key+"Deferred")) return e[key].state==="deferred";
      }
      switch (k.mode) {
        case "target":
          return e.present && e.pendingCount > 0;
        case "multi":
          return e.present && e.pendingCount >= 2;
        case "pendingInitiative":
          return !0 === e.needInitiative;
        case "pendingPeriodic":
          return !0 === e.needPeriodic;
        case "pendingHearing":
          return !0 === e.needHearing;
        case "initiative":
          return e.present && !0 === e.needInitiative;
        case "periodic":
          return e.present && !0 === e.needPeriodic;
        case "hearing":
          return e.present && !0 === e.needHearing;
        case "present":
          return e.present;
        case "completedInitiative":
          return e.initiative.done;
        case "completedPeriodic":
          return e.periodic.done;
        case "doneInitiative":
          return e.doneInitiativeToday;
        case "donePeriodic":
          return e.donePeriodicToday;
        case "doneHearing":
          return e.hearing.target && e.hearing.done;
        case "dateIssues": return e.issueKinds.includes("date");
        case "evidenceIssues": return e.issueKinds.includes("evidence");
        case "statusIssues": return e.issueKinds.includes("status");
        case "issues":
          return e.issues.length > 0 && (!k.issueFilter || e.issues.includes(k.issueFilter));
        default:
          return !0;
      }
    }
    function ne() {
      const e = s(k.search),
        t = [];
      for (const n of k.model)
        if (ee(n, "")) {
          if (k.bookingType) {
            if (!oe(n)) continue;
          } else if (!te(n)) continue;
          (e && (n.search || (n.search = s(n.searchRaw)), !n.search.includes(e))) || t.push(n);
        }
      return (
        k.bookingType ||
          ("target" !== k.mode && "multi" !== k.mode) ||
          t.sort((e, t) => t.pendingCount - e.pendingCount || String(e.name).localeCompare(String(t.name), "ar")),
        t
      );
    }
    function ie(e) {
      const t = d(),
        n = new Date(t + "T00:00:00Z"),
        i = [],
        o = k.dateCounts.initiative || new Map(),
        a = k.dateCounts.periodic || new Map();
      for (let t = e - 1; t >= 0; t--) {
        const e = new Date(n);
        e.setUTCDate(e.getUTCDate() - t);
        const r = e.toISOString().slice(0, 10);
        i.push({ date: r, initiative: o.get(r) || 0, periodic: a.get(r) || 0 });
      }
      return i;
    }
    const archive5=()=>OPM27.year("annual")===2026;
    const bookEnd5=()=>archive5()?"2026-12-31":d();
    const bookStart5=()=>archive5()?"2026-01-01":d();
    function futureBook5(){
      const years=k.sources.bookingYears||[];
      if(!years.length||archive5())return "";
      return '<details class="b5book" id="b5Future"><summary>حجوزات السنوات التالية</summary><div class="ck6-book-bar"><label>سنة الحجز<select id="b5Year">'+years.map(y=>'<option>'+r(y)+'</option>').join("")+'</select></label><label>من <input type="date" id="b5From"></label><label>إلى <input type="date" id="b5To"></label><button type="button" id="b5Refresh">عرض الحجوزات</button></div><div id="b5Result" aria-live="polite"></div></details>';
    }
    function wireBooking5(){
      const el=document.getElementById("b5Future");
      if(!el)return;
      const y=el.querySelector("#b5Year"),from=el.querySelector("#b5From"),to=el.querySelector("#b5To"),output=el.querySelector("#b5Result");
      let seq=0,cache;
      function display(){
        output.innerHTML=(!from.value||!to.value||from.value>to.value||!from.validity.valid||!to.validity.valid)?"راجع فترة الحجز":cache?bookedBy5(from.value,to.value,cache):"";
      }
      function setYear(){
        ++seq;cache=null;output.replaceChildren();
        from.min=to.min=from.value=y.value+"-01-01";
        from.max=to.max=to.value=d()<y.value+"-12-31"?d():y.value+"-12-31";
      }
      y.onchange=setYear;setYear();from.onchange=to.onchange=display;
      el.querySelector("#b5Refresh").onclick=async()=>{
        const id=++seq;
        output.textContent="جارٍ التحقق من مصدر الحجوزات…";
        try{
          const data=await OPM27.call("bookingPeriod",{year:y.value});
          if(el.isConnected&&seq===id){cache=data;display()}
        }catch(e){if(el.isConnected&&seq===id)output.textContent=e.message}
      };
    }

    function bookedBy5(from,to,override){
      const book=override||k.sources.bookings||{},periodic=book.periodic,initiative=book.initiative;
      if(OPM27.blank("annual"))return "";
      const names=new Set([...(periodic?.areas||[]),...(initiative?.areas||[])]);
      const scope=window.__dashboardRegion||"all";
      const visible=area=>scope==="all"||area===scope||scope==="بنها_قليوب"&&["قليوب","بنها"].includes(area)||scope==="باقي_المواقع"&&area==="العباسية";
      const counts=new Map();
      for(const area of names)if(visible(area))counts.set(area,[0,0,0]);
      for(const source of [periodic,initiative])for(const item of source?.rows||[]){
        if(item.day<from||item.day>to||!visible(item.area))continue;
        if(!counts.has(item.area))counts.set(item.area,[0,0,0]);
        const row=counts.get(item.area);
        row[0]+=item.periodic;row[1]+=item.repeat;row[2]+=item.initiative;
      }
      const keys=[periodic?.available,periodic?.available,initiative?.available];
      const row=(area,arr)=>'<div class="b5line"><strong>'+r(area)+'</strong>'+arr.map((n,i)=>'<bdi>'+(keys[i]?p(n):"—")+'</bdi>').join("")+'<strong>'+(keys.every(Boolean)?p(arr.reduce((a,b)=>a+b,0)):"—")+'</strong></div>';
      const sum=[0,0,0];
      for(const arr of counts.values())arr.forEach((n,i)=>sum[i]+=n);
      return '<section class="b5book"><h3>الحجوزات حسب منطقة الحجز</h3><div class="b5line"><span>المنطقة</span><span>دوري</span><span>تردد</span><span>مبادرة</span><span>الكل</span></div>'+
        [...counts.entries()].map(([name,arr])=>row(name,arr)).join("")+(counts.size>1?row("الإجمالي",sum):"")+
        '<small>الدوري والتردد حسب مستخدم الحجز في العمود D، والمبادرة حسب حقل الحاجز المعتمد. تُحسب كل خدمة لكل ساب ويوم ومعرّف حجز متاح مرة واحدة. غير المنسوب يشمل المستخدم المجهول أو المتعارض.</small>'+
        (!keys.every(Boolean)?'<small>الشرطة تعني أن بيانات المستخدم أو تاريخ الحجز غير متاحة من المصدر.</small>':'')+
        '<small>تواريخ الحجز حسب المصدر · الدوري والتردد '+r(periodic?.source||"—")+' · المبادرة '+r(initiative?.source||"—")+'</small>'+
        ((periodic?.review||initiative?.review)&&scope==="all"?'<small>صفوف تحتاج مراجعة الساب أو التاريخ خلال السنة · '+((periodic?.review||0)+(initiative?.review||0))+'</small>':'')+'</section>';
    }

    function oe(e, t = k.bookingType, n = k.bookingDate || bookStart5(), i = k.bookingDateTo || (archive5()?bookEnd5():n)) {
      if (!t) return !0;
      const o = n,
        r = i >= o ? i : o,
        s = a(e.sap),
        c = a(e.nid),
        l = s ? "s:" + s : "",
        u = c ? "n:" + c : "",
        p = (e) => !(!e || !((l && e.has(l)) || (u && e.has(u)))),
        g = (e, t) => {
          const n = (k.sources && k.sources[e]) || {},
            i = "periodic" === e && t && "all" !== t ? n.bookingProtocolDates || new Map() : n.bookingDateCounts || new Map();
          if (o === r) {
            const n = i.get(o);
            return p("periodic" === e && t && "all" !== t ? n?.[t] : n);
          }
          for (const [n, a] of i.entries()) {
            if (n < o || n > r) continue;
            if (p("periodic" === e && t && "all" !== t ? a?.[t] : a)) return !0;
          }
          return !1;
        };
      return "initiative" === t ? g("initiative") : "all" === t ? g("periodic") || g("initiative") : g("periodic", t);
    }
    function ae() {
      const e = /^\d{4}-\d{2}-\d{2}$/.test(String(k.bookingDate || "")) ? k.bookingDate : bookStart5(),
        t = /^\d{4}-\d{2}-\d{2}$/.test(String(k.bookingDateTo || "")) ? k.bookingDateTo : archive5()?bookEnd5():e,
        n = t >= e ? t : e,
        i = !!(k.sources?.periodic || {}).ready,
        o = !!(k.sources?.initiative || {}).ready,
        s = (function (e, t) {
          const n = t || e,
            i = { all: new Set(), periodic: new Set(), repeat: new Set(), initiative: new Set(), other: new Set() };
          for (const t of k.model) {
            if (!ee(t, "")) continue;
            const o = a(t.sap) ? "s:" + a(t.sap) : a(t.nid) ? "n:" + a(t.nid) : "";
            if (o) for (const a of ["periodic", "repeat", "initiative", "other"]) oe(t, a, e, n) && (i[a].add(o), i.all.add(o));
          }
          return Object.fromEntries(Object.entries(i).map(([e, t]) => [e, t.size]));
        })(e, n),
        c = i && o ? s.all : null,
        l = i ? s.periodic : null,
        u = i ? s.repeat : null,
        g = i ? s.other : null,
        h = o ? s.initiative : null,
        m = k.bookingType || "",
        b = (e, t, n, i, o) =>
          '<button type="button" class="ck6-book-kpi ' +
          o +
          (m === e ? " active" : "") +
          '" data-ckx-booking="' +
          e +
          '" aria-pressed="' +
          (m === e ? "true" : "false") +
          '"><span>' +
          t +
          "</span><strong>" +
          (null == n ? "—" : p(n)) +
          "</strong><small>" +
          i +
          "</small></button>";
      return (
        '<div class="ck6-book-bar"><div class="ck6-book-dates"><label><span>من</span><input type="date" id="ckxBookingDate" min="'+OPM27.year("annual")+'-01-01" max="'+bookEnd5()+'" value="' +
        r(e) +
        '"></label><label><span>إلى</span><input type="date" id="ckxBookingDateTo" min="'+OPM27.year("annual")+'-01-01" max="'+bookEnd5()+'" value="' +
        r(n) +
        '"></label></div><div class="ck6-book-presets"><button type="button" data-ck6-bpreset="today">'+(archive5()?'السنة كاملة':'اليوم')+'</button><button type="button" data-ck6-bpreset="week">7 أيام</button><button type="button" data-ck6-bpreset="month">' + (archive5()?'ديسمبر':'الشهر') + '</button></div><button type="button" id="ckxBookingClear" class="ckx-booking-clear" ' +
        (m ? "" : "disabled") +
        '>إلغاء فلتر الجدول</button></div>'+bookedBy5(e,n)+futureBook5()+'<div class="ck6-book-grid">' +
        b("all", "أشخاص في السجلات", c, "حسب العمالة دون تكرار", "total") +
        b("periodic", "كشف دوري", l, "General-Per", "periodic") +
        b("repeat", "تردد", u, "Consul - Gen", "repeat") +
        b("initiative", "المبادرة", h, "SAP المبادرة", "initiative") +
        (null != g && g > 0 ? b("other", "أنواع أخرى", g, "أخرى", "other") : "") +
        "</div>"
      );
    }
    function re() {
      return (
        k.metricsCache || {
          total: 0,
          present: 0,
          target: null,
          multi: null,
          pendingI: null,
          pendingP: null,
          pendingH: null,
          needI: null,
          needP: null,
          needH: null,
          doneIToday: null,
          donePToday: null,
          doneI: null,
          doneP: null,
          hearingTargets: null,
          doneH: null,
          issues: 0,
          today: d(),
        }
      );
    }
    function se(e) {
      return OPM27.blank("annual") || k.sources.blank || !k.sources.loaded || null == e ? "—" : p(e);
    }
    function ce(e, t, n) {
      const i = { periodic: "الدوري", initiative: "المبادرة", hearing: "السمعيات" }[e],
        a = (n || []).find((e) => o(e[0]) === i);
      return a && "تم التحقق من Google Sheets" === a[5] && "2026" === String(a[6]) && Number(a[2]) === t.rows ? o(a[1]) : "";
    }
    function de(e, t, n, i, o) {
      const a = t.__hash;
      if (((o.signature = a), a === n?.signature && n.changedAt))
        return ((o.changedAt = n.changedAt), void (o.awaitingSapClock = n.awaitingSapClock));
      const r = ce(e, o, i),
        s = Date.parse(t.__changedAt || "");
      ((o.changedAt = r || new Date(s || Date.now()).toLocaleString("ar-EG", { timeZone: "Africa/Cairo" })),
        (o.awaitingSapClock = !r));
    }
    let le = !1;
    function ue({ key: e, label: t, pending: n, present: i, executed: o, target: a, complete: r }) {
      const fresh=OPM27.year("annual")===2027,
        defer=e==="periodic"?"deferred":e+"Deferred",
        available=k.sources[e]?.ready,
        delayed=available?k.model.filter(x=>x[e].state==="deferred").length:null,
        target=available?k.model.filter(x=>x[e].known && x[e].target && (x[e].done||x[e].needed)).length:null,
        s = OPM27.blank("annual") || null == o || null == a ? null : (fresh?target:a) ? Math.round((o / (fresh?target:a)) * 1e3) / 10 : 0,
        c = Math.min(100, s ?? 0),
        d = { periodic: "pendingPeriodic", initiative: "pendingInitiative", hearing: "pendingHearing" }[e],
        l = (e, t, n) =>
          `<button type="button" data-ckx-mode="${e}" aria-controls="ckxPeopleTable"\n   aria-pressed="${!k.bookingType && k.mode === e}"${null == n && !OPM27.blank("annual") ? " disabled" : ""}><span>${t}</span><bdi>${se(n)}</bdi></button>`;
      return `<article class="ckx-service-panel${[d,e,r,defer,e+"Target"].includes(k.mode) && !k.bookingType ? " active" : ""}" data-service="${e}" data-modes="${[e,d,r,defer,e+"Target"].join(" ")}">\n  <header><h3>${t}</h3><strong><bdi>${null == s ? "—" : s.toLocaleString("en-US", { maximumFractionDigits: 1 }) + "%"}</bdi></strong></header>\n  <div class="ckx-service-rate" role="progressbar" aria-label="نسبة تنفيذ ${t}" aria-valuemin="0" aria-valuemax="100"\n   ${null == s ? "" : `aria-valuenow="${c}" aria-valuetext="${s}%"`}><i style="--ckx-rate:${c}%"></i></div>\n  <div class="ckx-service-counts${fresh?" states27":" archive5"}">
   ${fresh ? l(e,"حاضر ومطلوب",i)+l(d,"المتبقي",n)+l(r,"المنفذ",o)+l(defer,"مؤجل",delayed) :
   l(r,"نُفّذ",o)+l(d,"متبقي",n)}
  </div>\n  <footer><span>${"hearing" === e ? (fresh?"المدرجون للسمعيات":"المستهدفون") : "إجمالي العمالة"}</span><bdi>${se(a)}</bdi></footer>\n </article>`;
    }
    const pe = {};
    let facetsOpen;
    let facetCache;
    function facetSignature() {
      return JSON.stringify([
        G,
        k.mode,
        k.issueFilter,
        k.search,
        k.bookingType,
        k.bookingDate,
        k.bookingDateTo,
        g.map((field) => [...k.org[field.key]].sort()),
      ]);
    }
    function countsForFacets() {
      const key = facetSignature();
      if (facetCache?.model === k.model && facetCache.key === key) return facetCache.columns;
      const columns = new Map(g.map((field) => [field.key, new Map()]));
      const search = s(k.search);
      const selected = g.filter((field) => k.org[field.key].size);
      for (const row of k.model) {
        if (!(k.bookingType ? oe(row) : te(row))) continue;
        if (search && !(row.search || (row.search = s(row.searchRaw))).includes(search)) continue;
        let mismatch = null,
          excluded = false;
        for (const field of selected) {
          if (k.org[field.key].has(o(row[field.key]))) continue;
          if (mismatch !== null) {
            excluded = true;
            break;
          }
          mismatch = field.key;
        }
        if (excluded) continue;
        for (const field of g) {
          if (mismatch !== null && mismatch !== field.key) continue;
          const value = o(row[field.key]);
          if (value && value !== "—") {
            const counts = columns.get(field.key);
            counts.set(value, (counts.get(value) || 0) + 1);
          }
        }
      }
      for (const field of g) {
        const chosen = k.org[field.key],
          counts = columns.get(field.key);
        for (const value of chosen) if (!counts.has(value)) counts.set(value, 0);
        columns.set(
          field.key,
          [...counts].sort(
            ([a, na], [b, nb]) =>
              Number(chosen.has(b)) - Number(chosen.has(a)) || nb - na || String(a).localeCompare(String(b), "ar"),
          ),
        );
      }
      facetCache = { model: k.model, key, columns };
      return columns;
    }
    function recordsWorkspace() {
      const expanded = facetsOpen ?? !matchMedia("(max-width:760px)").matches;
      return `<section class="ckx-table-card" id="ckxPeopleTable" aria-labelledby="ckxRecordsTitle">
    <header class="ckx-records-head"><h2 id="ckxRecordsTitle">سجلات الكشف الدوري</h2>
      <button type="button" class="ckx-export" id="ckxExport">تصدير Excel</button></header>
    <div class="ckx-records-tools">
      <label class="ckx-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="m20 20-4-4"/></svg><input id="ckxSearch" type="search" value="${r(k.search)}" aria-label="بحث في سجلات الكشف الدوري" placeholder="بحث بالاسم أو SAP أو الرقم القومي أو الوظيفة"></label>
      <button type="button" class="ckx-clear" id="ckxClearFilters">مسح الفلاتر</button>
    </div>
    <details id="ckxFacetPanel"${expanded ? " open" : ""}><summary><strong>الفلاتر التنظيمية</strong><span id="ckxFacetSummary"></span></summary>
      <div class="ckx-records-facets" aria-label="الفلاتر التنظيمية"></div>
    </details>
    <div class="ckx-records-results"><h3 id="ckxModeTitle"></h3><div id="ckxTableMeta" role="status" aria-live="polite"></div>
      <button type="button" data-ckx-mode="all" class="ckx-show-all" aria-pressed="${k.mode === "all" && !k.bookingType}">كل العمالة</button></div>`;
    }
    function ge(e) {
      const t = k.org[e.key],
        a = countsForFacets().get(e.key),
        c = String(pe[e.key] || "").trim(),
        d = s(c),
        l = d
          ? a.filter(([x]) =>
              "manager" === e.key && window.__opmManagerSearch?.matches
                ? window.__opmManagerSearch.matches(x, c)
                : s(x).includes(d),
            )
          : a,
        u =
          {
            group: "المجموعات",
            building: "المباني",
            department: "الإدارات",
            activity: "الأنشطة",
            section: "الأقسام",
            manager: "المديرين",
          }[e.key] || e.label,
        g =
          l
            .slice(0, 120)
            .map(([n, i]) => {
              const o = t.has(n);
              return (
                '<button type="button" class="ck6-facet-item' +
                (o ? " is-selected" : "") +
                '" data-ck6-fcol="' +
                e.key +
                '" data-ck6-fval="' +
                r(n) +
                '" aria-pressed="' +
                o +
                '"><span class="ck6-facet-name" title="' +
                r(n) +
                '">' +
                r(n) +
                '</span><b class="ck6-facet-cnt">' +
                p(i) +
                "</b></button>"
              );
            })
            .join("") || '<div class="ck6-facet-empty">لا توجد نتائج</div>';
      return (
        '<div class="ck6-facet-col' +
        (t.size ? " has-sel" : "") +
        '" data-ck6-col="' +
        e.key +
        '"><div class="ck6-facet-head"><strong>' +
        u +
        '</strong><span class="ck6-facet-meta">' +
        (t.size
          ? '<button type="button" class="ck6-facet-clr" data-ck6-fclear="' + e.key + '">مسح (' + p(t.size) + ")</button>"
          : p(a.length) + " اختيار") +
        '</span></div><input type="search" class="ck6-facet-search" data-ck6-fsearch="' +
        e.key +
        '" value="' +
        r(c) +
        '" placeholder="بحث في ' +
        u +
        '..." autocomplete="off"><div class="ck6-facet-list">' +
        g +
        "</div></div>"
      );
    }
    function he(e, t) {
      return (
        '<span class="ckx-pill ' +
        (e.done ? "done" : e.needed ? "pending" : "neutral") +
        '">' +
        r(e.raw) +
        "</span>" +
        (e.state === "deferred" ? '<small dir="ltr">' + r(u(e.due)) + "</small>" : "")
      );
    }
    window.loadCheckupSourceSheets = j;
    function ke(e) {
      return (
        "<tr><td>" +
        r(e.sap || "—") +
        '</td><td class="ckx-name">' +
        r(e.name || "—") +
        "</td><td>" +
        r(e.nid || "—") +
        "</td><td>" +
        r(e.job || "—") +
        "</td><td>" +
        r(e.group || "—") +
        "</td><td>" +
        r(e.building || "—") +
        "</td><td>" +
        r(e.department || "—") +
        "</td><td>" +
        r(e.activity || "—") +
        "</td><td>" +
        r(e.org || "—") +
        "</td><td>" +
        r(e.workplace || "—") +
        "</td><td>" +
        r(e.empStatus || "—") +
        "</td><td>" +
        (archive5()?"":((e.present ? '<span class="ckx-pill present">حاضر</span>' : '<span class="ckx-pill neutral">غير حاضر</span>') +
        "</td><td>")) +
        he(e.initiative, "initiative") +
        "</td><td>" +
        u(e.initiative.date) +
        "</td><td>" +
        he(e.periodic, "periodic") +
        "</td><td>" +
        u(e.periodic.date) +
        "</td><td>" +
        he(e.hearing, "hearing") +
        "</td><td>" +
        (function (e) {
          const t = K(e);
          return t.length
            ? t.length >= 2
              ? '<span class="ckx-pill urgent">' + r(t.join(" + ")) + "</span>"
              : "مبادرة" === t[0]
                ? '<span class="ckx-pill initiative">مبادرة</span>'
                : "دوري" === t[0]
                  ? '<span class="ckx-pill periodic">كشف دوري</span>'
                  : '<span class="ckx-pill hearing">سمعيات</span>'
            : '<span class="ckx-pill neutral">' + r(e.action) + "</span>";
        })(e) +
        (e.issues.length ? '<small class="ckx-issue-text">' + r(e.issues.join(" • ")) + "</small>" : "") +
        "</td></tr>"
      );
    }
    function me() {
      const e = document.getElementById("ckxRows"),
        t = Q();
      if (Y?.body === e && Y.key === t) return;
      Y = { body: e, key: t };
      const n = ne(),
        i = Math.max(1, Math.ceil(n.length / k.pageSize));
      k.page > i && (k.page = i);
      const o = (k.page - 1) * k.pageSize,
        a = n.slice(o, o + k.pageSize),
        r = document.getElementById("ckxRows"),
        s = document.getElementById("ckxTableMeta"),
        c = document.getElementById("ckxPager");
      if (!r) return;
      ((r.innerHTML = a.length
        ? a.map(ke).join("")
        : '<tr><td colspan="18" class="ckx-empty">' +
          (OPM27.blank("annual")
            ? "يبدأ عرض النتائج في أول يناير بتوقيت القاهرة"
            : C()
              ? "لا توجد بيانات مطابقة للفلاتر الحالية."
              : "المصادر ما زالت تُحمّل؛ لن يتم اعتبار أي عامل «مطلوب» قبل اكتمال مصدره.") +
          "</td></tr>"),
        s &&
          (s.textContent = OPM27.blank("annual")
            ? ""
            : p(n.length) + " سجل مطابق • عرض " + (a.length ? p(o + 1) + "–" + p(o + a.length) : "0")),
        c &&
          (c.innerHTML =
            '<button type="button" data-page="prev" ' +
            (k.page <= 1 ? "disabled" : "") +
            ">السابق</button><span>صفحة " +
            p(k.page) +
            " من " +
            p(i) +
            '</span><button type="button" data-page="next" ' +
            (k.page >= i ? "disabled" : "") +
            ">التالي</button>"));
      const d = document.getElementById("ckxModeTitle");
      d &&
        (d.textContent = k.bookingType
          ? ({
              all: "أشخاص في الفترة",
              periodic: "الكشف الدوري · General-Per",
              repeat: "التردد · Consul - Gen",
              other: "أنواع أخرى",
              initiative: "حجوزات المبادرة",
            }[k.bookingType] || "حجوزات الفترة") +
            " — " +
            (k.bookingDateTo && k.bookingDateTo !== k.bookingDate
              ? u(k.bookingDate) + " → " + u(k.bookingDateTo)
              : u(k.bookingDate))
          : "issues" === k.mode && k.issueFilter
            ? k.issueFilter
            : h[k.mode] || "البيانات");
      const facetPanel = document.getElementById("ckxFacetPanel");
      if (facetPanel) {
        const selected = g.reduce((sum, field) => sum + k.org[field.key].size, 0);
        const summary = document.getElementById("ckxFacetSummary");
        const label = selected ? p(selected) + " محدد" : "";
        if (summary.textContent !== label) summary.textContent = label;
        facetPanel.ontoggle = () => {
          if (!facetPanel.isConnected) return;
          facetsOpen = facetPanel.open;
          if (facetsOpen) _ck6RefreshFacets();
        };
        if (facetPanel.open) _ck6RefreshFacets();
      }
    }
    function be() {
      if (!k.opened || b) return;
      const turn=V;
      const frame=b=requestAnimationFrame(async () => {
        const active=()=>k.opened && turn===V && frame===b;
        if(!active())return;
        try{
          if(E() || OPM27.blank("annual")) {
            const inputs=annualInputs(), steps=annualRows(inputs);
            let since=performance.now();
            while(!steps.next().done) {
              if(performance.now()-since<7)continue;
              e.setAttribute("aria-busy","true");
              await (globalThis.scheduler?.yield?.() || new Promise(resolve=>setTimeout(resolve,0)));
              if(!active())return;
              if(!sameInputs(inputs,annualInputs())) {
                b=0;_e(0);return;
              }
              since=performance.now();
            }
          }
        } catch(error) {
          if(!active())return;
          W=null;X="";b=0;
          e.replaceChildren();
          const message=document.createElement("p");
          message.setAttribute("role","alert");
          message.textContent="تعذّر تجهيز بيانات الفحوص السنوية. أعد فتح الصفحة للمحاولة.";
          e.append(message);
          console.error("Annual view",error?.name);
          return;
        } finally {
          if(!b || b===frame)e.removeAttribute("aria-busy");
        }
        if(!active())return;
        b=0;
        if(e.querySelector(".ckx-table-card") && X===Q())return;
        paintAnnualTable();
      });
    }
    function paintAnnualTable(){
      const t = e.contains(document.activeElement) ? document.activeElement : null,
        n = t?.id,
        i = t && "selectionStart" in t ? [t.selectionStart, t.selectionEnd] : null,
        a = e.querySelector(".ckx-table-wrap"),
        s = a ? [a.scrollLeft, a.scrollTop] : null;
      "ckxSearch" === n && (k.search = t.value);
      const c = re(),
        d = (() => {
          const e = window.__dashboardRegion || "all",
            t = "all" === e ? "كل المواقع" : String(e).replace(/_/g, " "),
            n = k.sources || S(),
            i = n.cached || !!n.error,
            // Count rows in exactly the same visible scope as the category
            // filter. Each employee may be in more than one category.
            issueGroups=[
              ["date","dateIssues","ملاحظات التواريخ","تاريخ مُدخل ناقص أو غير صالح أو متعارض"],
              ["evidence","evidenceIssues","توثيق تنفيذ غير مكتمل","تاريخ إنشاء أو قرينة لا تثبت التنفيذ، وليس خطأ في التاريخ"],
              ["status","statusIssues","ملاحظات موقف التنفيذ","تعارض أو نقص في إثبات حالة التنفيذ"],
            ].map(([kind,mode,label,tip])=>({
              mode,label,tip,count:k.model.filter(row=>row.issueKinds.includes(kind)).length
            })),
            a = [
              ["periodic", "الدوري"],
              ["initiative", "المبادرة"],
              ["hearing", "السمعيات"],
            ]
              .map(([e, t]) => {
                const o = n[e] || {},
                  a = i ? "is-cached" : o.ready ? "" : "is-waiting",
                  s = String(o.changedAt || "—");
                return (
                  '<span class="ck6-src-dot ' +
                  a +
                  '" title="آخر تحديث ' +
                  t +
                  ": " +
                  r(s) +
                  '"><i></i>' +
                  t +
                  "</span>"
                );
              })
              .join(""),
            s = issueGroups.filter(group=>group.count>0).map(group=>
              '<button type="button" class="ck6-issues-pill" data-ckx-mode="'+group.mode+'" aria-pressed="' +
              (!k.bookingType && group.mode===k.mode) +
              '" title="'+r(group.tip)+'">'+r(group.label)+' ('+p(group.count)+')</button>'
            ).join(""),
            d = !k.bookingType && "present" === k.mode,
            l =
              '<button type="button" class="ck6-present-pill' +
              (d ? " active" : "") +
              '" data-ckx-mode="present" aria-pressed="' +
              d +
              '" title="عرض جميع الحاضرين اليوم"><span>حضور اليوم</span><strong><bdi>' +
              se(c.present) +
              "</bdi></strong></button>";
          return (
            '<header class="ck6-header"><div class="ck6-title-group"><h2>🩺 الدوري والمبادرة والسمعيات</h2><span class="ck6-scope-pill">' +
            r(t) +
            '</span><span class="ck6-date-pill">' +
            (archive5()?"أرشيف ٢٠٢٦":r(c.today)) +
            "</span>" +
            (archive5()?"":l) +
            '</div><div class="ck6-header-end">' +
            a +
            s +
            "</div></header>"
          );
        })();
      if (
        (Z(
          d +
            (function () {
              const e = k.sources;
              return e.loading
                ? '<div class="ckx-schema wait"><b>جاري تحميل بيانات الدوري والمبادرة والسمعيات…</b></div>'
                : e.error
                  ? '<div class="ckx-schema warn"><b>ملاحظة مصدر:</b> <span>' + r(e.error) + "</span></div>"
                  : "";
            })() +
            (function (e) {
              const t = [
                  {
                    key: "periodic",
                    label: "🩺 الكشف الدوري",
                    pending: e.pendingP,
                    present: e.needP,
                    executed: e.doneP,
                    target: e.total,
                    complete: "completedPeriodic",
                  },
                  {
                    key: "initiative",
                    label: "🛡️ المبادرة",
                    pending: e.pendingI,
                    present: e.needI,
                    executed: e.doneI,
                    target: e.total,
                    complete: "completedInitiative",
                  },
                  {
                    key: "hearing",
                    label: "🎧 السمعيات",
                    pending: e.pendingH,
                    present: e.needH,
                    executed: e.doneH,
                    target: e.hearingTargets,
                    complete: "doneHearing",
                  },
                ],
                n = !k.bookingType && "multi" === k.mode;
              return `<div class="ckx-service-group"><div class="ckx-priority-head">${archive5()?"":`<button type="button" class="ck6-multi-btn${n ? " active" : ""}" data-ckx-mode="multi" aria-pressed="${n}" title="الموظفون الحاضرون وعليهم أكثر من فحص مطلوب">\n    <span>⚡ أولوية متعددة (أكثر من فحص)</span>\n    <strong><bdi>${se(e.multi)}</bdi></strong>\n   </button>`}</div><section class="ckx-service-panels" aria-label="موقف كل خدمة">${t.map(ue).join("")}</section></div><div class="ck6-subbar ckx-booking-row"><details class="ckx-bookings"${le ? " open" : ""}><summary>📅 الحجوزات حسب الفترة</summary>\n    <div class="ckx-bookings-body">${ae()}</div></details></div>`;
            })(c) +
            recordsWorkspace() +
            '<div class="ckx-table-wrap"><table data-checkup-virtual="1"><thead><tr><th>رقم الساب</th><th>الاسم</th><th>الرقم القومي</th><th>الوظيفة</th><th>المجموعة</th><th>المبنى</th><th>الإدارة</th><th>النشاط</th><th>الدرجة الوظيفية</th><th>Work place</th><th>موقف التشغيل</th>' + (archive5()?'':'<th>حضور اليوم</th>') + '<th>المبادرة</th><th>تاريخ المبادرة</th><th>الكشف الدوري</th><th>تاريخ الدوري</th><th>السمعيات</th><th>الإجراء</th></tr></thead><tbody id="ckxRows"></tbody></table></div><div class="ckx-pager" id="ckxPager"></div></section>',
        ),
        (function () {
          wireBooking5();const t = e.querySelector(".ckx-bookings");
          (t &&
            (t.ontoggle = () => {
              le = t.open;
            }),
            e.querySelectorAll("[data-ckx-issue]").forEach(
              (e) =>
                (e.onclick = () => {
                  ((k.bookingType = ""),
                    (k.mode = "issues"),
                    (k.issueFilter = e.dataset.ckxIssue),
                    (k.page = 1),
                    (k.userMode = !0),
                    me(),
                    document.querySelector(".ckx-table-card")?.scrollIntoView({
                      behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "instant" : "smooth",
                      block: "start",
                    }));
                }),
            ),
            e.querySelectorAll("[data-ckx-mode]").forEach(
              (e) =>
                (e.onclick = () => {
                  ((k.bookingType = ""),
                    (k.issueFilter = ""),
                    (k.mode = e.dataset.ckxMode),
                    (k.userMode = !0),
                    (k.page = 1),
                    ye(),
                    me(),
                    document.querySelectorAll("#checkupPanel [data-ckx-mode]").forEach((e) => {
                      const active = e.dataset.ckxMode === k.mode;
                      e.setAttribute("aria-pressed", String(active));
                      if (e.classList.contains("ck6-multi-btn")) e.classList.toggle("active", active);
                    }),
                    document
                      .querySelectorAll("#checkupPanel .ckx-service-panel")
                      .forEach((e) => e.classList.toggle("active", e.dataset.modes.split(" ").includes(k.mode))),
                    document
                      .querySelectorAll("#checkupPanel [data-ckx-booking]")
                      .forEach((e) => e.setAttribute("aria-pressed", "false")),
                    document.getElementById("ckxBookingClear")?.setAttribute("disabled", ""),
                    setTimeout(() => {
                      const e = document.querySelector("#checkupPanel .ckx-table-card");
                      e &&
                        e.scrollIntoView({
                          behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "instant" : "smooth",
                          block: "start",
                        });
                    }, 90));
                }),
            ));
          const n = document.getElementById("ckxBookingDate"),
            i = () => {
              if (n.validity.valid && /^\d{4}-\d{2}-\d{2}$/.test(n.value) && k.bookingDate !== n.value) {
                ((k.bookingDate = n.value), (k.page = 1));
                const t = e.querySelector(".ckx-booking-kpis");
                if (t) {
                  const e = document.createElement("div");
                  e.innerHTML = ae();
                  const n = e.querySelector(".ckx-booking-kpis");
                  n &&
                    ((t.innerHTML = n.innerHTML),
                    t.querySelectorAll("[data-ckx-booking]").forEach(
                      (e) =>
                        (e.onclick = () => {
                          ((k.bookingType = e.dataset.ckxBooking || "all"),
                            (k.mode = "all"),
                            (k.userMode = !0),
                            (k.page = 1),
                            be());
                        }),
                    ));
                }
                me();
              }
            };
          if (n) for (const e of ["input", "change"]) n["on" + e] = i;
          (e.querySelectorAll("[data-ckx-booking]").forEach(
            (e) =>
              (e.onclick = () => {
                ((k.bookingType = e.dataset.ckxBooking || "all"),
                  (k.mode = "all"),
                  (k.userMode = !0),
                  (k.page = 1),
                  be(),
                  setTimeout(
                    () =>
                      document.querySelector("#checkupPanel .ckx-table-card")?.scrollIntoView({
                        behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "instant" : "smooth",
                        block: "start",
                      }),
                    80,
                  ));
              }),
          ),
            e.querySelectorAll("[data-ckx-booking-date]").forEach(
              (e) =>
                (e.onclick = () => {
                  ((k.bookingDate = e.dataset.ckxBookingDate || k.bookingDate), (k.page = 1), be());
                }),
            ),
            document.getElementById("ckxBookingClear") &&
              (document.getElementById("ckxBookingClear").onclick = () => {
                ((k.bookingType = ""), (k.page = 1), be());
              }));
          const a = document.getElementById("ckxSearch");
          a &&
            (a.oninput = () => {
              (clearTimeout(m),
                (m = setTimeout(() => {
                  ((k.search = a.value), (k.page = 1), me(), _ck6RefreshFacets());
                }, 120)));
            });
          const r = document.getElementById("ckxMode");
          (r &&
            (r.onchange = () => {
              ((k.bookingType = ""), (k.mode = r.value), (k.userMode = !0), (k.page = 1), me());
            }),
            e.querySelectorAll("[data-ckx-filter]").forEach(
              (e) =>
                (e.onclick = (t) => {
                  (t.stopPropagation(),
                    (function (e, t) {
                      ye();
                      const n = g.find((t) => t.key === e),
                        i = document.createElement("div");
                      ((i.className = "ckx-pop psf-popover"),
                        i.setAttribute("role", "dialog"),
                        i.setAttribute("aria-label", n.label + " — اختيار متعدد"),
                        t.setAttribute("aria-expanded", "true"),
                        (i.innerHTML =
                          '<div class="ckx-pop-head"><b>' +
                          n.label +
                          ' — اختيار متعدد</b><button type="button">×</button></div><input class="ckx-pop-search" type="search" placeholder="بحث داخل ' +
                          n.label +
                          '..."><div class="ckx-pop-tools"><button type="button" data-act="all">تحديد الظاهر</button><button type="button" data-act="clear">مسح ' +
                          n.label +
                          '</button></div><div class="ckx-pop-list"></div>'),
                        document.body.appendChild(i),
                        (k.menu = {
                          key: e,
                          btn: t,
                          pop: i,
                          search: i.querySelector(".ckx-pop-search"),
                          list: i.querySelector(".ckx-pop-list"),
                        }),
                        (i.querySelector(".ckx-pop-head button").onclick = ye),
                        (k.menu.search.oninput = () => {
                          (clearTimeout(k.menuSearchTimer), (k.menuSearchTimer = setTimeout(fe, 80)));
                        }),
                        (i.querySelector('[data-act="clear"]').onclick = () => {
                          (k.org[e].clear(), (k.page = 1), me(), fe(), we());
                        }),
                        (i.querySelector('[data-act="all"]').onclick = () => {
                          (k.menu.list.querySelectorAll("input").forEach((t) => {
                            (k.org[e].add(o(t.value)), (t.checked = !0));
                          }),
                            (k.page = 1),
                            me(),
                            we());
                        }),
                        fe(),
                        ve(),
                        setTimeout(() => k.menu && k.menu.search.focus({ preventScroll: !0 }), 0));
                    })(e.dataset.ckxFilter, e));
                }),
            ));
          const s = document.getElementById("ckxClearFilters");
          (s &&
            (s.onclick = () => {
              (g.forEach((e) => k.org[e.key].clear()),
                (k.search = ""),
                Object.keys(pe).forEach((e) => delete pe[e]),
                (k.bookingType = ""),
                (k.page = 1),
                ye(),
                be());
            }),
            document.getElementById("ckxExport") && (document.getElementById("ckxExport").onclick = xe),
            document.getElementById("ckxRefresh") && (document.getElementById("ckxRefresh").onclick = () => Te(!0)),
            document.getElementById("ckxPrint") && (document.getElementById("ckxPrint").onclick = Se),
            document.getElementById("ckxPager") &&
              (document.getElementById("ckxPager").onclick = (e) => {
                const t = e.target.closest("[data-page]");
                t &&
                  !t.disabled &&
                  ((k.page += "next" === t.dataset.page ? 1 : -1),
                  me(),
                  document.querySelector(".ckx-table-card")?.scrollIntoView({
                    behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "instant" : "smooth",
                    block: "start",
                  }));
              }));
        })(),
        me(),
        s)
      ) {
        const t = e.querySelector(".ckx-table-wrap");
        t && ((t.scrollLeft = s[0]), (t.scrollTop = s[1]));
      }
      const l = n && document.getElementById(n);
      if (l && (l.focus({ preventScroll: !0 }), i && l.setSelectionRange))
        try {
          l.setSelectionRange(...i);
        } catch (e) {}
    }
    function ye() {
      if (k.menu) {
        try {
          (k.menu.btn.setAttribute("aria-expanded", "false"), k.menu.pop.remove());
        } catch (e) {}
        k.menu = null;
      }
    }
    function fe() {
      if (!k.menu) return;
      const e = (function (e) {
          const t = new Map(),
            n = s(k.search);
          return (
            k.model.forEach((i) => {
              if (!ee(i, e) || !(k.bookingType ? oe(i) : te(i))) return;
              if (n && (i.search || (i.search = s(i.searchRaw)), !i.search.includes(n))) return;
              const a = o(i[e]);
              a && t.set(a, (t.get(a) || 0) + 1);
            }),
            k.org[e].forEach((e) => {
              t.has(e) || t.set(e, 0);
            }),
            t
          );
        })(k.menu.key),
        t = s(k.menu.search.value),
        n = k.org[k.menu.key],
        i = [...e.keys()].sort((t, n) => (e.get(n) || 0) - (e.get(t) || 0) || t.localeCompare(n, "ar", { numeric: !0 }));
      let a = "";
      (i.forEach((i) => {
        ("manager" === k.menu.key && window.__opmManagerSearch?.matches
          ? !window.__opmManagerSearch.matches(i, k.menu.search.value)
          : t && !s(i).includes(t)) ||
          (a +=
            '<label class="ckx-option"><input type="checkbox" value="' +
            r(i) +
            '" ' +
            (n.has(i) ? "checked" : "") +
            "><span>" +
            r(i) +
            "</span><em>" +
            p(e.get(i)) +
            "</em></label>");
      }),
        (k.menu.list.innerHTML = a || '<div class="ckx-pop-empty">لا توجد اختيارات مطابقة</div>'),
        k.menu.list.querySelectorAll("input").forEach((e) =>
          e.addEventListener("change", () => {
            (e.checked ? n.add(o(e.value)) : n.delete(o(e.value)), (k.page = 1), me(), fe(), we());
          }),
        ));
    }
    function we() {
      e.querySelectorAll("[data-ckx-filter]").forEach((e) => {
        const t = e.dataset.ckxFilter,
          n = g.find((e) => e.key === t),
          i = k.org[t],
          o = e.querySelector("b"),
          a = e.querySelector("em");
        (o && (o.textContent = i.size ? (1 === i.size ? [...i][0] : p(i.size) + " محدد") : n.all),
          a && (a.textContent = i.size ? p(i.size) : ""),
          e.classList.toggle("active", !!i.size));
      });
    }
    function ve() {
      if (!k.menu) return;
      const e = k.menu.btn.getBoundingClientRect(),
        t = k.menu.pop,
        n = Math.min(360, window.innerWidth - 16);
      ((t.style.width = n + "px"), (t.style.left = Math.max(8, Math.min(window.innerWidth - n - 8, e.right - n)) + "px"));
      const i = window.innerHeight - e.bottom - 8;
      t.style.top = (i > 300 ? e.bottom + 6 : Math.max(8, e.top - 390)) + "px";
    }
    async function xe() {
      if (OPM27.blank("annual") || !k.sources.loaded) return;
      const e = document.getElementById("ckxExport");
      e && ((e.disabled = !0), (e.textContent = "جاري التجهيز…"));
      try {
        if (
          ("function" == typeof window.__ensureExportLibraries && (await window.__ensureExportLibraries()),
          "undefined" == typeof XLSX)
        )
          throw new Error("أداة Excel غير متاحة");
        const e = re(),
          t = ne(),
          n = XLSX.utils.book_new();
        [
          [
            "ملخص تنفيذي",
            [
              ["متابعة الكشف الدوري والمبادرة والسمعيات"],
              ["تاريخ التقرير", e.today],
              ["إجمالي العمالة", e.total],
              ...(!archive5() ? [["حضور اليوم", e.present],
              ["المستهدفون اليوم", se(e.target)],
              ["أولوية متعددة", se(e.multi)],
              ["محتاج مبادرة", se(e.needI)],
              ["محتاج كشف دوري", se(e.needP)],
              ["محتاج سمعيات", se(e.needH)]] : []),
              ["منفذ الدوري",se(e.doneP)],["منفذ المبادرة",se(e.doneI)],
              ["إجمالي المتبقي للمبادرة", se(e.pendingI)],
              ["إجمالي المتبقي للكشف الدوري", se(e.pendingP)],
              ["إجمالي المتبقي للسمعيات", se(e.pendingH)],
              ["إجمالي مستهدف السمعيات", se(e.hearingTargets)],
              ["منفذ السمعيات", se(e.doneH)],
              [],
              ["مصدر الدوري", "كشف الدوري / General-Per"],
              ["مصدر المبادرة", "كشف مبادرة الصحة / Done"],
              ["مصدر السمعيات", "كشف السمعيات / Done و Not Done"],
            ],
          ],
          [
            "النتائج الحالية",
            [
              [
                "رقم الساب",
                "الاسم",
                "الرقم القومي",
                "الوظيفة",
                "المجموعة",
                "المبنى",
                "الإدارة",
                "النشاط",
                "الدرجة الوظيفية",
                "Work place",
                "موقف التشغيل",
                ...(archive5()?[]:["حضور اليوم"]),
                "المبادرة",
                "تاريخ المبادرة",
                "الكشف الدوري",
                "تاريخ الكشف الدوري",
                "مستهدف سمعيات",
                "موقف السمعيات",
                "الإجراء",
                "سبب المراجعة",
              ],
            ].concat(
              t.map((e) => [
                e.sap,
                e.name,
                e.nid,
                e.job,
                e.group,
                e.building,
                e.department,
                e.activity,
                e.org,
                e.workplace,
                e.empStatus,
                ...(archive5()?[]:[e.present ? "حاضر" : ""]),
                e.initiative.known ? e.initiative.raw : "جارِ الربط",
                e.initiative.date || "",
                e.periodic.known ? e.periodic.raw : "جارِ الربط",
                e.periodic.date || "",
                e.hearing.known ? (e.hearing.target ? "نعم" : "لا") : "جارِ الربط",
                e.hearing.known ? (e.hearing.target ? e.hearing.raw : "غير مستهدف") : "جارِ الربط",
                e.action,
                e.issues.join(" • "),
              ]),
            ),
          ],
          ["تنفيذ 30 يوم", [["التاريخ", "مبادرة", "كشف دوري"]].concat(ie(30).map((e) => [e.date, e.initiative, e.periodic]))],
        ].forEach(([e, t]) => {
          const i = XLSX.utils.aoa_to_sheet(t);
          try {
            window.__prepareExcelSheet?.(i, t);
          } catch (e) {}
          XLSX.utils.book_append_sheet(n, i, e);
        });
        const i = "متابعة_الدوري_والمبادرة_والسمعيات_" + OPM27.year("annual") + "_" + e.today + ".xlsx";
        "function" == typeof window.__downloadReadyExcel ? await window.__downloadReadyExcel(n, i) : XLSX.writeFile(n, i);
      } catch (e) {
        window.uiToast
          ? window.uiToast(e.message || "تعذر التصدير")
          : (window.uiToast || console.warn)(e.message || "تعذر التصدير");
      } finally {
        e && ((e.disabled = !1), (e.textContent = "Excel"));
      }
    }
    function Se() {
      document.body.classList.add("ckx-print-exec");
      const e = () => document.body.classList.remove("ckx-print-exec");
      (window.addEventListener("afterprint", e, { once: !0 }), setTimeout(() => window.print(), 40), setTimeout(e, 3e3));
    }
    function _e(e = 60) {
      (clearTimeout(y),
        (y = setTimeout(() => {
          ((y = 0), k.opened && Ee());
        }, e)));
    }
    function Ee() {
      if (!k.opened) return;
      if (E() || OPM27.blank("annual")) return void be();
      const t = window.__LOOKUP_STATE__,
        n = t?.error && !t.loading ? t.error : "",
        i = n
          ? '<div class="ckx-schema warn" role="status"><b>تعذر تحميل البيانات المرجعية</b><span>' +
            r(n) +
            '</span><button type="button" id="ckxRetryMaster">إعادة المحاولة</button></div>'
          : '<div class="ckx-loading-card" role="status"><i></i><b>جارٍ تحميل البيانات المرجعية…</b></div>';
      Z(
        (function () {
          const e = window.__dashboardRegion || "all",
            t = "all" === e ? "كل المواقع" : String(e).replace(/_/g, " ");
          return (
            '<header class="ckx-page-title"><div><small>متابعة الفحوصات</small><h2>🩺 الدوري والمبادرة والسمعيات</h2></div><span class="ckx-page-scope">' +
            r(t) +
            "</span></header>"
          );
        })() +
          (function () {
            const e = k.sources || S();
            return (
              '<section class="ckx-source-clocks ckx-source-v53" aria-label="آخر تحديث لبيانات الفحوصات"><div class="ckx-clock-heading"><b>آخر تحديث</b><small>توقيت القاهرة</small></div><div class="ckx-clock-list">' +
              [
                ["periodic", "الكشف الدوري", "SAP"],
                ["initiative", "المبادرة", "SAP"],
                ["hearing", "السمعيات", "كشف السمعيات"],
              ]
                .map(([t, n, i]) => {
                  const o = e[t] || {},
                    a = e.cached || !!e.error,
                    s = String(o.changedAt || "—"),
                    c = o.ready ? (a ? "نسخة محفوظة" : "المصدر متاح") : e.loading ? "جارٍ التحديث" : "بانتظار القراءة";
                  return (
                    '<div class="ckx-source-clock" data-source="' +
                    t +
                    '"><div class="ckx-source-label"><b>' +
                    n +
                    "</b><span>" +
                    i +
                    '</span></div><time dir="ltr" title="' +
                    r(s) +
                    '">' +
                    r(s) +
                    '</time><small class="ckx-source-state ' +
                    (a ? "is-cached" : o.ready ? "is-ready" : "is-waiting") +
                    '"><i aria-hidden="true"></i>' +
                    c +
                    "</small></div>"
                  );
                })
                .join("") +
              "</div></section>"
            );
          })() +
          i,
      );
      const o = e.querySelector("#ckxRetryMaster");
      o && (o.onclick = () => Te(!0));
    }
    function Te(e = !1) {
      if (!$() || !1 === navigator.onLine) return;
      const t = window.__opmLiveSync?.refreshSource;
      if (!E() || e) {
        const n = t ? t("reference", null, !0) : window.loadLookupSheet?.(e);
        Promise.resolve(n)
          .finally(() => _e(0))
          .catch(() => {});
      }
      (!k.sources.loaded || k.sources.cached || k.sources.error || e) && j(e);
    }
    function Ae(e) {
      const t = document.getElementById("ckuBtn");
      document.querySelectorAll("#initiativeSwitcher .initiative-choice").forEach((n) => {
        if (n === t || "ckuBtn" === n.id)
          return (n.classList.toggle("active", e), void n.setAttribute("aria-pressed", e ? "true" : "false"));
        if (e) (n.classList.remove("active"), n.setAttribute("aria-pressed", "false"));
        else if (n.hasAttribute("data-initiative")) {
          const e =
              document.body.getAttribute("data-active-initiative") ||
              document.documentElement.getAttribute("data-dashboard-initiative") ||
              "oncology",
            t = n.getAttribute("data-initiative") === e;
          (n.classList.toggle("active", t), n.setAttribute("aria-pressed", t ? "true" : "false"));
        }
      });
    }
    function Ce() {
      $() &&
        (k.opened ||
          ((k.opened = !0),
          (document.body.dataset.checkupsOpen = "1"),
          (e.hidden = !1),
          e.setAttribute("aria-hidden", "false"),
          Ae(!0)),
        Ee(),
        Te());
    }
    function De() {
      // The regional overview can still be consuming the same annual source.
      if (k.opened && annualController && document.body.dataset.activeTab!=="regionalDaily")stopAnnualRead();
      k.opened &&
        (V++,
        e.removeAttribute("aria-busy"),
        b && cancelAnimationFrame(b),
        (b = 0),
        clearTimeout(y),
        (k.opened = !1),
        delete document.body.dataset.checkupsOpen,
        (e.hidden = !0),
        e.setAttribute("aria-hidden", "true"),
        Ae(!1),
        ye());
    }
    (document.getElementById("ckuBtn")?.addEventListener("click", Ce),
      (window.openCheckupOperations = Ce),
      (window.closeCheckupOperations = De),
      document.addEventListener("keydown", (e) => {
        if ("Escape" === e.key && k.menu) {
          const e = k.menu.btn;
          (ye(), e.focus({ preventScroll: !0 }));
        }
      }),
      document.addEventListener("change", (e) => {
        const t = e.target;
        if (t)
          return "ckxBookingDate" === t.id && /^\d{4}-\d{2}-\d{2}$/.test(t.value)
            ? ((k.bookingDate = t.value),
              (!k.bookingDateTo || k.bookingDateTo < k.bookingDate) && (k.bookingDateTo = k.bookingDate),
              (k.page = 1),
              void be())
            : "ckxBookingDateTo" === t.id && /^\d{4}-\d{2}-\d{2}$/.test(t.value)
              ? ((k.bookingDateTo = t.value),
                k.bookingDate && k.bookingDateTo < k.bookingDate && (k.bookingDate = k.bookingDateTo),
                (k.page = 1),
                void be())
              : void 0;
      }));
    function _ck6RefreshFacets() {
      const box = e.querySelector("#ckxFacetPanel[open] .ckx-records-facets");
      if (!box) return;
      const signature = facetSignature() + JSON.stringify(pe);
      if (box.facetSignature === signature && box.facetModel === k.model) return;
      box.facetSignature = signature;
      box.facetModel = k.model;
      const ae = document.activeElement,
        af = ae && box.contains(ae) && ae.dataset?.ck6Fsearch ? ae.dataset.ck6Fsearch : "",
        as = af && "selectionStart" in ae ? [ae.selectionStart, ae.selectionEnd] : null;
      const sc = {};
      box.querySelectorAll("[data-ck6-col]").forEach((el) => {
        const lst = el.querySelector(".ck6-facet-list");
        lst && (sc[el.dataset.ck6Col] = lst.scrollTop);
      });
      box.innerHTML = g.map(ge).join("");
      box.querySelectorAll("[data-ck6-col]").forEach((el) => {
        const lst = el.querySelector(".ck6-facet-list"),
          v = sc[el.dataset.ck6Col];
        lst && v && (lst.scrollTop = v);
      });
      if (af) {
        const ni = box.querySelector('[data-ck6-fsearch="' + af + '"]');
        if (ni) {
          ni.focus({ preventScroll: !0 });
          if (as && ni.setSelectionRange)
            try {
              ni.setSelectionRange(...as);
            } catch (_) {}
        }
      }
    }
    (e.addEventListener("click", (ev) => {
      const fBtn = ev.target.closest?.("[data-ck6-fcol][data-ck6-fval]");
      if (fBtn) {
        const col = fBtn.dataset.ck6Fcol,
          val = fBtn.dataset.ck6Fval,
          set = k.org[col];
        if (set) {
          (set.has(val) ? set.delete(val) : set.add(val), (k.page = 1), me(), fe());
        }
        return;
      }
      const cBtn = ev.target.closest?.("[data-ck6-fclear]");
      if (cBtn) {
        const col = cBtn.dataset.ck6Fclear,
          set = k.org[col];
        if (set) {
          (set.clear(), (pe[col] = ""), (k.page = 1), me(), fe());
        }
        return;
      }
      const t = ev.target.closest?.("[data-ck6-bpreset]");
      if (t) {
        const e = bookEnd5(),
          n = new Date(e + "T00:00:00Z"),
          i = t.dataset.ck6Bpreset;
        return (
          "today" === i
            ? ((k.bookingDate = bookStart5()), (k.bookingDateTo = e))
            : "week" === i
              ? (n.setUTCDate(n.getUTCDate() - 6), (k.bookingDate = n.toISOString().slice(0, 10)<OPM27.year("annual")+"-01-01"?OPM27.year("annual")+"-01-01":n.toISOString().slice(0, 10)), (k.bookingDateTo = e))
              : "month" === i && ((k.bookingDate = e.slice(0, 8) + "01"), (k.bookingDateTo = e)),
          (k.page = 1),
          void be()
        );
      }
      !k.menu || ev.target.closest(".ckx-pop") || ev.target.closest("[data-ckx-filter]") || ye();
    }),
      e.addEventListener("input", (ev) => {
        const inp = ev.target.closest?.("[data-ck6-fsearch]");
        if (!inp) return;
        const col = inp.dataset.ck6Fsearch;
        pe[col] = inp.value || "";
        const meta = g.find((x) => x.key === col);
        if (!meta) return;
        const colEl = inp.closest("[data-ck6-col]");
        const lst = colEl && colEl.querySelector(".ck6-facet-list");
        if (!lst) return;
        const tmp = document.createElement("div");
        tmp.innerHTML = ge(meta);
        const newLst = tmp.querySelector(".ck6-facet-list");
        if (newLst) lst.innerHTML = newLst.innerHTML;
      }),
      window.addEventListener("resize", ve, { passive: !0 }),
      window.addEventListener("scroll", ve, { passive: !0, capture: !0 }),
      [
        "dashboardRegionChanged",
        "referenceWorkforceUpdated",
        "lookupUpdated",
        "lookupStatusChanged",
        "attendanceUpdated",
        "checkupSourcesUpdated",
        "checkupSourcesStatus",
      ].forEach((e) =>
        document.addEventListener(e, () => {
          k.opened && _e(70);
        }),
      ),
      window.OPMSessionModules.subscribe((t) => {
        if (t.detail?.locked) {
          (clearTimeout(H),
            De(),
            clearYear(),
            (k.model = []),
            (k.metricsCache = null),
            (W = null),
            (X = ""),
            (Y = null),
            (k.userMode = !1),
            (k.search = ""));
          for (const e of Object.values(k.org)) e.clear();
          e.replaceChildren();
        }
      }),
      new MutationObserver(() => {
        k.opened && _e(0);
      }).observe(document.body, { attributes: !0, attributeFilter: ["data-active-region"] }),
      window.addEventListener("online", () => {
        (k.opened && Te(),
          (L = 0),
          (k.sourceRetryAfter = 0),
          (k.sources.error || k.sources.cached || k.sources.pendingCheck) && j(!1));
      }),
      document.addEventListener("visibilitychange", () => {
        "visible" === document.visibilityState &&
          (k.opened && Te(), (k.sources.error || k.sources.cached) && ((k.sourceRetryAfter = 0), j(!1)));
      }),
      (window.__checkupPage = {
        render: be,
        visibleRows: ne,
        sourceClock: de,
        isoOf: l,
        // Keep the synchronous helper for callers outside the interactive view.
        buildModel() {
          const steps=annualRows(annualInputs());
          let step;
          do { step=steps.next(); } while(!step.done);
          return step.value;
        },
        metrics: re,
        loadCheckupSources: j,
        state: () => k,
      }));
  })();
  !(function () {
    "use strict";
    const e = document.getElementById("regionBasis"),
      a = document.getElementById("regionBasisSelect"),
      t = document.getElementById("banhaQalyoubSubFilterWrap"),
      n = document.getElementById("banhaQalyoubSubFilter");
    if (!e || !a) return;
    const o = () => window.__dashboardRegion || "all";
    function i() {
      const i = o(),
        d = "بنها_قليوب" === i;
      (t && ((t.hidden = !d), t.classList.toggle("is-visible", d)),
        n && n.value !== window.__banhaQalyoubSubFilter && (n.value = window.__banhaQalyoubSubFilter || "all"));
      const s = (() => {
          try {
            const e = JSON.parse(sessionStorage.getItem("opm:session:v154") || "null");
            if (e && e.role) return e.role;
          } catch (e) {}
          const e = (document.getElementById("el-auth-chip-label")?.textContent || "").trim();
          return "قويسنا" === e ? "quesna" : "بنها وقليوب" === e ? "banha" : "";
        })(),
        r = document.body.dataset.activeTab || document.querySelector("#dashTabs .dash-tab.active")?.dataset?.dashboardTab || "",
        c = !(("quesna" !== s && "banha" !== s) || ("tests" !== r && "clinical" !== r && "dailyLab" !== r));
      if (((document.body.dataset.opmLockWp = c ? "1" : "0"), c && "workplace" !== window.__regionBasis)) {
        window.__regionBasis = "workplace";
        try {
          localStorage.setItem("dashboardRegionBasis", "workplace");
        } catch (e) {}
        window.__opmBumpDataRevision?.();
        try {
          window.applyDashboardRegion?.();
        } catch (e) {}
      }
      const l = !c && ("قويسنا" === i || (d && !window.__singleTown()));
      ((e.hidden = !l || "1" === document.body.dataset.checkupsOpen),
        e.classList.toggle("is-visible", l && "1" !== document.body.dataset.checkupsOpen),
        (a.value = "emp" === window.__regionBasis ? "emp" : "workplace"),
        a.setAttribute(
          "aria-label",
          "قويسنا" === i ? "تقسيم نطاق قويسنا حسب" : d ? "تقسيم نطاق بنها وقليوب حسب" : "التقسيم حسب",
        ));
    }
    function d(e, a) {
      e = "emp" === e ? "emp" : "workplace";
      const t = window.__regionBasis !== e;
      window.__regionBasis = e;
      try {
        localStorage.setItem("dashboardRegionBasis", e);
      } catch (e) {}
      if (t || a) {
        window.__opmBumpDataRevision();
        try {
          window.applyDashboardRegion?.();
        } catch (e) {
          console.warn("basis apply", e);
        }
        try {
          (window.renderDailyRegionalData?.(), window.renderDailyLab?.());
        } catch (e) {}
        document.dispatchEvent(new CustomEvent("dashboardRegionChanged", { detail: { region: o() } }));
      }
      i();
    }
    (a.addEventListener("change", () => d(a.value, !0)),
      n && n.addEventListener("change", () => window.setBanhaQalyoubTown(n.value)),
      document.addEventListener("dashboardRegionChanged", i),
      document.addEventListener("referenceWorkforceUpdated", () => {
        (window.__singleTown() && window.applyDashboardRegion?.(), i());
      }),
      new MutationObserver(i).observe(document.body, {
        attributes: !0,
        attributeFilter: ["data-active-region", "data-checkups-open", "data-active-tab"],
      }),
      document.addEventListener("dashboardTabChanged", () => requestAnimationFrame(i)),
      window.OPMSessionModules.subscribe(() => requestAnimationFrame(i)),
      document.addEventListener("click", (e) => {
        e.target.closest?.("#dashTabs [data-dashboard-tab], [onclick*=openDashboardTab]") &&
          requestAnimationFrame(() => requestAnimationFrame(i));
      }),
      (window.setRegionBasis = d),
      ["قويسنا", "بنها_قليوب"].includes(o()) || "workplace" === window.__regionBasis || d("workplace", !1),
      i());
  })();
} catch (error) {
  console.error("OPM startup: opm-checkup-v53-c77968f50884.js", error);
}

/* opm-js-bundle-12-v71.js */
try {
  /* opm-v52-opm-town-popover-v168-8d8175952b60.js */
  (() => {
    "use strict";
    if (window.__OPM_TOWN_POPOVER_V168__) return;
    const t = '.regional-choice[data-region="بنها_قليوب"]',
      e = { all: "بنها + قليوب", banha: "بنها", qalyoub: "قليوب" },
      n =
        '<span class="opm-town-caret" aria-hidden="true"><svg viewBox="0 0 20 20" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m5 7.5 5 5 5-5"/></svg></span>',
      o = document.createElement("div");
    ((o.id = "opm-town-popover"),
      (o.className = "opm-town-popover"),
      (o.dir = "rtl"),
      o.setAttribute("role", "group"),
      o.setAttribute("aria-label", "تصفية بنها وقليوب"),
      (o.hidden = !0),
      (o.innerHTML =
        '<button type="button" data-town="all">بنها وقليوب <span aria-hidden="true">✓</span></button><button type="button" data-town="banha">بنها <span aria-hidden="true">✓</span></button><button type="button" data-town="qalyoub">قليوب <span aria-hidden="true">✓</span></button>'),
      document.body.appendChild(o));
    let a = null;
    const i = () => document.querySelector(t),
      d = () => (["banha", "qalyoub"].includes(window.__banhaQalyoubSubFilter) ? window.__banhaQalyoubSubFilter : "all");
    function r() {
      const i = d();
      (document.querySelectorAll(t).forEach((t) => {
        const d = e[i];
        ((t.dataset.townDisplay === i && t.querySelector(".opm-town-caret svg")) ||
          ((t.textContent = d), t.insertAdjacentHTML("beforeend", n), (t.dataset.townDisplay = i)),
          t.setAttribute("aria-keyshortcuts", "Alt+ArrowDown"),
          t.setAttribute("aria-haspopup", "true"),
          t.setAttribute("aria-controls", o.id),
          t.setAttribute("aria-expanded", String(!o.hidden && t === a)));
      }),
        o.querySelectorAll("[data-town]").forEach((t) => {
          const e = t.dataset.town === i;
          (t.classList.toggle("selected", e), t.setAttribute("aria-pressed", String(e)));
        }));
    }
    function s() {
      if (o.hidden || !a?.isConnected) return;
      const t = a.getBoundingClientRect(),
        e = Math.min(172, window.innerWidth - 20),
        n = o.offsetHeight || 152,
        i = Math.max(10, Math.min(t.right - e, window.innerWidth - e - 10)),
        d = t.bottom + 7,
        r = t.top - n - 7,
        s = d + n <= window.innerHeight - 10 ? d : r >= 10 ? r : Math.max(10, Math.min(d, window.innerHeight - n - 10));
      ((o.style.width = e + "px"), (o.style.left = i + "px"), (o.style.top = s + "px"));
    }
    function c() {
      (o.classList.remove("is-open"), (o.hidden = !0));
      const t = a;
      ((a = null), t?.isConnected && t.setAttribute("aria-expanded", "false"));
    }
    function l(t = i()) {
      t?.isConnected &&
        !t.disabled &&
        "بنها_قليوب" === window.__dashboardRegion &&
        ((a = t),
        (o.hidden = !1),
        r(),
        s(),
        requestAnimationFrame(() => {
          o.hidden || o.classList.add("is-open");
        }));
    }
    function u(t) {
      o.hidden || a !== t
        ? (c(),
          requestAnimationFrame(() => {
            "بنها_قليوب" === window.__dashboardRegion && l(i());
          }))
        : c();
    }
    (document.addEventListener(
      "click",
      (e) => {
        const n = e.target.closest?.(t);
        n && (e.target.closest?.(".opm-town-caret") ? u(n) : c());
      },
      !0,
    ),
      document.addEventListener("keydown", (e) => {
        const n = e.target.closest?.(t);
        n &&
          e.altKey &&
          "ArrowDown" === e.key &&
          (e.preventDefault(), "بنها_قليوب" !== window.__dashboardRegion && n.click(), u(n));
      }),
      o.addEventListener("click", (t) => {
        const e = t.target.closest("[data-town]");
        if (!e) return;
        (t.preventDefault(), t.stopPropagation());
        const n = e.dataset.town,
          o = document.getElementById("banhaQalyoubSubFilter");
        (o && (o.value = n), window.setBanhaQalyoubTown?.(n), c(), r());
        const a = i();
        a?.isConnected && a.focus({ preventScroll: !0 });
      }),
      document.addEventListener(
        "pointerdown",
        (t) => {
          o.hidden || o.contains(t.target) || a?.contains(t.target) || c();
        },
        { passive: !0 },
      ),
      document.addEventListener("keydown", (t) => {
        if ("Escape" === t.key && !o.hidden) {
          const t = a;
          (c(), t?.focus({ preventScroll: !0 }));
        }
      }),
      document.addEventListener("dashboardRegionChanged", () => {
        ("بنها_قليوب" !== window.__dashboardRegion && c(), r());
      }),
      window.addEventListener("resize", s, { passive: !0 }),
      window.addEventListener("scroll", s, { passive: !0, capture: !0 }),
      r(),
      (window.__OPM_TOWN_POPOVER_V168__ = {
        open: l,
        close: c,
        sync: r,
        menu: o,
        get trigger() {
          return i();
        },
      }),
      (window.__OPM_TOWN_POPOVER__ = window.__OPM_TOWN_POPOVER_V168__));
  })(); /* opm-daily-regional-operations-logic-v2-1cc688d6f112.js */
  (() => {
    "use strict";
    const e = (e) => document.getElementById(e),
      n = ["قويسنا", "بنها_قليوب", "باقي_المواقع", "unknown"],
      t = {
        قويسنا: "قويسنا",
        بنها_قليوب: "بنها وقليوب",
        باقي_المواقع: "باقي المواقع",
        unknown: "غير مربوط بمنطقة",
        all: "الإجمالي",
      },
      a = (e) => String(e ?? "").trim(),
      i = (e) => a(e).normalize("NFKC").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").toLowerCase(),
      o = (e) => window.__opmNormalizeId(e),
      r = (e) => window.__opmDate.parse(e, "dmy"),
      s = (e) => a(e).replace(/[&<>"']/g, (e) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[e]),
      d = (e) => (null == e ? "—" : Number(e).toLocaleString("en-US")),
      l = (e, n) => (n ? Math.min(100, (e / n) * 100) : 0),
      c = (e, n) => (n ? l(e, n).toLocaleString("en-US", { maximumFractionDigits: 1 }) + "%" : "—"),
      p = (e) => (e ? e.split("-").reverse().join("/") : "—"),
      u = (e) => {
        if (!e) return "—";
        const n = e.split("-");
        return 3 === n.length ? n[2] + "/" + n[1] : e;
      },
      cairoCalendar = new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Cairo",year:"numeric",month:"2-digit",day:"2-digit"}),
      g = () => {
        const second=Math.floor(Date.now()/1000);
        if(second!==g.second){
          const parts=Object.fromEntries(cairoCalendar.formatToParts(new Date()).map(part=>[part.type,part.value]));
          g.day=parts.year+"-"+parts.month+"-"+parts.day;
          g.second=second;
        }
        return g.day;
      };
    let b = null,
      h = 0,
      y = !1,
      f = !0,
      v = !1,
      m = null;
    const w = [];
    const emptySources=Object.freeze({});
    const sameInput=(sig,values)=>!!sig&&values.length===sig.length&&values.every((v,i)=>v===sig[i]);
    function executiveInputs() {
      const e = (function () {
          const e = window.chronicGetAllRows,
            n = window.chronicRowCount?.() || 0;
          return (
            (m && m.revision === h && m.getter === e && m.count === n) ||
              (m = { revision: h, getter: e, count: n, rows: e?.() || w, headers: window.chronicGetHeaders?.() || w }),
            {
              reference: window.__REFERENCE_WORKFORCE__ || w,
              referenceReady: !!window.__REFERENCE_WORKFORCE_READY__,
              master: window.__ALL_DATA_MASTER || w,
              sources: window.__CHECKUP_EXECUTION_STATE__ || emptySources,
              snapshot: window.__opmLabExecutive?.snapshot(),
              labs: window.__mohLab?.rows?.() || w,
              labInfo: window.__mohLab?.info?.() || {},
              chron: m.rows,
              headers: m.headers,
            }
          );
        })(),
        t = [
          e.reference,
          e.reference.length,
          e.referenceReady,
          window.__opmReferenceRevision,
          e.master,
          e.master.length,
          window.__dataRevision,
          e.sources,
          e.sources.periodic, e.sources.initiative, e.sources.bookings,
          e.sources.loaded,e.sources.cached,e.sources.error,
          e.snapshot?.key,
          e.labs,
          e.chron,
          e.headers,
          h,
          window.__regionBasis,
          window.__banhaQalyoubSubFilter,
          window.__dashboardRegion,
          window.__opmAuthSid?.(),g(),
        ];
      return {e,t};
    }
    // Export and explicit synchronous consumers share the same calculation.
    function $() {
      const input=executiveInputs();
      // Coalesce the first annual/reference arrivals. On a slow source
      // allow a partial view without ever reporting availability prematurely.
      if(!b && v && !input.e.sources?.loaded && waiting!==-1){
        if(!waiting)waiting=setTimeout(()=>{waiting=-1;q();},460);
        return;
      }
      if(waiting>0){clearTimeout(waiting);waiting=0;}
      if (sameInput(b?.sig,input.t))return b;
      const it=buildExecutive(input);let result;
      while(!(result=it.next()).done){}
      return b=result.value;
    }
    function* buildExecutive({e,t}){
      let step=0;
      const usingYear=!!(window.OPMYearReview && document.documentElement.dataset.elAuthRole==="admin");
      const peopleBySap=new Map();
      const operatingArea27=(function (e) {
              const n = i(e)
                .replace(/[\u064b-\u065f\u0670\u0640]/g, "")
                .replace(/[ئ]/g, "ي")
                .replace(/[ؤ]/g, "و")
                .replace(/[\-_\/\\.,()\[\]{}:;،؛+|]+/g, " ")
                .replace(/\s+/g, " ")
                .trim();
              if (!n || "غير محدد" === n || "—" === n || "-" === n || "لا يوجد" === n) return null;
              const t = n.replace(/(.)\1+/g, "$1").replace(/\s+/g, ""),
                a =
                  /قويسن|قوسن|قيسن|قويثن|قويمس|قويسا|قويسن|قويس|quesna|qwesna|qweisna|quweisna|qwisna|kwesna/.test(n) ||
                  /قويسن|قوسن|قيسن|قويس|quesna|qwesna|qweisna|qwisna/.test(t),
                o = /بنها|بنه|بانها|بنهاء|banha|benha/.test(n) || /بنها|بنها|banha|benha/.test(t),
                r =
                  /قليوب|قاليوب|قلوب|قليو|كليوب|qalyub|qalyoub|qalioub|qalub|qalyob|kalyoub|kalyub/.test(n) ||
                  /قليوب|قاليوب|قلوب|qalyub|qalyoub|qalioub|qalub|kalyoub/.test(t);
              return !a || o || r
                ? !o || a || r
                  ? !r || a || o
                    ? (!o && !r) || a
                      ? null
                      : { region: "بنها_قليوب", townKey: "" }
                    : { region: "بنها_قليوب", townKey: "قليوب" }
                  : { region: "بنها_قليوب", townKey: "بنها" }
                : { region: "قويسنا", townKey: "" };
            });
      const yearlySurvey=Number(e.sources?.year)===2027;
      // One record usually has one performance date. Allocate a Map only
      // on a second distinct day. A conflicting area still stays unresolved.
      const surveyAreas=new WeakMap(), statusCache=new Map(), dateCache=new Map();
      function rememberArea(person,day,area){
        const held=surveyAreas.get(person);
        if(!held){surveyAreas.set(person,[day,area]);return;}
        if(Array.isArray(held)){
          if(held[0]!==day)surveyAreas.set(person,new Map([held,[day,area]]));
          else if(held[1]?.region!==area?.region||held[1]?.townKey!==area?.townKey)held[1]=null;
          return;
        }
        const old=held.get(day);
        if(!held.has(day))held.set(day,area);
        else if(old?.region!==area?.region||old?.townKey!==area?.townKey)held.set(day,null);
      }
      function areasFor(person){
        const held=surveyAreas.get(person);
        return Array.isArray(held)?[held]:held||[];
      }
      const s = new Map(),
        d = new Map(),
        l = new Map(),
        c = new WeakMap(),
        p = new WeakMap(),
        u = [],
        y = [],
        f = g();
      function v(e, n, t) {
        if (!n) return;
        let a = e.get(n);
        if(a)a.push(t);
        else e.set(n,[t]);
      }
      let paired=false,partial=false,merged=false,otherDates=false;
      for (let n = 0; n < e.master.length; n++) {
        if(!(++step%192))yield;
        const t = e.master[n],
          a = o(t.sap || t.SAP),
          i = o(t.nid || t.nationalId || t["الرقم القومي"]),
          c = a || i ? a + "|" + i : "row:" + n;
        if(a && i)paired=true;
        else if(a || i)partial=true;
        let p = l.get(c);
        (p || ((p = { ...t, sap: a, nid: i, surveyDates: new Set() }), l.set(c, p), v(s, a, p), v(d, i, p)),
          !p.workplace && t.workplace && (p.workplace = t.workplace));
        const rawDate=t.date || t["تاريخ الاستبيان"] || t["التاريخ"] || t.surveyDate || t.survey_date;
        if(!dateCache.has(rawDate))dateCache.set(rawDate,r(rawDate));
        const u=dateCache.get(rawDate);
        if(u && u <= f && ("function" != typeof window.done || (window.OPMRewind?.surveyDone(t)??window.done(t)))){
          p.surveyDates.add(u);
          if(!yearlySurvey || !u.startsWith("2027-"))otherDates=true;
          if(yearlySurvey && u.startsWith("2027-")){
            const status=[t.operatingStatus,t["موقف التشغيل"],t.empStatus].find(value=>String(value??"").trim());
            if(statusCache.has(status)){rememberArea(p,u,statusCache.get(status));continue;}
            let area=operatingArea27(status);
            if(!area&&status){
              // Apply recognized geographic aliases to this status only.
              const source={empStatus:status,workplace:status};
              const region=window.__regionOf?.(source),town=window.__townOf?.(source);
              if(region==="قويسنا"||region==="بنها_قليوب")area={region,
                townKey:town==="banha"?"بنها":town==="qalyoub"?"قليوب":""};
              else if(region==="other"||region==="باقي_المواقع")area={region:"باقي_المواقع",townKey:""};
            }
            statusCache.set(status,area);rememberArea(p,u,area);
          }
        }
      }
      // A partial identity can merge only into a complete one. The first
      // indexes already have the right order if nothing was removed.
      if(paired && partial) for (const [e, n] of l) {
        if(!(++step%192))yield;
        const t =
          n.sap && !n.nid
            ? (s.get(n.sap) || []).filter((e) => e.nid)
            : n.nid && !n.sap
              ? (d.get(n.nid) || []).filter((e) => e.sap)
              : [];
        if (1 === t.length) {
          const a = t[0];
          for(const [date,area] of areasFor(n))rememberArea(a,date,area);
          merged=true;
          for (const e of n.surveyDates) a.surveyDates.add(e);
          (a.workplace || (a.workplace = n.workplace), l.delete(e));
        }
      }
      if(merged){
        s.clear();d.clear();
        for (const e of l.values()) {v(s, e.sap, e);v(d, e.nid, e);if(!(++step%384))yield;}
      }
      const $ = new Map(),
        k = new Map(),
        _ = new Map();
      if (e.referenceReady)
        for (let n = 0; n < e.reference.length; n++) {
        if(!(++step%192))yield;
          const t = e.reference[n],
            a = o(t.sap || t.SAP),
            i = o(t.nid || t.nationalId),
            r = a ? "s:" + a : i ? "n:" + i : "row:" + n,
            s = _.get(r);
          s ? s.nid && i && s.nid !== i && (s.identityConflict = !0) : _.set(r, { ...t, sap: a, nid: i });
        }
      for (const e of _.values()) {v($, e.sap, e);v(k, e.nid, e);if(!(++step%384))yield;}
      function x(e, t = "oncology") {
        const i = "reference" === t,
          r = i ? p : c,
          l = i ? $ : s,
          u = i ? k : d;
        if (r.has(e)) return r.get(e);
        const g = o(e.sap || e.SAP),
          b = o(e.nid || e.nationalId),
          h = (g && l.get(g)) || [],
          y = (b && u.get(b)) || [],
          rows = g ? h : y,
          f = rows.length===1 && rows[0]===e ? rows : rows.filter((e) => !((g && e.sap !== g) || (b && e.nid && e.nid !== b))),
          v = 1 === f.length ? f[0] : null,
          m =
            h.some((e) => e.identityConflict) ||
            (g && b && (h.some((e) => e.nid && e.nid !== b) || y.some((e) => e.sap && e.sap !== g))),
          w = v && v !== e && !m ? { ...v, ...Object.fromEntries(Object.entries(e).filter(([, e]) => "" !== e && null != e)) } : e,
          _ = a(w.workplace || w.workPlace || w["موقع العمل"]),
          x = a(w.empStatus);
        let E = _ || ("emp" === window.__regionBasis && x) ? window.__regionOf(w) : "unknown";
        ("other" === E && (E = "باقي_المواقع"), n.includes(E) || (E = "unknown"));
        const C = {
          region: E,
          town: !window.__singleTown?.() || "بنها_قليوب" !== E || !1 !== window.__townMatches?.(w),
          person: w,
          linked: !!v,
          conflict: !!m,
        };
        return (r.set(e, C), C);
      }
      function E(e, n, t, a, i = {}) {
        const o = r(t);
        if (!o || o > f) return;
        const s = x(
          n,
          ["periodic", "initiative", "periodicBooking", "repeat", "otherBooking", "initiativeBooking"].includes(e)
            ? "reference"
            : "oncology",
        );
        s.town &&
          (u.push({
            kind: e,
            region: s.region,
            date: o,
            key: a,
            personKey: window.__opmPersonKey?.(n) || "",
            inWorkforce: s.linked,
            ...i,
          }),
          y.push({ date: o, region: i.region || s.region }));
      }
      const C=new Map(), surveys27=[], duplicates=new Map(), R=[], T=[];
      for(const [identity,person] of l){
        if(!(++step%192))yield;
        const link=x(person);
        const key=person.sap?"s:"+person.sap:person.nid?"n:"+person.nid:identity;
        const unique=person.sap ? s.get(person.sap).length===1 : !person.nid || d.get(person.nid).length===1;
        for(const [date,area] of areasFor(person)){
          const id=unique?null:key+"|"+date, old=id && duplicates.get(id);
          if(!old){
            const item={date,key,area,n:person,link:link.linked};
            surveys27.push(item);
            if(id)duplicates.set(id,item);
          } else if(old.area?.region!==area?.region || old.area?.townKey!==area?.townKey ||
              (old.n.nid && person.nid && old.n.nid!==person.nid))old.area=null;
        }
        if(!link.town)continue;
        const prior=!unique && C.get(key);
        if(prior){
          if(prior.row.region!==link.region || (prior.nid && person.nid && prior.nid!==person.nid))prior.row.region="unknown";
          if(otherDates)prior.people.push(person);
        } else {
          const row={key,region:link.region};
          T.push(row);
          if(!unique || otherDates)C.set(key,{row,nid:person.nid,people:otherDates?[person]:null});
        }
      }
      for(const [key,row] of _){
        const item=x(row,"reference");
        if(row.sap&&!row.identityConflict)peopleBySap.set(row.sap,row);
        if(item.town)R.push({key,...item});
        if(!(++step%192))yield;
      }
      if(otherDates)for (const {row,people} of C.values()){
        for (const n of people)for(const t of n.surveyDates)if(!yearlySurvey||!t.startsWith("2027-"))E("surveys",n,t,row.key,{region:row.region});
        if(!(++step%192))yield;
      }
      for(const {date,key,area,n,link} of surveys27.values()){
        if(!(++step%192))yield;
        const region=area?.region||"unknown";
        if(window.__singleTown?.()&&region==="بنها_قليوب"){
          const city=area.townKey==="بنها"?"banha":area.townKey==="قليوب"?"qalyoub":"";
          if(!city||window.__banhaQalyoubSubFilter!==city)continue;
        }
        u.push({kind:"surveys",date,key,region,personKey:window.__opmPersonKey?.(n)||"",inWorkforce:link});
        y.push({date,region});
      }
      const S = e.sources;
      for (const e of ["periodic", "initiative"]) {
        for (const [n, t] of S[e]?.dateCounts || []) for (const a of t) {const sap=o(a);E(e,peopleBySap.get(sap)||{sap},n,sap);if(!(++step%192))yield;}
        if(usingYear)continue;
        if ("periodic" === e)
          for (const [e, n] of S.periodic?.bookingProtocolDates || [])
            for (const t of ["periodic", "repeat", "other"])
              for (const i of n[t] || []) {
        if(!(++step%192))yield;
                const n = o(a(i).replace(/^s:/, ""));
                E("periodic" === t ? "periodicBooking" : "repeat" === t ? "repeat" : "otherBooking", { sap: n }, e, n + "|" + e);
              }
        else
          for (const [e, n] of S.initiative?.bookingDateCounts || [])
            for (const t of n) {
        if(!(++step%192))yield;
              const n = o(a(t).replace(/^s:/, ""));
              E("initiativeBooking", { sap: n }, e, n + "|" + e);
            }
      }
      const M = (n) => e.headers.findIndex((e) => n.some((n) => i(n) === i(e))),
        L = M(["sap", "الساب"]),
        D = M(["الرقم القومي", "nationalId", "nid"]),
        P = M(["التاريخ", "date", "تاريخ الزيارة", "تاريخ الكشف"]),
        F = M(["الموقع", "موقع العمل", "مكان العمل", "workplace"]),
        O = M(["اليوزر", "user"]);
      const chronRows=e.chron;
      for(const [n,e] of chronRows.entries()){
        if(!(++step%192))yield;
        const t = { sap: e[L], nid: e[D], workplace: e[F] || e[O] };
        E("chronic", t, e[P], (o(t.sap) || o(t.nid) || "row:" + n) + "|" + r(e[P]));
      }
      const A = new Map(),
        B = new Map(),
        j = new Set();
      for (const item of e.snapshot?.events || []) {
        if(!(++step%192))yield;
        if(item.stage==="done" || item.stage==="drawn")j.add([item.type,o(item.sap),o(item.nid),r(item.date)].join("|"));
      }
      for (const n of e.snapshot?.events || []) {
        if(!(++step%192))yield;
        const e = [n.type, o(n.sap), o(n.nid), r(n.date)].join("|");
        if (["done", "drawn"].includes(n.stage) || j.has(e)) continue;
        const t = "refused" === n.stage ? B : A;
        (t.get(e) && "started" !== n.stage) || t.set(e, n);
      }
      for (const [e, n] of A) {E("started" === n.stage ? "started" : "tubes", n, n.date, e);if(!(++step%192))yield;}
      for (const [e, n] of B) {E("refused", n, n.date, e);if(!(++step%192))yield;}
      const q = new Map();
      for (const n of e.snapshot?.labs || []) {
        if(!(++step%192))yield;
        const e = [n.type, o(n.sap), o(n.nid), n.date].join("|") + (o(n.sap) || o(n.nid) ? "" : "|row:" + n.index),
          t = !!window.__opmLabExecutive.hasApprovedResult(n);
        (q.get(e) && !t) || q.set(e, { lab: n, approved: t });
      }
      for (const [e, { lab: n, approved: t }] of q){
        if(!(++step%192))yield;
        E("lab", n.raw ? { ...n.raw, sap: n.sap, nid: n.nid } : n, n.date, e, { type: n.type, approved: t });
      }
      const I = {
        reference: e.referenceReady,
        master: e.master.length > 0,
        periodic: !!S.periodic?.ready,
        initiative: !!S.initiative?.ready,
        chronic: !!window.chronicIsLoaded?.(),
        ours: !!e.snapshot,
        lab: !!e.snapshot,
      };
      return {
          sig: t,
          input: e,
          population: T,
          referencePopulation: R,
          events: u,
          dates: y,
          ready: I,
          resolve: x,
          resolveExcelRow: function (e) {
            const n = operatingArea27(e.operatingStatus || e["موقف التشغيل"]);
            if (n) {
              const e = window.__singleTown?.();
              let t = !0;
              if (e && "بنها_قليوب" === n.region && n.townKey) {
                const a = i(window.__banhaQalyoubSubFilter || e);
                a.includes("بنه") ? (t = "بنها" === n.townKey) : a.includes("قليو") && (t = "قليوب" === n.townKey);
              }
              return { region: n.region, town: t, fromOperatingStatus: !0 };
            }
            return x(e);
          },
          reports: new Map(),
        };
    }
    function k(n = e("dailyOpRegion")?.value || "all") {
      return $()
        .dates.filter((e) => "all" === n || e.region === n)
        .reduce((e, n) => (n.date > e ? n.date : e), "");
    }
    const _ = [
      "referencePopulation",
      "population",
      "surveys",
      "surveyCumulative",
      "periodic",
      "periodicCumulative",
      "periodicBooking",
      "repeat",
      "periodicTotal",
      "otherBooking",
      "initiative",
      "initiativeCumulative",
      "initiativeBooking",
      "chronic",
      "ours",
      "oursFit",
      "oursPsa",
      "tubes",
      "started",
      "refused",
      "lab",
      "labFit",
      "labPsa",
      "approved",
      "pending",
      "matched",
      "matchedApproved",
      "matchedPending",
      "missing",
      "conflicts",
    ];
    function x(e, t) {
      const raw=$(),a=window.OPMYearReview&&document.documentElement.dataset.elAuthRole==="admin"?window.OPMYearReview.adapt(raw):raw,
        i = t || g(),
        r = e || "0000-01-01",
        s = r + "|" + i;
      if (a.reports.has(s)) return a.reports.get(s);
      const d = (e) => e >= r && e <= i,
        l = Object.fromEntries(n.map((e) => [e, Object.fromEntries(_.map((e) => [e, new Set()]))]));
      for (const e of a.population) l[e.region].population.add(e.key);
      for (const e of a.referencePopulation) l[e.region].referencePopulation.add(e.key);
      for (const e of a.events) {
        const n = l[e.region];
        (e.date <= i &&
          ("surveys" === e.kind || (e.inWorkforce && ["periodic", "initiative"].includes(e.kind))) &&
          n["surveys" === e.kind ? "surveyCumulative" : e.kind + "Cumulative"].add(e.key),
          d(e.date) &&
            (n[e.kind]?.add(e.key),
            "lab" === e.kind &&
              (n["FIT" === e.type ? "labFit" : "labPsa"].add(e.key), n[e.approved ? "approved" : "pending"].add(e.key))));
      }
      const c = a.annual?a.annualRows:window.__opmLabExecutive?.compare(r, i) || [];
      for (const e of c) {
        const n = e.excel;
        if (!n || !d(n.doneDate || n.date)) continue;
        const t = a.resolveExcelRow(n);
        if (!t.town) continue;
        const i = l[t.region],
          r = [n.type, o(n.sap), o(n.nid), n.doneDate || n.date].join("|");
        (i.ours.add(r), i["FIT" === n.type ? "oursFit" : "oursPsa"].add(r), e.identityWarning && i.conflicts.add(r));
        if (e.lab) {
          i.matched.add(r);
          i.missing.delete(r);
          if (window.__opmLabExecutive.hasApprovedResult(e.lab)) {
            i.matchedApproved.add(r);
            i.matchedPending.delete(r);
          } else if (!i.matchedApproved.has(r)) i.matchedPending.add(r);
        } else if (!i.matched.has(r)) i.missing.add(r);
      }
      const p = Object.fromEntries(n.map((e) => [e, new Map()]));
      for (const e of a.events)
        if ("lab" === e.kind && d(e.date)) {
          const n =
              String(e.key || "")
                .split("|")
                .slice(1, 3)
                .join("|") || String(e.key || ""),
            t = p[e.region];
          let a = t.get(n);
          (a || t.set(n, (a = new Set())), ("FIT" !== e.type && "PSA" !== e.type) || a.add(e.type));
        }
      const u = Object.fromEntries(n.map((e) => [e, new Map()]));
      for (const e of c) {
        const n = e.excel;
        if (!n || !d(n.doneDate || n.date)) continue;
        const t = a.resolveExcelRow(n);
        if (!t.town) continue;
        const i = o(n.sap) || o(n.nid);
        if (!i) continue;
        const r = u[t.region];
        let s = r.get(i);
        (s || r.set(i, (s = new Set())), ("FIT" !== n.type && "PSA" !== n.type) || s.add(n.type));
      }
      const b = {};
      for (const e of n) {
        b[e] = Object.fromEntries(_.map((n) => [n, l[e][n].size]));
        let n = 0,
          t = 0;
        for (const t of p[e].values()) t.has("FIT") && t.has("PSA") && n++;
        for (const n of u[e].values()) n.has("FIT") && n.has("PSA") && t++;
        ((b[e].labBoth = n), (b[e].oursBoth = t));
      }
      ((b.all = Object.fromEntries(_.map((e) => [e, n.reduce((n, t) => n + b[t][e], 0)]))),
        (b.all.labBoth = n.reduce((e, n) => e + (b[n].labBoth || 0), 0)),
        (b.all.oursBoth = n.reduce((e, n) => e + (b[n].oursBoth || 0), 0)));
      for(const [area,row] of Object.entries(b)){
        row.labs=row.lab;row.fit=row.labFit;row.psa=row.labPsa;
        row.periodicTotal=null;
        if(a.clinicPeriod)Object.assign(row,a.clinicPeriod(r,i,area));
        if(a.annual)row.initiativeBooking=a.initiativePeriod(r,i,area);
      }
      const h = { regions: b, ready: a.ready, input: a.input, from: e, to: t };
      return (a.reports.size >= 40 && a.reports.delete(a.reports.keys().next().value), a.reports.set(s, h), h);
    }
    function E(e, t) {
      return "all" === t ? n.filter((n) => "unknown" !== n || _.some((t) => e.regions[n][t])) : [t];
    }
    const C = {
        bars: '<path d="M3 19V5m0 14h18M7 15v-4m5 4V7m5 8v-5"/>',
        survey: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 8h6m-6 4h6m-6 4h4"/>',
        calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 2 2 5-5"/>',
        shield: '<path d="M12 22s7-3 7-9V6l-7-3-7 3v7c0 6 7 9 7 9Z"/><path d="M9 12h6m-3-3v6"/>',
        lab: '<path d="M9 3h6m-5 0v7l-5 8a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-8V3m-6 12h8"/>',
        chronic:
          '<path d="M12 21s-7-4.35-9.2-8.4C1.2 9.6 2.8 6 6.4 6c2.1 0 3.6 1.1 4.6 2.5C12 7.1 13.5 6 15.6 6c3.6 0 5.2 3.6 3.6 6.6C17 16.65 12 21 12 21Z"/><path d="M8.5 12h2l1.2-2.2 1.6 4.4 1.2-2.2h1.5"/>',
        coverage: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5V12l6.05 6.05"/>',
        sample: '<path d="M8 3h8m-7 0v13a3 3 0 0 0 6 0V3m-6 8h6"/>',
        followup: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="m8 13 2 2 6-6M10 4V2h4v2"/>',
        trend: '<path d="M3 17l6-6 4 4 7-8"/><path d="M15 7h5v5"/>',
        table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18M9 4v16"/>',
        print:
          '<path d="M6 9V4h12v5M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="6" rx="1"/>',
      },
      R = [
        {
          key: "surveys",
          title: "الاستبيانات المنفّذة",
          icon: "survey",
          source: "master",
          field: "surveys",
          secondary: "population",
          secondaryLabel: "عمالة الأورام",
          badge: (e, n) => (e.ready.master ? "تغطية " + c(e.regions[n].surveyCumulative, e.regions[n].population) : ""),
        },
        {
          key: "periodic",
          title: "كشف العيادة",
          icon: "calendar",
          source: "periodic",
          field: "periodicTotal",
          secondary: "periodic",
          secondaryLabel: "الدوري المنفّذ",

          badge: (e, n) => (e.ready.periodic ? `دوري ${d(e.regions[n].periodicBooking)} • تردد ${d(e.regions[n].repeat)}` : ""),
        },
        {
          key: "initiative",
          title: "حجز المبادرة",
          icon: "shield",
          source: "initiative",
          field: "initiativeBooking",
          secondary: "initiative",
          secondaryLabel: "مسجّلون بالمبادرة",
          badge: (e, n) =>
            e.ready.initiative && e.ready.reference
              ? "تغطية " + c(e.regions[n].initiativeCumulative, e.regions[n].referencePopulation)
              : "",
        },
        {
          key: "lab",
          title: "تسجيلات المعمل",
          icon: "lab",
          source: "lab",
          field: "lab",
          parts: [
            ["approved", "نتائج معتمدة", "primary"],
            ["pending", "دون نتيجة معتمدة", "waiting"],
          ],
          badge: (e, n) => (e.ready.lab ? "اعتماد " + c(e.regions[n].approved, e.regions[n].lab) : ""),
        },
        {
          key: "chronic",
          title: "الأمراض المزمنة",
          icon: "chronic",
          source: "chronic",
          field: "chronic",
          badge: (e, n) => {
            if (!e.ready.chronic) return "";
            const t = e.regions.all.chronic;
            return "all" === n ? "زيارات الفترة" : t ? "حصة " + c(e.regions[n].chronic, t) : "زيارات الفترة";
          },
        },
      ];
    let T = R[0],
      S = "",
      M = "";
    const L = (e) => ("all" === e ? "جميع المناطق" : t[e] || e);
    function D(e) {
      return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${C[e] || ""}</svg>`;
    }
    function P(e, n, t, a) {
      return e.ready[a] ? e.regions[n][t] : null;
    }
    function F(e, n) {
      const t = T,
        a = E(e, "all");
      "all" === n || a.includes(n) || a.push(n);
      const i = e.regions.all[t.field];
      a.sort((n, a) => e.regions[a][t.field] - e.regions[n][t.field]);
      const o = Math.max(1, ...a.map((n) => e.regions[n][t.field])),
        r = e.ready[t.source]
          ? `<div class="regional-area-chart" role="group" aria-label="${t.title} حسب المنطقة">\n          ${a
              .map((a, r) =>
                (function (e, n, t, a, i, o, r) {
                  const l = e.regions[n],
                    p = l[t.field],
                    u = t.parts || [[t.field, t.title, "primary"]],
                    g = t.parts ? u.map(([e, n]) => n + " " + d(l[e])) : [],
                    b = o && p!=null ? c(p, o) : "",
                    h = [L(n), t.title + " " + d(p), ...(b ? [b + " من الإجمالي"] : []), ...g].join("، ");
                  return `<button type="button" class="regional-area" data-ex-region="${n}" data-ex-chart="${t.key}"\n      aria-pressed="${a === n}" aria-label="${s(h)}" title="${s(h)}" aria-controls="regionalComparison regionalDecision regionalBreakdown regionalMatrixCard">\n      <span class="regional-area-name"><em class="regional-rank" aria-hidden="true">${r}</em>${s(L(n))}</span>\n      <span class="regional-area-measure"><strong><bdi>${d(p)}</bdi></strong>${b ? `<small title="الحصة من الإجمالي"><bdi>${b}</bdi></small>` : ""}</span>\n      <span class="regional-area-track" aria-hidden="true">${u.map(([e, , n]) => (l[e] > 0 ? `<i class="regional-tone-${n}" style="--rg-fill:${(100 * l[e]) / i}%"></i>` : "")).join("")}</span>\n    </button>`;
                })(e, a, t, n, o, i, r + 1),
              )
              .join("")}\n        </div>`
          : '<p class="regional-empty">بيانات المؤشر غير متاحة الآن</p>',
        l =
          t.parts && e.ready[t.source]
            ? `<div class="regional-chart-key">${t.parts.map(([, e, n]) => `<span class="regional-tone-${n}"><i aria-hidden="true"></i>${e}</span>`).join("")}</div>`
            : "";
      return `<section id="regional-chart" class="regional-card regional-focus" aria-labelledby="regionalChartTitle">\n      <header class="regional-card-head">\n        <div><span class="regional-icon">${D("bars")}</span><h2 id="regionalChartTitle">مقارنة المناطق</h2></div>\n        <span class="regional-context">${t.title}</span>\n      </header>\n      ${r}${l}\n    </section>`;
    }
    function O(e, n) {
      const t = T,
        {
          days: a,
          singleDayMode: i,
          activeDate: o,
        } = (function (e, n, t) {
          const raw=$(),a=window.OPMYearReview&&document.documentElement.dataset.elAuthRole==="admin"?window.OPMYearReview.adapt(raw):raw;
          if (!e.ready[t.source]) return { days: [], singleDayMode: !1 };
          const i = e.from || "",
            o = e.to || g(),
            r = !(!i || !o || i !== o),
            s =
              "surveys" === t.key
                ? (e) => "surveys" === e.kind
                : "periodic" === t.key
                  ? (e) => "periodicBooking" === e.kind || "repeat" === e.kind
                  : "initiative" === t.key
                    ? (e) => "initiativeBooking" === e.kind
                    : "lab" === t.key
                      ? (e) => "lab" === e.kind
                      : (e) => "chronic" === e.kind,
            d = new Map();
          if(t.key==="periodic"||t.key==="initiative"){
            const days=new Set();
            if(t.key==="periodic"){
              for(const row of a.clinic?.rows||[])days.add(row.day);
            }else{
              for(const row of a.events)if(row.kind==="initiativeBooking")days.add(row.date);
            }
            const points=[];
            for(const date of Array.from(days).sort()){
              if(date>o||(!r&&i&&date<i))continue;
              const count=t.key==="periodic"?a.clinicPeriod?.(date,date,n)?.periodicTotal:a.initiativePeriod?.(date,date,n);
              if(count!=null)points.push({date,count});
            }
            return {days:points.slice(r?-10:-18),singleDayMode:r,activeDate:r?o:""};
          }
          for (const e of a.events) {
            if ("all" !== n && e.region !== n) continue;
            if (!s(e)) continue;
            if (e.date > o) continue;
            if (!r && i && e.date < i) continue;
            let t = d.get(e.date);
            (t || d.set(e.date, (t = new Set())), t.add(e.key));
          }
          let l = [...d.entries()].map(([e, n]) => ({ date: e, count: n.size })).sort((e, n) => e.date.localeCompare(n.date));
          return (
            r ? (l = l.slice(-10)) : l.length > 18 && (l = l.slice(-18)),
            { days: l, singleDayMode: r, activeDate: r ? o : "" }
          );
        })(e, n, t);
      if (!e.ready[t.source])
        return `<section id="regionalTrendCard" class="regional-card regional-trend-card" aria-labelledby="regionalTrendTitle">\n        <header class="regional-card-head">\n          <div><span class="regional-icon">${D("trend")}</span><h2 id="regionalTrendTitle">التطور اليومي للأداء</h2></div>\n          <span class="regional-context">${t.title}</span>\n        </header>\n        <p class="regional-empty">بيانات التطور اليومي غير متاحة الآن</p>\n      </section>`;
      if (!a.length)
        return `<section id="regionalTrendCard" class="regional-card regional-trend-card" aria-labelledby="regionalTrendTitle">\n        <header class="regional-card-head">\n          <div><span class="regional-icon">${D("trend")}</span><h2 id="regionalTrendTitle">التطور اليومي للأداء</h2></div>\n          <span class="regional-context">${t.title}</span>\n        </header>\n        <p class="regional-empty">لا توجد تسجيلات يومية لهذا المؤشر في الفترة المختارة</p>\n      </section>`;
      const r = Math.max(1, ...a.map((e) => e.count)),
        s = a.reduce((e, n) => e + n.count, 0),
        l = Math.round(s / a.length),
        c = a.reduce((e, n) => (n.count > e.count ? n : e), a[0]),
        b = i ? `آخر ${a.length} أيام عمل نشطة` : `${a.length} يوم عمل في الفترة`;
      return `<section id="regionalTrendCard" class="regional-card regional-trend-card" aria-labelledby="regionalTrendTitle">\n      <header class="regional-card-head">\n        <div><span class="regional-icon">${D("trend")}</span><h2 id="regionalTrendTitle">التطور اليومي للأداء</h2></div>\n        <div class="regional-trend-meta">\n          <span class="regional-context">${t.title} • ${b}</span>\n          <span class="regional-trend-stat">المتوسط اليومي: <strong><bdi>${d(l)}</bdi></strong></span>\n          <span class="regional-trend-stat">أعلى يوم: <strong><bdi>${d(c.count)}</bdi></strong> <small>(${u(c.date)})</small></span>\n        </div>\n      </header>\n      <div class="regional-trend-bars" role="group" aria-label="التطور اليومي لمؤشر ${t.title}">\n        ${a
        .map((e) => {
          const n = Math.max(6, Math.round((e.count / r) * 100));
          return `<button type="button" class="regional-trend-col${o && e.date === o ? " is-active" : ""}${e.date === c.date && a.length > 1 ? " is-peak" : ""}"\n            data-ex-day="${e.date}" title="${p(e.date)}: ${d(e.count)} — اضغط لعرض هذا اليوم" aria-label="${p(e.date)}: ${d(e.count)}">\n            <span class="regional-trend-val"><bdi>${d(e.count)}</bdi></span>\n            <span class="regional-trend-bar-wrap" aria-hidden="true"><i style="height:${n}%"></i></span>\n            <span class="regional-trend-date"><bdi>${u(e.date)}</bdi></span>\n          </button>`;
        })
        .join("")}\n      </div>\n    </section>`;
    }
    function A(e, n) {
      return (
        (function (e, n) {
          return `<div class="regional-metric-tabs" role="group" aria-label="مؤشر مقارنة المناطق">${R.map((t) => {
            const a = P(e, n, t.field, t.source),
              i = t.secondary ? P(e, n, t.secondary, t.source) : null,
              o = t.badge ? t.badge(e, n) : "";
            return `<button type="button" class="regional-metric-tab" data-ex-metric="${t.key}"\n        aria-pressed="${T === t}" aria-controls="regional-chart regionalTrendCard">\n        <span class="regional-metric-label"><span class="regional-icon">${D(t.icon)}</span><span>${t.title}</span></span>\n        <strong><bdi>${d(a)}</bdi></strong>\n        <span class="regional-metric-foot">\n          ${null === i ? "" : `<small>${t.secondaryLabel} <bdi>${d(i)}</bdi></small>`}\n          ${o ? `<span class="regional-metric-pill">${s(o)}</span>` : ""}\n        </span>\n      </button>`;
          }).join("")}</div>`;
        })(e, n) +
        `<div class="regional-main-charts">${F(e, n)}${(function (e, n) {
          const t = e.ready.lab,
            { lab: a, approved: i, pending: o, labFit: r, labPsa: l } = e.regions[n],
            p = t
              ? `<div class="regional-result-plot">\n      <figure class="regional-result-ring" style="--rg-angle:${a ? (i / a) * 360 : 0}deg" data-empty="${!a}">\n        <figcaption><strong><bdi>${c(i, a)}</bdi></strong><span>نسبة اعتماد النتائج</span></figcaption>\n      </figure>\n      <div class="regional-result-side">\n        <dl class="regional-result-key">\n          <div><dt><i class="regional-tone-primary"></i>نتائج معتمدة</dt><dd><bdi>${d(i)}</bdi></dd></div>\n          <div><dt><i class="regional-tone-waiting"></i>دون نتيجة معتمدة</dt><dd><bdi>${d(o)}</bdi></dd></div>\n          <div class="regional-result-total"><dt>إجمالي التسجيلات</dt><dd><bdi>${d(a)}</bdi></dd></div>\n        </dl>\n        <div class="regional-sample-types">\n          <span><bdi>FIT</bdi> <strong><bdi>${d(r)}</bdi></strong></span>\n          <span><bdi>PSA</bdi> <strong><bdi>${d(l)}</bdi></strong></span>\n        </div>\n      </div>\n    </div>`
              : '<p class="regional-empty">بيانات المعمل غير متاحة الآن</p>';
          return `<section id="regionalLabResults" class="regional-card regional-lab-results" aria-labelledby="regionalLabResultsTitle">\n      <header class="regional-card-head">\n        <div><span class="regional-icon">${D("lab")}</span><h2 id="regionalLabResultsTitle">نتائج المعمل</h2></div>\n        <span class="regional-context">${s(L(n))}</span>\n      </header>\n      ${p}\n    </section>`;
        })(e, n)}</div>` +
        O(e, n)
      );
    }
    let lastExecutiveView,job27=null;
    const active27=()=>document.body.dataset.activeTab==="regionalDaily" &&
      document.body.dataset.activeInitiative!=="chronic" && document.body.dataset.checkupsOpen!=="1" && !!window.opmClinicalScope27();
    function setComputing(on) {
      const panel=e("dailyRegionalOperationsPanel");
      if(!panel)return;
      if(on){
        panel.setAttribute("aria-busy","true");
        e("regionalFilterNotice").hidden=false;
        e("dailyRegionalSourceState").textContent="جارٍ تحديث التقرير من المصادر…";
      }else panel.removeAttribute("aria-busy");
      for(const id of ["ex143Print","ex143Export"])if(e(id))e(id).disabled=on;
    }
    function stopExecutive(){
      job27=null;setComputing(false);
    }
    let waiting=0;
    function B() {
      if (!e("dailyRegionalOperationsPanel") || !active27()){stopExecutive();return;}
      const input=executiveInputs();
      // Coalesce the first annual/reference arrivals. On a slow source
      // allow a partial view without ever reporting availability prematurely.
      if(!b && v && !input.e.sources?.loaded && waiting!==-1){
        if(!waiting)waiting=setTimeout(()=>{waiting=-1;q();},460);
        return;
      }
      if(waiting>0){clearTimeout(waiting);waiting=0;}
      if (sameInput(b?.sig,input.t)){
        stopExecutive();
        return paintExecutive();
      }
      if (sameInput(job27?.input.t,input.t))return;
      const next={input};
      job27=next;
      lastExecutiveView=null;
      setComputing(true);
      const live=()=>job27===next && active27();
      const compute=async()=>{
        const it=buildExecutive(input);
        let tick=performance.now(),turn=0;
        while(live()){
          const step=it.next();
          if(step.done){
            if(!sameInput(input.t,executiveInputs().t)){stopExecutive();q();return;}
            b=step.value;
            stopExecutive();
            paintExecutive();
            return;
          }
          if(performance.now()-tick>=8){
            // Yield at task boundaries. Drop a superseded generation without
            // publishing partial counts or foreign region data.
            if(++turn%3&&globalThis.scheduler?.yield)await scheduler.yield();
            else await new Promise(resolve=>setTimeout(resolve,0));
            tick=performance.now();
          }
        }
        if(job27===next)stopExecutive();
      };
      setTimeout(()=>compute().catch(error=>{
        if(job27!==next)return;
        stopExecutive();console.error("Executive calculation",error);
        e("regionalFilterNotice").hidden=false;
        e("dailyRegionalSourceState").textContent="تعذّر تحديث التقرير. راجع المصادر ثم حدّث الصفحة.";
      }),0);
    }
    function paintExecutive() {
      if(!active27())return;
      const n = e("dailyOpRegion").value || "all",
        t = e("dailyOpDateFrom"),
        a = e("dailyOpDateTo");
      (f && (t.value = a.value = window.__opmDailyLastDay?.(n,window.__opmExecutive.facts()) || k(n) || ("all" === n ? "" : k("all"))),
        t.value && a.value && t.value > a.value && ([t.value, a.value] = [a.value, t.value]));
      if(window.__opmComparing?.(n)){
        const raw=window.__opmExecutive.readyFacts();
        if(!raw)return;
        // Do not allocate the hidden overview's population sets, SVG charts
        // and historic table for each change to the operational date range.
        const adapted=window.OPMYearReview?.adapt(raw)||raw;
        const state=adapted.input.sources;
        const msg=state.cached||state.error?"آخر قراءة متاحة من المصدر":!state.loaded?"جارٍ تحديث بيانات الخدمات…":"";
        e("dailyRegionalOperationsPanel").dataset.dailyReview="compare";
        e("regionalFilterNotice").hidden=!(msg||f&&!t.value);
        e("dailyRegionalLastDay").textContent=f&&!t.value?"لا يوجد يوم عمل مسجّل":"";
        e("dailyRegionalSourceState").textContent=msg;
        lastExecutiveView=null;
        window.__dailyRegionalSummary=null;
        window.__opmExecutiveReport={from:t.value,to:a.value,ready:adapted.ready,scope:n,input:adapted.input};
        document.dispatchEvent(new CustomEvent("opmExecutiveReportRendered",{detail:{scope:n}}));
        return;
      }
      const i = x(t.value, a.value),
        { regions: o, ready: r, input: u } = i,
        b = o[n],
        h = (e, t) => P(i, n, e, t),
        y =
          !!(u.sources.cached || u.sources.error || (u.snapshot?.info && !u.snapshot.info.fresh)) ||
          [...(window.__opmGatewayRequests?.values() || [])].some(
            (e) =>
              !e.retired &&
              (!e.endpoint || e.endpoint === window.OPM_GATEWAY_URL) &&
              ["checkup", "reference", "lab", "labRefs", "chronic"].includes(e.source) &&
              (e.stale || e.checkFailed),
          ),
        v = f && !t.value ? "لا يوجد يوم عمل مسجّل" : "",
        m = Object.values(r).every(Boolean) ? (y ? "يُعرض آخر تحديث متاح" : "") : "بعض المصادر قيد التحميل أو التحقق";
      const view=[i,n,T,f,v,m,t.value,a.value,window.__opmAuthSid?.()];
      if(lastExecutiveView && view.every((item,k)=>lastExecutiveView[k]===item)) {
        document.dispatchEvent(new CustomEvent("opmExecutiveReportRendered",{detail:{scope:n}}));
        return;
      }
      lastExecutiveView=view;
      ((e("regionalFilterNotice").hidden = !(v || m)),
        e("dailyRegionalLastDay").textContent !== v && (e("dailyRegionalLastDay").textContent = v),
        e("dailyRegionalSourceState").textContent !== m && (e("dailyRegionalSourceState").textContent = m),
        (e("ex143Population").textContent = "حتى " + p(a.value || g())));
      const w = h("referencePopulation", "reference");
      ((e("ex143Coverage").innerHTML = [
        ["الاستبيانات", h("surveyCumulative", "master"), h("population", "master")],
        ["الدوري", h("periodicCumulative", "periodic"), w],
        ["المبادرة", h("initiativeCumulative", "initiative"), w],
      ]
        .map((e) =>
          (function (e, n, t) {
            const a = null !== n && null !== t;
            return `<div class="regional-coverage-row">\n      <div><h3>${e}</h3><strong><bdi>${a ? c(n, t) : "—"}</bdi></strong></div>\n      <span class="regional-bar-track" aria-hidden="true"><i class="regional-bar-part-0" style="--rg-fill:${a ? l(n, t) : 0}%"></i></span>\n      <small>${a ? `<bdi>${d(n)}</bdi> من <bdi>${d(t)}</bdi>` : "البيانات غير متاحة"}</small>\n    </div>`;
          })(...e),
        )
        .join("")),
        (e("ex143MatchRate").textContent = L(n)),
        (e("ex143Journey").innerHTML = (function (e, n) {
          const t = e.regions[n],
            a = e.ready.ours,
            i = 2 * Math.PI * 43,
            o = a ? t.ours : null,
            r = a ? t.matched : null,
            s = a ? t.missing : null,
            p = c(r, o),
            u = ((l(r, o) * i) / 100).toFixed(4);
          return `<figure class="regional-match-ring">\n      <svg viewBox="0 0 108 108" aria-hidden="true">\n        <circle class="regional-ring-track" cx="54" cy="54" r="43" />\n        ${r > 0 ? `<circle class="regional-ring-value" cx="54" cy="54" r="43"\n          stroke-dasharray="${u} ${i}" transform="rotate(-90 54 54)" />` : ""}\n      </svg>\n      <figcaption><strong><bdi>${p}</bdi></strong><span>نسبة المطابقة</span></figcaption>\n    </figure>\n    <div class="regional-match-info">\n      <dl>${[
            ["تسجيلاتنا المؤكّدة", o],
            ["طابقت المعمل", r],
            ["تحتاج تسجيل المعمل", s],
            ["تسليم أنابيب FIT", a ? t.tubes : null],
          ]
            .map(([e, n]) => `<div><dt>${e}</dt><dd><bdi>${d(n)}</bdi></dd></div>`)
            .join(
              "",
            )}</dl>\n      ${a ? `<div class="regional-sample-types">\n        <span><bdi>FIT</bdi> <strong><bdi>${d(t.oursFit)}</bdi></strong></span>\n        <span><bdi>PSA</bdi> <strong><bdi>${d(t.oursPsa)}</bdi></strong></span>\n        ${t.conflicts > 0 ? `<span class="is-conflict">تعارض هوية <strong><bdi>${d(t.conflicts)}</bdi></strong></span>` : ""}\n      </div>` : ""}\n    </div>`;
        })(i, n)));
      const $ = [
        {
          label: "عينات تحتاج تسجيل المعمل",
          amount: h("missing", "ours"),
          tab: "dailyLab",
          hint: "فتح متابعة المعامل",
          severity: "warn",
        },
        {
          label: "نتائج معمل قيد الاعتماد",
          amount: h("pending", "lab"),
          tab: "dailyLab",
          hint: "مراجعة النتائج",
          severity: "warn",
        },
        {
          label: "تعارض هوية في المطابقة",
          amount: h("conflicts", "ours"),
          tab: "dailyLab",
          hint: "فحص التطابق",
          severity: "danger",
        },
        {
          label: "موظفون متبقون للاستبيانات",
          amount: r.master ? Math.max(0, b.population - b.surveyCumulative) : null,
          tab: "survey",
          hint: "فتح الاستبيانات",
          severity: "info",
        },
      ];
      ((e("regionalDecision").innerHTML = $.map((e) => {
        const n = null !== e.amount && e.amount > 0;
        return `<div data-state="${null === e.amount ? "neutral" : n ? e.severity : "ok"}"${n ? ' data-attention="true"' : ""}>\n        <button type="button" class="regional-priority-btn" data-ex-jump="${e.tab}" title="${s(e.hint)}">\n          <div class="regional-priority-copy">\n            <dt>${e.label}</dt>\n            <span class="regional-priority-hint">${0 === e.amount ? "مكتمل بدون متأخرات" : e.hint + " ←"}</span>\n          </div>\n          <dd><bdi>${d(e.amount)}</bdi></dd>\n        </button>\n      </div>`;
      }).join("")),
        (function (n, t) {
          const a = e("regionalResetScope");
          a && (a.hidden = "all" === t);
          const i = e("regionalSummaryScope");
          i && i.textContent !== L(t) && (i.textContent = L(t));
          const o = e("regionalActivePeriod");
          if (o) {
            const e = n.from ? p(n.from) : "",
              t = n.to ? p(n.to) : "",
              a =
                e || t
                  ? e === t
                    ? f
                      ? "آخر يوم عمل: " + e
                      : "يوم: " + e
                    : `${e || "البداية"} — ${t || p(g())}`
                  : "كامل الفترة المسجلة";
            o.textContent !== a && (o.textContent = a);
          }
          const r = e("regionalComparison"),
            s = A(n, t);
          if (S === s) return;
          const d = document.activeElement,
            l = r.contains(d) ? d.closest("[data-ex-metric],[data-ex-region]") : null;
          if (((S = s), (r.innerHTML = s), l)) {
            const { exRegion: n, exMetric: t, exChart: a } = l.dataset;
            (
              [...r.querySelectorAll("[data-ex-metric],[data-ex-region]")].find((e) =>
                t ? e.dataset.exMetric === t : e.dataset.exRegion === n && e.dataset.exChart === a,
              ) || e("dailyOpRegion")
            ).focus({ preventScroll: !0 });
          }
        })(i, n),
        (function (n, t) {
          const a = e("regionalMatrixWrap");
          if (!a) return;
          const i = `<div class="regional-table-scroll">\n      <table class="regional-matrix-table">\n        <thead>\n          <tr>\n            <th>المنطقة</th>\n            <th>عمالة الأورام</th>\n            <th>الاستبيانات</th>\n            <th>تغطية الاستبيان</th>\n            <th>كشف العيادة</th>\n            <th>حجز المبادرة</th>\n            <th>الأمراض المزمنة</th>\n            <th>تسجيلات المعمل</th>\n            <th>مطابقة تسجيلنا</th>\n          </tr>\n        </thead>\n        <tbody>\n          ${[
            ...E(n, "all"),
            "all",
          ]
            .map((e) => {
              const a = n.regions[e],
                i = "all" === e,
                o = !i && t === e,
                r = n.ready.master ? l(a.surveyCumulative, a.population) : 0,
                p = n.ready.lab && a.lab ? c(a.approved, a.lab) : "—",
                u = n.ready.ours && a.ours ? c(a.matched, a.ours) : "—";
              return `<tr class="${i ? "is-total" : "is-region"}${o ? " is-selected" : ""}"${i ? "" : ` data-ex-region="${e}" tabindex="0" role="button" aria-pressed="${o}"`}>\n              <td class="rg-col-name">\n                <strong>${s(i ? "الإجمالي العام" : L(e))}</strong>\n                ${o ? '<span class="rg-active-dot">محدد</span>' : ""}\n              </td>\n              <td><bdi>${d(P(n, e, "population", "master"))}</bdi></td>\n              <td><strong><bdi>${d(P(n, e, "surveys", "master"))}</bdi></strong></td>\n              <td class="rg-col-cov">\n                <div class="rg-mini-bar-wrap">\n                  <span><bdi>${n.ready.master ? c(a.surveyCumulative, a.population) : "—"}</bdi></span>\n                  <i class="rg-mini-track" aria-hidden="true"><b style="width:${r.toFixed(1)}%"></b></i>\n                </div>\n              </td>\n              <td>\n                <strong><bdi>${d(P(n, e, "periodicTotal", "periodic"))}</bdi></strong>\n                ${n.ready.periodic ? `<small class="rg-sub"><bdi>${d(a.periodicBooking)}</bdi> دوري • <bdi>${d(a.repeat)}</bdi> تردد</small>` : ""}\n              </td>\n              <td><strong><bdi>${d(P(n, e, "initiativeBooking", "initiative"))}</bdi></strong></td>\n              <td><strong><bdi>${d(P(n, e, "chronic", "chronic"))}</bdi></strong></td>\n              <td>\n                <strong><bdi>${d(P(n, e, "lab", "lab"))}</bdi></strong>\n                ${n.ready.lab ? `<small class="rg-sub">اعتماد ${p}</small>` : ""}\n              </td>\n              <td>\n                <strong><bdi>${n.ready.ours ? `${d(a.matched)} / ${d(a.ours)}` : "—"}</bdi></strong>\n                ${n.ready.ours ? `<small class="rg-sub${a.missing > 0 ? " is-warn" : " is-ok"}">${a.missing > 0 ? `متبقي ${d(a.missing)}` : `مطابق ${u}`}</small>` : ""}\n              </td>\n            </tr>`;
            })
            .join("")}\n        </tbody>\n      </table>\n    </div>`;
          M !== i && ((M = i), (a.innerHTML = i));
        })(i, n),
        (window.__dailyRegionalSummary = o),
        (window.__opmExecutiveReport = { ...i, scope: n }),
        document.dispatchEvent(new CustomEvent("opmExecutiveReportRendered", { detail: { scope: n } })));
    }
    function j(e, n) {
      const { ready: a, regions: i } = e,
        o = [
          ["population", "master"],
          ["surveys", "master"],
          ["periodic", "periodic"],
          ["periodicBooking", "periodic"],
          ["repeat", "periodic"],
          ["periodicTotal", "periodic"],
          ["initiative", "initiative"],
          ["initiativeBooking", "initiative"],
          ["chronic", "chronic"],
          ["ours", "ours"],
          ["oursFit", "ours"],
          ["oursPsa", "ours"],
          ["lab", "lab"],
          ["approved", "lab"],
          ["pending", "lab"],
          ["matched", "ours"],
          ["missing", "ours"],
          ["referencePopulation", "reference"],
        ];
      return [
        [
          "المنطقة",
          "عمالة الأورام",
          "الاستبيانات في الفترة",
          "الدوري SAP",
          "حجز دوري",
          "تردد",
          "إجمالي الكشف بالعيادة",
          "المبادرة SAP",
          "حجز المبادرة",
          "كشف المزمنة",
          "عيناتنا المؤكدة",
          "FIT عندنا",
          "PSA عندنا",
          "المعمل في الفترة",
          "معتمد",
          "غير معتمد",
          "مطابق لعيناتنا",
          "يحتاج تسجيل المعمل",
          "عمالة الدوري والمبادرة",
          "من",
          "إلى",
        ],
        ...E(e, n)
          .concat("all" === n ? ["all"] : [])
          .map((n) => [t[n], ...o.map(([e, t]) => (a[t] && i[n][e]!=null ? i[n][e] : "غير متاح")), e.from || "بداية البيانات", e.to || g()]),
      ];
    }
    function q() {
      y ||
        ((y = !0),
        requestAnimationFrame(() => {
          ((y = !1), B());
        }));
    }
    function I(n) {
      ((f = "latest" === n), (window.__dailyRegionalFollowLatest = f));
      const t = g(),
        a =
          "month" === n
            ? t.slice(0, 8) + "01"
            : "week" === n
              ? (() => {
                  const e = new Date(t + "T12:00:00Z");
                  return (e.setUTCDate(e.getUTCDate() - ((e.getUTCDay() + 1) % 7)), e.toISOString().slice(0, 10)<"2027-01-01"?"2027-01-01":e.toISOString().slice(0, 10));
                })()
              : "today" === n
                ? t
                : "";
      (f || ((e("dailyOpDateFrom").value = a), (e("dailyOpDateTo").value = "all" === n ? "" : t)),
        document
          .querySelectorAll("[data-daily-preset]")
          .forEach((e) => e.setAttribute("aria-pressed", String(e.dataset.dailyPreset === n))),
        B());
    }
    async function U() {
      if (!v && "regionalDaily" === document.body.dataset.activeTab) {
        v = !0;
        try {
          const e = [];
          (window.__REFERENCE_WORKFORCE_READY__ || e.push(Promise.resolve().then(() => window.loadLookupSheet?.(!1))),
            window.__CHECKUP_EXECUTION_STATE__?.loaded ||
              e.push(Promise.resolve().then(() => window.loadCheckupSourceSheets?.(!1))),
            (window.OPMYearReview && document.documentElement.dataset.elAuthRole==="admin") ||
              window.__opmLabExecutive?.snapshot() || e.push(Promise.resolve().then(() => window.__opmEnsureLabSources?.())),
            await Promise.allSettled(e));
        } finally {
          ((v = !1), q());
        }
      }
    }
    function K() {
      const t = e("dailyRegionalOperationsPanel");
      if (!t) return;
      const a = e("dailyOpRegion");
      a.value = n.includes(window.__dashboardRegion) ? window.__dashboardRegion : "all";
      for (const e of t.querySelectorAll("[data-region-icon]")) e.innerHTML = D(e.dataset.regionIcon);
      (t.addEventListener("click", (i) => {
        const o = i.target.closest("[data-daily-preset]");
        if (o) return void I(o.dataset.dailyPreset);
        const r = i.target.closest("[data-ex-metric]");
        if (r) {
          const e = R.find((e) => e.key === r.dataset.exMetric);
          return void (e && e !== T && ((T = e), B()));
        }
        const s = i.target.closest("[data-ex-day]");
        if (s && s.dataset.exDay)
          return (
            (f = !1),
            (window.__dailyRegionalFollowLatest = !1),
            (e("dailyOpDateFrom").value = s.dataset.exDay),
            (e("dailyOpDateTo").value = s.dataset.exDay),
            t.querySelectorAll("[data-daily-preset]").forEach((e) => e.setAttribute("aria-pressed", "false")),
            void B()
          );
        const d = i.target.closest("[data-ex-jump]");
        if (d && d.dataset.exJump) {
          const e = document.querySelector(`[data-dashboard-tab="${d.dataset.exJump}"]`);
          return void (e && e.click());
        }
        const l = i.target.closest("[data-ex-region]");
        if (l && ("all" === l.dataset.exRegion || n.includes(l.dataset.exRegion))) {
          const e = l.dataset.exRegion;
          ((a.value = e === a.value ? "all" : e), B(), "regionalResetScope" === l.id && a.focus({ preventScroll: !0 }));
        }
      }),
        t.addEventListener("keydown", (e) => {
          if ("Enter" !== e.key && " " !== e.key) return;
          const n = e.target.closest("tr[data-ex-region]");
          n && (e.preventDefault(), n.click());
        }));
      for (const n of [e("dailyOpDateFrom"), e("dailyOpDateTo")])
        n.addEventListener("change", () => {
          n.validity.valid &&
            ((f = !1),
            (window.__dailyRegionalFollowLatest = !1),
            t.querySelectorAll("[data-daily-preset]").forEach((e) => e.setAttribute("aria-pressed", "false")),
            B());
        });
      a.addEventListener("change", B);
      const i = e("ex143Print");
      (i &&
        i.addEventListener("click", () => {
          const n = e("regionalBreakdown");
          (n && (n.open = !0), window.print());
        }),
        e("ex143Export").addEventListener("click", async () => {
          const e = window.__opmExecutiveReport;
          if (e)
            try {
              await window.__ensureExportLibraries?.();
              const n = XLSX.utils.book_new();
              (XLSX.utils.book_append_sheet(n, XLSX.utils.aoa_to_sheet(j(e, e.scope)), "الموقف التنفيذي"),
                await window.__downloadReadyExcel(n, "الموقف_التنفيذي_" + (e.to || g()) + ".xlsx"));
            } catch (e) {
              window.uiToast?.("تعذر تجهيز التقرير: " + e.message);
            }
        }));
      for (const e of [
        "dataUpdated",
        "referenceWorkforceUpdated",
        "lookupUpdated",
        "checkupSourcesUpdated",
        "mohLabUpdated",
        "chronicDataUpdated",
        "opmLabSnapshotUpdated",
      ])
        document.addEventListener(e, () => {
          if(e==="chronicDataUpdated")h++;
          q();
        });
      document.addEventListener("elAuthStateChanged",(ev)=>{
        if(ev.detail?.locked){clearTimeout(waiting);waiting=0;window.__dailyRegionalSummary=null;stopExecutive();b=m=lastExecutiveView=null;window.__opmExecutiveReport=null;}
      });
      (document.addEventListener("opmGatewaySettled", q),
        document.addEventListener("dashboardRegionChanged", () => {
          const e = window.__dashboardRegion || "all";
          ((a.value = n.includes(e) ? e : "all"), h++, q());
        }),
        new MutationObserver(() => {
          if(active27()){q();U();}else{clearTimeout(waiting);waiting=0;stopExecutive();}
        }).observe(document.body, { attributes: !0, attributeFilter: ["data-active-tab"] }),
        I("latest"),
        U());
    }
    ((window.__opmLatestWorkDay = k),
      (window.setDailyRegionalPreset = I),
      (window.renderDailyRegionalData = B),
      (window.__opmExecutive = { facts: $, aggregate: x, latest: k, exportData: j,
        readyFacts:()=>!job27 && sameInput(b?.sig,executiveInputs().t)?b:null,
        get pending(){return !!job27;}
      }),
      "loading" === document.readyState ? document.addEventListener("DOMContentLoaded", K, { once: !0 }) : K());
  })(); /* opm-v52-personnel-table-schema-v3-stable-b30a778740bf.js */
  !(function () {
    "use strict";
    if (!window.__PERSONNEL_TABLE_SCHEMA_V3__) {
      window.__PERSONNEL_TABLE_SCHEMA_V3__ = !0;
      var e = [
          { key: "sap", label: "رقم الساب", ref: "sap", aliases: ["sap", "ساب", "رقم الساب", "رقم sap"] },
          { key: "name", label: "الاسم", ref: "name", aliases: ["الاسم", "اسم", "name"] },
          {
            key: "nid",
            label: "الرقم القومي",
            ref: "nid",
            aliases: ["الرقم القومي", "رقم قومي", "رقم القومي", "nid", "national id", "nationalid"],
          },
          { key: "job", label: "الوظيفة", ref: "job", aliases: ["الوظيفة", "وظيفة", "job"] },
          { key: "group", label: "المجموعة", ref: "group", aliases: ["المجموعة", "مجموعة", "group"] },
          { key: "building", label: "المبنى", ref: "building", aliases: ["المبنى", "المبني", "مبنى", "مبني", "building"] },
          {
            key: "department",
            label: "الإدارة",
            ref: "department",
            aliases: ["الإدارة", "الادارة", "إدارة", "ادارة", "department"],
          },
          { key: "activity", label: "النشاط", ref: "activity", aliases: ["النشاط", "نشاط", "activity"] },
          {
            key: "org",
            label: "الدرجة الوظيفية",
            ref: "org",
            aliases: ["الدرجة الوظيفية", "المستوى الوظيفي", "org depth", "org_depth", "org"],
          },
          {
            key: "workplace",
            label: "Work place",
            ref: "workplace",
            aliases: ["work place", "workplace", "الموقع", "موقع العمل", "مكان العمل"],
          },
          {
            key: "empStatus",
            label: "موقف التشغيل",
            ref: "status",
            aliases: ["موقف التشغيل", "employee status", "employment status"],
          },
        ],
        t = { group: 1, building: 1, department: 1, activity: 1 },
        n = Object.create(null),
        r = Object.create(null);
      e.forEach(function (e) {
        ((r[e.key] = e),
          e.aliases.concat([e.label]).forEach(function (t) {
            n[u(t)] = e.key;
          }));
      });
      var a = window.__REFERENCE_WORKFORCE_READY__ ? 1 : 0;
      ((window.__canonicalizePersonnelAOA = function (e) {
        return k(e).data;
      }),
        (window.__normalizePersonnelTable = E));
      var o = window.__downloadReadyExcel;
      if ("function" == typeof o && !o.__personSchemaV3) {
        var l = async function (e, t) {
          try {
            window.__REFERENCE_WORKFORCE_READY__ ||
              "function" != typeof window.loadLookupSheet ||
              (await window.loadLookupSheet());
          } catch (e) {}
          try {
            !(function (e) {
              e &&
                "undefined" != typeof XLSX &&
                Array.isArray(e.SheetNames) &&
                e.SheetNames.forEach(function (t) {
                  var n = e.Sheets[t];
                  if (n) {
                    var r;
                    try {
                      r = XLSX.utils.sheet_to_json(n, { header: 1, defval: "", raw: !1, blankrows: !0 });
                    } catch (e) {
                      return;
                    }
                    var a = k(r);
                    if (a.changed) {
                      var o = XLSX.utils.aoa_to_sheet(a.data);
                      try {
                        "function" == typeof window.__prepareExcelSheet && window.__prepareExcelSheet(o, a.data);
                      } catch (e) {}
                      (n["!views"] && (o["!views"] = n["!views"]),
                        n["!freeze"] && (o["!freeze"] = n["!freeze"]),
                        Array.isArray(n["!merges"]) &&
                          (o["!merges"] = n["!merges"].map(function (e) {
                            var t = { s: { r: e.s.r, c: e.s.c }, e: { r: e.e.r, c: e.e.c } };
                            return (
                              t.e.r < a.headerRow &&
                                0 === t.s.c &&
                                (t.e.c = Math.max(t.e.c, (a.data[a.headerRow] || []).length - 1)),
                              t
                            );
                          })),
                        (e.Sheets[t] = o));
                    }
                  }
                });
            })(e);
          } catch (e) {
            console.warn("[person schema] export normalize failed", e);
          }
          return o.call(this, e, t);
        };
        ((l.__personSchemaV3 = !0), (window.__downloadReadyExcel = l));
      }
      var s = new Set(),
        i = 0;
      "loading" === document.readyState ? document.addEventListener("DOMContentLoaded", C, { once: !0 }) : C();
    }
    function c(e) {
      return String(e ?? "")
        .replace(/[\u200f\u200e\uFEFF]/g, "")
        .replace(/\s+/g, " ")
        .trim();
    }
    function u(e) {
      return c(e).toLowerCase().replace(/[ـ]/g, "").replace(/\s+/g, " ");
    }
    function d(e) {
      var t = c(e);
      return !t || "—" === t || "-" === t || "…" === t;
    }
    function f(e) {
      return n[u(e)] || "";
    }
    function p(e, t, n) {
      try {
        return "function" == typeof window.__referencePersonByIds
          ? window.__referencePersonByIds(e || "", t || "", n || "")
          : null;
      } catch (e) {
        return null;
      }
    }
    function h(e, t) {
      if (!e) return "";
      var n = r[t] && r[t].ref;
      return n ? c(e[n]) : "";
    }
    function y(e) {
      var t = Object.create(null),
        n = new Set();
      e.forEach(function (e, r) {
        var a = f(e);
        a && !Object.prototype.hasOwnProperty.call(t, a) && ((t[a] = r), n.add(r));
      });
      var r =
        (Object.prototype.hasOwnProperty.call(t, "sap") || Object.prototype.hasOwnProperty.call(t, "nid")) &&
        Object.prototype.hasOwnProperty.call(t, "name");
      return { pos: t, used: n, personnel: r };
    }
    function m(t) {
      if (t.length < e.length) return !1;
      for (var n = 0; n < e.length; n++) if (f(t[n]) !== e[n].key) return !1;
      return !0;
    }
    function _(e, t, n) {
      var r = document.createElement(e);
      return ((r.textContent = t), (r.dataset.personField = n), r.classList.add("person-schema-cell", "person-field-" + n), r);
    }
    function g(e, t, n, r, a) {
      if (e) {
        var o = h(r, t),
          s = n;
        ((a && o) || (d(n) && o)
          ? (s = o)
          : d(n) &&
            !o &&
            (s =
              "loading" ==
              (window.__REFERENCE_WORKFORCE_READY__ ? "ready" : (window.__LOOKUP_STATE__ || {}).error ? "error" : "loading")
                ? "…"
                : "—"),
          c(e.textContent) !== c(s) && (e.textContent = s),
          (e.dataset.personField = t),
          e.classList.add("person-schema-cell", "person-field-" + t),
          "…" === s
            ? (e.title = "جارِ تحميل البيانات المرجعية")
            : "جارِ تحميل البيانات المرجعية" === e.title && e.removeAttribute("title"));
      }
    }
    function w(n, r, a, o) {
      if (n && !n.closest("thead")) {
        var s = Array.from(n.cells || []);
        if (s.length) {
          if (1 === s.length && s[0].hasAttribute("colspan")) return ((s[0].colSpan = o), void (n.dataset.personSchemaV3 = "1"));
          var i = (function (e, t) {
              var n = t.pos;
              return p(
                null != n.sap && e[n.sap] ? e[n.sap].textContent : "",
                null != n.nid && e[n.nid] ? e[n.nid].textContent : "",
                null != n.workplace && e[n.workplace] ? e[n.workplace].textContent : "",
              );
            })(s, a),
            R = [];
          e.forEach(function (e) {
            var n = a.pos[e.key],
              r = null != n && s[n] ? s[n] : null;
            (r || (r = _("td", "", e.key)), g(r, e.key, r.textContent, i, !!t[e.key]), R.push(r));
          });
          for (var L = 0; L < r.length; L++) !a.used.has(L) && s[L] && R.push(s[L]);
          for (var x = r.length; x < s.length; x++) R.indexOf(s[x]) < 0 && R.push(s[x]);
          (n.replaceChildren.apply(n, R), (n.dataset.personSchemaV3 = "1"));
        }
      }
    }
    function v(n, r) {
      var a = Array.from(n.cells || []);
      if (a.length)
        if (1 === a.length && a[0].hasAttribute("colspan")) a[0].colSpan = r;
        else if (!(a.length < e.length)) {
          var o = p(a[0].textContent, a[2].textContent, a[9].textContent);
          (e.forEach(function (e, n) {
            g(a[n], e.key, a[n].textContent, o, !!t[e.key]);
          }),
            (n.dataset.personSchemaV3 = "1"));
        }
    }
    function E(t) {
      if (
        !t ||
        "1" === t.dataset.labReview ||
        "1" === t.dataset.checkupVirtual ||
        t.__personSchemaBusy ||
        !t.tHead ||
        1 !== t.tHead.rows.length
      )
        return !1;
      if ("manual" === t.dataset.personSchema) return !1;
      var n = t.tHead.rows[0],
        r = Array.from(n.cells);
      if (
        !r.length ||
        r.some(function (e) {
          return 1 !== (e.colSpan || 1);
        })
      )
        return !1;
      var o = r.map(function (e) {
          return c(e.textContent);
        }),
        s = m(o),
        i = t.__personOriginalHeaders,
        R = t.__personOriginalInfo;
      if (s) {
        if (!i || !R) {
          if (((i = o.slice()), !(R = y(i)).personnel)) return !1;
          ((t.__personOriginalHeaders = i), (t.__personOriginalInfo = R));
        }
      } else {
        if (((i = o.slice()), !(R = y(i)).personnel)) return !1;
        ((t.__personOriginalHeaders = i),
          (t.__personOriginalInfo = R),
          t.querySelectorAll("tbody tr").forEach(function (e) {
            delete e.dataset.personSchemaV3;
          }));
      }
      if (!R.personnel) return !1;
      for (var L = [], x = 0; x < i.length; x++) R.used.has(x) || L.push(x);
      var F = e.length + L.length,
        N = !!t.querySelector('tbody tr:not([data-person-schema-v3="1"])');
      if (s && "1" === t.dataset.personSchemaV3 && Number(t.dataset.personRefVersion || 0) === a && !N) return !0;
      t.__personSchemaBusy = !0;
      try {
        if (s)
          Array.from(n.cells)
            .slice(0, e.length)
            .forEach(function (t, n) {
              (c(t.textContent) !== e[n].label && (t.textContent = e[n].label),
                (t.dataset.personField = e[n].key),
                t.classList.add("person-schema-head", "person-field-" + e[n].key));
            });
        else {
          var V = r.slice(),
            P = [];
          (e.forEach(function (e) {
            var t = R.pos[e.key],
              n = null != t && V[t] ? V[t] : _("th", e.label, e.key);
            (c(n.textContent) !== e.label && (n.textContent = e.label),
              (n.dataset.personField = e.key),
              n.classList.add("person-schema-head", "person-field-" + e.key),
              P.push(n));
          }),
            L.forEach(function (e) {
              V[e] && P.push(V[e]);
            }),
            n.replaceChildren.apply(n, P));
        }
        return (
          Array.from(t.tBodies || []).forEach(function (e) {
            Array.from(e.rows).forEach(function (e) {
              "1" === e.dataset.personSchemaV3 && e.cells.length === F ? v(e, F) : w(e, i, R, F);
            });
          }),
          t.tFoot &&
            Array.from(t.tFoot.rows).forEach(function (e) {
              1 === e.cells.length && e.cells[0].hasAttribute("colspan") && (e.cells[0].colSpan = F);
            }),
          (t.dataset.personSchemaV3 = "1"),
          (t.dataset.personRefVersion = String(a)),
          (t.dataset.personColumns = String(F)),
          !0
        );
      } finally {
        t.__personSchemaBusy = !1;
      }
    }
    function b(e, t) {
      return null != t && e && t < e.length ? e[t] : "";
    }
    function k(n) {
      if (!Array.isArray(n) || !n.length) return { data: n, changed: !1 };
      for (
        var r,
          a,
          o = n.map(function (e) {
            return Array.isArray(e) ? e.slice() : [e];
          }),
          s = -1,
          i = 0;
        i < Math.min(10, o.length);
        i++
      )
        if (((r = (o[i] || []).map(c)), (a = y(r)).personnel)) {
          s = i;
          break;
        }
      if (s < 0) return { data: o, changed: !1 };
      ((r = (o[s] || []).map(c)), (a = y(r)));
      for (var R = [], L = 0; L < r.length; L++) a.used.has(L) || R.push(L);
      var x = e
          .map(function (e) {
            return e.label;
          })
          .concat(
            R.map(function (e) {
              return r[e];
            }),
          ),
        F = o.slice(0, s).map(function (e) {
          return e.slice();
        });
      F.push(x);
      for (
        var N =
            !m(r) ||
            r.length !== x.length ||
            x.some(function (e, t) {
              return c(r[t]) !== c(e);
            }),
          V = s + 1;
        V < o.length;
        V++
      ) {
        var P = o[V] || [];
        if (1 === P.length && d(P[0])) F.push(P.slice());
        else {
          var j = p(b(P, a.pos.sap), b(P, a.pos.nid), b(P, a.pos.workplace)),
            B = [];
          (e.forEach(function (e) {
            var n = b(P, a.pos[e.key]),
              r = h(j, e.key),
              o = n;
            ((t[e.key] && r) || (d(n) && r) ? (o = r) : d(n) && (o = ""),
              c(o) !== c(n) && null != a.pos[e.key] && (N = !0),
              null == a.pos[e.key] && (N = !0),
              B.push(o));
          }),
            R.forEach(function (e) {
              B.push(b(P, e));
            }));
          for (var T = r.length; T < P.length; T++) B.push(P[T]);
          F.push(B);
        }
      }
      return { data: F, changed: N, headerRow: s };
    }
    function S(e) {
      e &&
        "TABLE" === e.tagName &&
        (s.add(e),
        i ||
          (i = requestAnimationFrame(function () {
            i = 0;
            var e = Array.from(s);
            (s.clear(),
              e.forEach(function (e) {
                try {
                  E(e);
                } catch (e) {
                  console.warn("[person schema] table", e);
                }
              }));
          })));
    }
    function A(e) {
      e && 1 === e.nodeType && ("TABLE" === e.tagName ? S(e) : e.querySelectorAll && e.querySelectorAll("table").forEach(S));
    }
    // Newly rendered tables already arrive via __opmTableHub. Scan active
    // panes on navigation/reference changes, without forcing style/layout.
    function O() {
      (document.querySelector("main.wrap") || document).querySelectorAll("table").forEach(table => {
        if (table.closest("[hidden],.tab-pane:not(.active)")) return;
        if (table.dataset.personSchema === "manual" || table.dataset.labReview === "1" ||
            table.dataset.checkupVirtual === "1") return;
        S(table);
      });
    }
    function C() {
      var e = document.querySelector("main.wrap") || document.body;
      e &&
        (O(),
        window.__opmTableHub.subscribe(function (e) {
          e.forEach(function (e) {
            var t = e.target && e.target.closest ? e.target.closest("table") : null;
            (t && S(t), Array.from(e.addedNodes || []).forEach(A));
          });
        }),
        document.addEventListener("referenceWorkforceUpdated", function () {
          (a++, O());
        }),
        document.addEventListener("lookupUpdated", function () {
          window.__REFERENCE_WORKFORCE_READY__ && (a++, O());
        }),
        document.addEventListener("dashboardTabChanged", O),
        document.addEventListener("toggle", event => {
          if (event.target.open) A(event.target);
        }, true));
    }
  })();
  !(function () {
    "use strict";
    function e() {
      return Array.isArray(window.__ALL_DATA_MASTER) && window.__ALL_DATA_MASTER.length > 0;
    }
    function t() {
      var t = e();
      if ((document.documentElement.classList.toggle("rocket-data-ready", t), t))
        try {
          document.dispatchEvent(new CustomEvent("rocketDataReady", { detail: { count: window.__ALL_DATA_MASTER.length } }));
        } catch (t) {}
    }
    window.__ROCKET_BOOT_V21__ ||
      ((window.__ROCKET_BOOT_V21__ = !0),
      performance && performance.now ? performance.now() : Date.now(),
      document.addEventListener("dataUpdated", t),
      document.addEventListener(
        "DOMContentLoaded",
        function () {
          t();
          var n = document.getElementById("uiDataNotice");
          if (n && !e()) {
            var o = n.querySelector("strong"),
              r = n.querySelector("p");
            (o && (o.textContent = "جاري تجهيز البيانات — يمكنك التنقل الآن"),
              r && (r.textContent = "الموقع فتح بالفعل. البيانات الأساسية تُحمّل في الخلفية بدون الحاجة لعمل Refresh."));
          }
          [700, 2200, 6e3, 12e3].forEach(function (e) {
            setTimeout(t, e);
          });
        },
        { once: !0 },
      ));
  })();
} catch (error) {
  console.error("OPM startup: opm-js-bundle-12-v71.js", error);
}

/* opm-js-bundle-13-v71.js */
try {
  /* opm-v52-final-stability-hardening-20260930-c96e5bdc3b96.js */
  !(function () {
    "use strict";
    if (!window.__FINAL_STABILITY_HARDENING_V2__) {
      ((window.__FINAL_STABILITY_HARDENING_V2__ = !0),
        (window.__FINAL_STABILITY_HARDENING_R4__ = !0),
        (window.__FINAL_STABILITY_HARDENING_R5__ = !0));
      var e = window.performance;
      (m("boot-start"), (window.__EH_PERF = { mark: m, measure: _ }));
      var t = 0,
        n = [],
        r = new Map(),
        o = { started: 0, completed: 0, failed: 0, deduped: 0, peak: 0 };
      window.__ehRequest = function (e, t, i) {
        i = i || {};
        var u = (function (e) {
            if (((e = String(e || "")), !/^fetch:/i.test(e))) return e;
            try {
              var t = e.slice(6),
                n = t.indexOf("|"),
                r = n >= 0 ? t.slice(0, n) : t,
                o = n >= 0 ? t.slice(n) : "",
                i = new URL(r, location.href);
              ["_t", "_r", "t", "_", "cachebust", "nocache"].forEach(function (e) {
                i.searchParams.delete(e);
              });
              var u = Array.from(i.searchParams.entries()).sort(function (e, t) {
                return e[0] === t[0] ? String(e[1]).localeCompare(String(t[1])) : e[0].localeCompare(t[0]);
              });
              return (
                (i.search = ""),
                u.forEach(function (e) {
                  i.searchParams.append(e[0], e[1]);
                }),
                "fetch:" + i.toString() + o
              );
            } catch (t) {
              return e.replace(/([?&])(?:_t|_r|t|_|cachebust|nocache)=[^&|]*/g, "$1").replace(/[?&]+(?=\||$)/, "");
            }
          })(e),
          d = !1 !== i.dedupe;
        if (d && u && r.has(u)) return (o.deduped++, r.get(u));
        var s = null == i.retries ? 2 : Math.max(0, i.retries),
          f = i.timeout || 45e3,
          h = i.backoff || 650;
        function l(e) {
          var n = "undefined" != typeof AbortController ? new AbortController() : null,
            r = 0,
            o = !1;
          return new Promise(function (e, i) {
            ((r = setTimeout(function () {
              if (!o) {
                o = !0;
                try {
                  n && n.abort();
                } catch (e) {}
                i(new Error("انتهت مهلة الطلب: " + u));
              }
            }, f)),
              Promise.resolve()
                .then(function () {
                  return t(n ? n.signal : null);
                })
                .then(
                  function (t) {
                    o || ((o = !0), clearTimeout(r), e(t));
                  },
                  function (e) {
                    o || ((o = !0), clearTimeout(r), i(e));
                  },
                ));
          }).catch(function (t) {
            if (e >= s) throw t;
            return new Promise(function (t) {
              setTimeout(t, Math.min(5e3, h * Math.pow(1.8, e)));
            }).then(function () {
              return l(e + 1);
            });
          });
        }
        var w = new Promise(function (e, t) {
          (n.push({
            priority: i.priority ?? 5,
            run: function () {
              return l(0);
            },
            resolve: e,
            reject: t,
          }),
            n.sort((e, t) => e.priority - t.priority),
            v());
        });
        return (
          d &&
            u &&
            (r.set(u, w),
            w
              .finally(function () {
                r.get(u) === w && r.delete(u);
              })
              .catch(function () {})),
          w
        );
      };
      var i = new Map();
      if (
        ((window.__EH_DATA_STORE = {
          cache: i,
          inFlight: r,
          get: function (e) {
            return i.get(e);
          },
          set: function (e, t) {
            return (i.set(e, t), t);
          },
          delete: function (e) {
            return i.delete(e);
          },
          source: function (e) {
            return "master" === e
              ? window.__ALL_DATA_MASTER || []
              : "workforce" === e
                ? window.__REFERENCE_WORKFORCE__ || []
                : "attendance" === e
                  ? window.__ATTENDANCE_STATE__ || null
                  : "checkup" === e
                    ? window.__CHECKUP_EXECUTION_STATE__ || null
                    : "mohLab" === e
                      ? window.__mohLab || null
                      : i.get(e);
          },
        }),
        "function" == typeof window.fetch && !window.fetch.__ehWrappedV2)
      ) {
        var u = window.fetch.bind(window),
          d = new WeakMap(),
          s = 0;
        ((window.__ehNativeFetch = u),
          (window.fetch = function (e, t) {
            t = t || {};
            var n,
              r = "string" == typeof e ? e : (e && e.url) || "",
              o = String(t.method || (e && e.method) || "GET").toUpperCase(),
              i = !1;
            try {
              i = /^(?:docs\.google\.com|script\.google\.com|(?:[^.]+\.)*googleapis\.com)$/i.test(
                new URL(r, location.href).hostname,
              );
            } catch (e) {}
            if (!i || "GET" !== o) return u(e, t);
            try {
              n = new Request(e, t);
            } catch (e) {
              return Promise.reject(e);
            }
            var f = t.signal || (e && e.signal) || null;
            if (f && f.aborted) return Promise.reject(f.reason || new DOMException("Aborted", "AbortError"));
            var h = 0;
            f && (d.has(f) || d.set(f, ++s), (h = d.get(f)));
            var w =
              n.url +
              "|" +
              JSON.stringify([
                n.credentials,
                n.mode,
                n.redirect,
                n.cache,
                n.referrer,
                n.referrerPolicy,
                n.integrity,
                Array.from(n.headers.entries()),
                h,
              ]);
            return window
              .__ehRequest(
                "fetch:" + w,
                function (e) {
                  var r = Object.assign({}, t),
                    a = function () {};
                  if (f && e && f !== e)
                    if ("undefined" != typeof AbortSignal && "function" == typeof AbortSignal.any)
                      r.signal = AbortSignal.any([f, e]);
                    else {
                      var o = new AbortController(),
                        c = function () {
                          try {
                            o.abort();
                          } catch (e) {}
                        };
                      (f.aborted || e.aborted
                        ? c()
                        : (f.addEventListener("abort", c, { once: !0 }),
                          e.addEventListener("abort", c, { once: !0 }),
                          (a = function () {
                            try {
                              (f.removeEventListener("abort", c), e.removeEventListener("abort", c));
                            } catch (e) {}
                          })),
                        (r.signal = o.signal));
                    }
                  else r.signal = f || e || void 0;
                  return u(n, r)
                    .then(async function (e) {
                      return e.body ? (await e.clone().arrayBuffer(), e) : e;
                    })
                    .finally(a);
                },
                { retries: 0, timeout: "1" === new URL(n.url).searchParams.get("forceSync") ? 125e3 : 95e3 },
              )
              .then(function (e) {
                return e.clone();
              });
          }),
          (window.fetch.__ehWrappedV2 = !0));
      }
      if ("function" == typeof window.updateBothInitiatives && !window.updateBothInitiatives.__ehCoalescedV2) {
        var f = window.updateBothInitiatives,
          h = null;
        ((window.updateBothInitiatives = function (e) {
          return (
            h ||
            (m("data-update-start"),
            (h = Promise.resolve()
              .then(function () {
                return f.call(window, e);
              })
              .then(function (e) {
                return (m("data-update-end"), _("data-update", "data-update-start", "data-update-end"), e);
              })
              .finally(function () {
                h = null;
              })).catch(function () {}),
            h)
          );
        }),
          (window.updateBothInitiatives.__ehCoalescedV2 = !0));
      }
      var w = new Set(["overview", "journey", "survey", "tests", "clinical", "dailyLab", "medicalFiles", "regionalDaily"]);
      ((window.__EH_ENFORCE_PANES = y),
        document.addEventListener(
          "click",
          function (e) {
            e.target &&
              e.target.closest &&
              e.target.closest("[data-dashboard-tab],.initiative-choice") &&
              requestAnimationFrame(y);
          },
          !0,
        ),
        (window.__ehSchemaGuard = function (e, t, n) {
          ((t = t || []),
            (e = (e || []).map(function (e) {
              return String(e || "").trim();
            })));
          var r = t.filter(function (t) {
            var n = String(t).toLowerCase();
            return !e.some(function (e) {
              return e.toLowerCase() === n || -1 !== e.indexOf(t);
            });
          });
          if (r.length) {
            var o = "مشكلة في مصدر البيانات «" + (n || "غير محدد") + "»: أعمدة ناقصة — " + r.join("، ");
            console.warn("[SchemaGuard]", o);
            try {
              window.uiToast && window.uiToast(o);
            } catch (e) {}
            return { ok: !1, missing: r, message: o };
          }
          return { ok: !0, missing: [], message: "" };
        }),
        (window.__ehSapIndex = function (e, t) {
          t = t || "sap";
          var n = new Map();
          if (!Array.isArray(e)) return n;
          for (var r = 0; r < e.length; r++) {
            var o = e[r];
            if (o) {
              var i = String(null != o[t] ? o[t] : o.SAP || o["ساب"] || "")
                .replace(/\D/g, "")
                .replace(/^0+(?=\d)/, "");
              i && n.set(i, o);
            }
          }
          return n;
        }));
      var E = !1;
      ((window.__EH_BOOT_CONTROLLER = {
        boot: b,
        isStarted: function () {
          return E;
        },
        refreshLoadingState: g,
        enforceNavigation: y,
      }),
        document.addEventListener("dataUpdated", function () {
          (g(), m("data-ready"));
        }),
        document.addEventListener("rocketDataReady", g),
        document.addEventListener("referenceWorkforceUpdated", function () {
          m("lookup-ready");
        }),
        document.addEventListener("mohLabUpdated", function () {
          m("moh-ready");
        }),
        "loading" === document.readyState ? document.addEventListener("DOMContentLoaded", b, { once: !0 }) : b());
      var L = null,
        T = 0;
      ("loading" === document.readyState ? document.addEventListener("DOMContentLoaded", A, { once: !0 }) : A(),
        (window.__EH_STABILITY = {
          version: "LAB-V28-STAGE-COMMIT-FIX-20261002-R8",
          concurrentLimit: 6,
          inFlight: function () {
            return Array.from(r.keys());
          },
          queueLen: function () {
            return n.length;
          },
          hasData: p,
          enforcePane: y,
          stats: function () {
            return Object.assign({ active: t, queued: n.length }, o);
          },
        }),
        console.info("[EH Stability] LAB-V28-STAGE-COMMIT-FIX-20261002-R8 armed"));
    }
    function m(t) {
      try {
        e && e.mark && e.mark("eh:" + t);
      } catch (e) {}
    }
    function _(t, n, r) {
      try {
        e && e.measure && e.measure("eh:" + t, "eh:" + n, "eh:" + r);
      } catch (r) {}
    }
    function v() {
      for (
        ;
        t < (/^(slow-2g|2g)$/.test(navigator.connection?.effectiveType || "") || navigator.connection?.saveData ? 3 : 6) &&
        n.length;

      ) {
        let e = n.shift();
        (t++,
          o.started++,
          (o.peak = Math.max(o.peak, t)),
          Promise.resolve()
            .then(e.run)
            .then(
              function (t) {
                (o.completed++, e.resolve(t));
              },
              function (t) {
                (o.failed++, e.reject(t));
              },
            )
            .finally(function () {
              (t--, v());
            }));
      }
    }
    function y() {
      try {
        if (!document.body) return;
        if ("1" === document.body.getAttribute("data-checkups-open")) return;
        if ("chronic" === document.body.dataset.activeInitiative) return;
        var e = document.querySelector("main.wrap");
        if (!e) return;
        var t = (function () {
          var e = (document.body && document.body.dataset && document.body.dataset.activeTab) || "";
          if (!w.has(e)) {
            var t = document.querySelector("#dashTabs [data-dashboard-tab].active");
            e = t && t.dataset ? t.dataset.dashboardTab : "overview";
          }
          return w.has(e) ? e : "overview";
        })();
        Array.from(e.children).forEach(function (e) {
          if (e.hasAttribute && e.hasAttribute("data-dashboard-pane")) {
            var n = e.getAttribute("data-dashboard-pane") === t;
            e.classList.toggle("active", n);
            if (e.hidden === n) e.hidden = !n;
            const hidden = String(!n);
            if (e.getAttribute("aria-hidden") !== hidden) e.setAttribute("aria-hidden", hidden);
            if (n) {
              if (e.style.display === "none") e.style.removeProperty("display");
              if (e.style.visibility !== "visible") e.style.visibility = "visible";
              if (e.style.pointerEvents !== "auto") e.style.pointerEvents = "auto";
            } else if (e.style.display !== "none") e.style.setProperty("display", "none", "important");
          }
        });
      } catch (e) {}
    }
    function p() {
      return Array.isArray(window.__ALL_DATA_MASTER) && window.__ALL_DATA_MASTER.length > 0;
    }
    function g() {
      var e = p();
      (document.documentElement.classList.toggle("rocket-data-ready", e),
        document.documentElement.classList.toggle("eh-data-loading", !e));
      var t = document.getElementById("uiDataNotice");
      if (t)
        if ((t.setAttribute("data-auto-hide", "1"), e)) t.style.display = "none";
        else if (document.documentElement.classList.contains("opm-initial-data-pending")) t.style.display = "none";
        else {
          t.style.display = "flex";
          var n = t.querySelector("strong"),
            r = t.querySelector("p");
          (n && (n.textContent = "جاري تجهيز البيانات"),
            r && (r.textContent = "يتم تحميل البيانات الأساسية في الخلفية. لن تُعرض أرقام صفرية على أنها نتائج فعلية."));
        }
    }
    function b() {
      E ||
        ((E = !0),
        m("dom-ready"),
        g(),
        y(),
        [800, 2500, 5e3].forEach(function (e) {
          setTimeout(function () {
            (g(), 5e3 === e && (y(), m("boot-settle"), _("boot-total", "boot-start", "boot-settle")));
          }, e);
        }));
    }
    function A() {
      const main = document.querySelector("main.wrap");
      if (!main || L) return;
      L = new MutationObserver((changes) => {
        const addedPane = changes.some((change) =>
          Array.from(change.addedNodes).some((node) => node.nodeType === 1 && node.hasAttribute("data-dashboard-pane")),
        );
        if (!addedPane) return;
        clearTimeout(T);
        T = setTimeout(y, 24);
      });
      L.observe(main, { childList: true });
    }
  })(); /* opm-v52-r4-runtime-fault-guard-e0d7e3d98c5a.js */
  !(function () {
    "use strict";
    if (!window.__EH_R5_FAULT_GUARD__) {
      window.__EH_R5_FAULT_GUARD__ = !0;
      var e = [];
      (window.addEventListener(
        "error",
        function (e) {
          e && (e.error || String(e.message || "").trim()) && n("error", e.message, e.filename, e.lineno, e.colno);
        },
        !0,
      ),
        window.addEventListener("unhandledrejection", function (e) {
          var i = e.reason;
          n("promise", i && i.message ? i.message : i, "", 0, 0);
        }),
        (window.__EH_DIAGNOSTICS = {
          errors: function () {
            return e.slice();
          },
          clear: function () {
            e.length = 0;
          },
          snapshot: function () {
            var i = window.__EH_STABILITY;
            return {
              build: "R7",
              errors: e.slice(),
              network: i && i.stats ? i.stats() : null,
              raw: Array.isArray(window.__ALL_DATA_RAW) ? window.__ALL_DATA_RAW.length : 0,
              master: Array.isArray(window.__ALL_DATA_MASTER) ? window.__ALL_DATA_MASTER.length : 0,
              reference: Array.isArray(window.__REFERENCE_WORKFORCE__) ? window.__REFERENCE_WORKFORCE__.length : 0,
              visibility: document.visibilityState,
              tab: (document.body && document.body.dataset.activeTab) || "",
              initiative: (document.body && document.body.dataset.activeInitiative) || "",
            };
          },
        }));
    }
    function n(i, t, r, _, o) {
      (e.push({
        at: new Date().toISOString(),
        kind: i,
        message: String(t || "").slice(0, 600),
        source: String(r || "").slice(0, 300),
        line: _ || 0,
        col: o || 0,
      }),
        e.length > 40 && e.shift());
    }
  })(); /* opm-v52-r6-startup-assertion-3c4297da7896.js */
  !(function () {
    "use strict";
    function t() {
      if(!window.__opmAuthSid?.()||document.documentElement.matches(".opm-opening,.el-auth-locked"))return;
      // Never undo a user choice made between primary readiness and DOMContentLoaded.
      if (window.__opmPrimaryReady27 && window.__opmAuthSid?.() &&
          !document.documentElement.matches(".opm-opening,.el-auth-locked")) return;
      try {
        if (document.body.dataset.checkupsOpen === "1") window.closeCheckupOperations?.();
        if (document.body.dataset.activeInitiative === "chronic") window.setDashboardInitiative?.("oncology");
        if (document.body.dataset.activeTab !== "overview") window.openDashboardTab?.("overview");
        try {
          (localStorage.setItem("activeInitiative", "oncology"), localStorage.setItem("lastDashboardTab", "overview"));
        } catch (o) {}
      } catch (o) {
        console.warn("R6 startup assertion", o);
      }
    }
    window.__R6_STARTUP_ASSERTION__ ||
      ((window.__R6_STARTUP_ASSERTION__ = !0),
      "loading" === document.readyState ? document.addEventListener("DOMContentLoaded", t, { once: !0 }) : t());
  })(); /* opm-v52-r73-navigation-and-sidebar-root-fix-3e21f46fc2c4.js */
  !(function () {
    "use strict";
    if (!window.__R73_NAV_FIX__) {
      window.__R73_NAV_FIX__ = !0;
      var e = ["all", "قويسنا", "بنها_قليوب", "باقي_المواقع"];
      ((window.__setDashboardRegionStable = a),
        "loading" === document.readyState ? document.addEventListener("DOMContentLoaded", i, { once: !0 }) : i());
    }
    function t(o) {
      ((o = e.indexOf(o) >= 0 ? o : "all"),
        document.querySelectorAll("#regionalSwitcher .regional-choice[data-region]").forEach(function (e) {
          var d = e.getAttribute("data-region") === o;
          (e.classList.toggle("active", d),
            e.setAttribute("aria-selected", d ? "true" : "false"),
            e.setAttribute("aria-pressed", d ? "true" : "false"));
        }),
        document.querySelectorAll("#dailyRegionalOperationsPanel [data-region-card]").forEach(function (e) {
          var o = document.getElementById("dailyOpRegion")?.value || "all",
            d = "all" !== o && e.getAttribute("data-region-card") === o;
          (e.classList.toggle("is-scope", d), e.setAttribute("aria-pressed", d ? "true" : "false"));
        }));
    }
    function a(o, d) {
      (e.indexOf(o) < 0 && (o = "all"),
        (function () {
          if ("workplace" !== window.__regionBasis) {
            ((window.__regionBasis = "workplace"), window.__opmBumpDataRevision());
            try {
              localStorage.setItem("dashboardRegionBasis", "workplace");
            } catch (e) {}
          }
          var e = document.getElementById("regionBasisSelect");
          e && (e.value = "workplace");
        })(),
        "function" == typeof window.setDashboardRegion
          ? window.setDashboardRegion(o)
          : ((window.__dashboardRegion = o),
            document.body.setAttribute("data-active-region", o),
            document.documentElement.setAttribute("data-dashboard-region", o)),
        t(o));
      var r = document.getElementById("dailyOpRegion");
      r && r.value !== o && (r.value = o);
      try {
        document.body.dataset.activeTab === "regionalDaily" &&
          typeof window.renderDailyRegionalData === "function" &&
          window.renderDailyRegionalData();
      } catch (e) {}
      if ("1" === document.body.getAttribute("data-checkups-open"))
        try {
          "function" == typeof window.openCheckupOperations && window.openCheckupOperations();
        } catch (e) {}
      document.dispatchEvent(new CustomEvent("dashboardRegionChanged", { detail: { region: o, source: d || "ui" } }));
    }
    function n() {
      ((function () {
        var e = document.getElementById("regionalSwitcher");
        e &&
          "1" !== e.dataset.r73Bound &&
          ((e.dataset.r73Bound = "1"),
          e.addEventListener("click", function (o) {
            var d = o.target.closest && o.target.closest(".regional-choice[data-region]");
            if (!d || !e.contains(d) || d.disabled) return;
            o.preventDefault();
            o.stopPropagation();
            var reg = d.getAttribute("data-region") || "all";
            cancelAnimationFrame(e._r73T);
            t(reg);
            if (reg === window.__dashboardRegion) return;
            e._r73T = requestAnimationFrame(() => {
              if (!document.documentElement.classList.contains("el-auth-locked")) a(reg, "switcher");
            });
          }));
      })(),
        (function () {
          document.querySelectorAll("#dailyRegionalOperationsPanel [data-region-card]").forEach(function (e) {
            if ("1" !== e.dataset.r73Bound) {
              ((e.dataset.r73Bound = "1"), (e.tabIndex = 0), e.setAttribute("role", "button"));
              var o = e.getAttribute("data-region-card");
              (e.setAttribute("aria-label", "عرض نطاق " + ("بنها_قليوب" === o ? "بنها وقليوب" : o)),
                e.addEventListener("click", n),
                e.addEventListener("keydown", function (e) {
                  ("Enter" !== e.key && " " !== e.key) || (e.preventDefault(), n());
                }));
            }
            function n() {
              var e = document.getElementById("dailyOpRegion");
              (e && ((e.value = e.value === o ? "all" : o), e.dispatchEvent(new Event("change", { bubbles: !0 }))),
                t(window.__dashboardRegion || "all"));
            }
          });
          var e = document.getElementById("dailyOpRegion");
          e &&
            "1" !== e.dataset.r73Bound &&
            ((e.dataset.r73Bound = "1"),
            e.addEventListener("change", function () {
              t(window.__dashboardRegion || "all");
            }));
        })(),
        (function () {
          var e = document.body;
          if (e) {
            var o = "1" === e.getAttribute("data-checkups-open"),
              d = "chronic" === e.getAttribute("data-active-initiative"),
              r = document.getElementById("dashTabs"),
              c = document.getElementById("chronicSidebarNav"),
              s = document.getElementById("uiNavCaption");
            (r && (o ? r.style.setProperty("display", "none", "important") : r.style.removeProperty("display")),
              c &&
                (o ? c.style.setProperty("display", "none", "important") : c.style.removeProperty("display"),
                (c.hidden = o || !d),
                c.setAttribute("aria-hidden", o || !d ? "true" : "false")),
              s && (s.textContent = o ? "كشف الدوري والمبادرة" : d ? "مبادرة الأمراض المزمنة" : "مساحة العمل"));
          }
        })(),
        t(window.__dashboardRegion || document.body.getAttribute("data-active-region") || "all"));
    }
    function i() {
      (n(),
        new MutationObserver(function (e) {
          for (var o = !1, d = 0; d < e.length; d++)
            if ("attributes" === e[d].type) {
              o = !0;
              break;
            }
          o && n();
        }).observe(document.body, {
          attributes: !0,
          attributeFilter: ["data-checkups-open", "data-active-initiative", "data-active-region"],
        }),
        document.addEventListener("dataUpdated", n),
        document.addEventListener("checkupSourcesUpdated", n),
        document.addEventListener(
          "click",
          function (e) {
            e.target &&
              e.target.closest &&
              e.target.closest("#ckuBtn,#initiativeSwitcher .initiative-choice[data-initiative]") &&
              setTimeout(n, 0);
          },
          !0,
        ));
    }
  })();
  !(function () {
    "use strict";
    function t() {
      var t = document.getElementById("dualRefreshTime");
      if (t) {
        var e = "",
          a = "";
        try {
          ((e = localStorage.getItem("dashboard_last_successful_sync_at") || ""),
            (a = localStorage.getItem("dashboard_last_server_check_at") || ""));
        } catch (t) {}
        var n = "";
        try {
          var r = e ? Date.parse(e) : 0,
            o = a ? Date.parse(a) : 0;
          !(n = o >= r ? a : e) ||
            ("—" !== t.textContent && String(t.textContent || "").trim()) ||
            (t.textContent = (o >= r ? "آخر اتصال ناجح بالمصدر: " : "آخر مزامنة ناجحة: ") + new Date(n).toLocaleString("ar-EG"));
        } catch (t) {}
      }
    }
    "loading" === document.readyState ? document.addEventListener("DOMContentLoaded", t, { once: !0 }) : t();
  })();
} catch (error) {
  console.error("OPM startup: opm-js-bundle-13-v71.js", error);
}

/* opm-js-bundle-14-v71.js */
try {
  /* opm-v52-google-service-bridge-v48-f25bc4cb9a2f.js */
  !(function () {
    "use strict";
    let e = null,
      o = null;
    const t = new Map(),
      n = () => {
        const e = new Uint8Array(24);
        return (crypto.getRandomValues(e), "e48_" + [...e].map((e) => e.toString(16).padStart(2, "0")).join(""));
      };
    function r() {
      return String(window.MOH_LAB_API_URL || window.OPM_CONFIG.lab || "").split("?")[0];
    }
    function i() {
      (o && o.cancel(), e && e.frame.remove(), (e = null));
      for (const e of t.values()) (clearTimeout(e.timer), e.reject(new Error("تم تغيير الاتصال. لم يتم تكرار أي طلب.")));
      t.clear();
    }
    async function c(t = r()) {
      if (!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(t))
        throw new Error("رابط خدمة Google الداخلي غير صالح في هذه النسخة. استخدم النسخة المعتمدة من الموقع.");
      if (e?.url === t && e.bound) return e;
      if (o?.url === t) return o.promise;
      i();
      const s = { url: t, cancel: () => {} };
      return (
        (o = s),
        (s.promise = new Promise((o, l) => {
          const a = n(),
            u = document.createElement("iframe");
          ((u.hidden = !0), (u.title = "خدمة الموقع"), u.setAttribute("aria-hidden", "true"));
          const m = { url: t, frame: u, channel: a, source: null, origin: null, bound: !1 };
          e = m;
          let E = !1;
          const p = setTimeout(
            () =>
              d(
                Object.assign(
                  new Error(
                    "لم يتصل مسار تنفيذ Google. افتح رابط /exec مباشرة للتأكد من إتاحته دون تسجيل دخول، ثم حدّث النشر بإصدار الكود المرفق: Execute as Me، والوصول Anyone.",
                  ),
                  { code: "BRIDGE_CONNECT_TIMEOUT" },
                ),
              ),
            15e3,
          );
          function d(t) {
            E ||
              ((E = !0),
              clearTimeout(p),
              window.removeEventListener("message", g),
              t ? (u.remove(), e === m && (e = null), l(t)) : o(m));
          }
          function g(e) {
            const o = e.data;
            if (
              o &&
              o.channel === a &&
              (function (e) {
                return /^https:\/\/(?:script\.google\.com|[a-z0-9.-]+\.googleusercontent\.com)$/i.test(e);
              })(e.origin)
            ) {
              if ("EH48_READY" === o.type && !m.source) {
                if (2 !== o.protocol)
                  return d(
                    Object.assign(
                      new Error(
                        "النشر ما زال يستخدم كود الاتصال السابق. حدّثه بكامل كود اتصال المعمل المرفق، ثم اختر New version.",
                      ),
                      { code: "OLD_BRIDGE" },
                    ),
                  );
                ((m.source = e.source),
                  (m.origin = e.origin),
                  (m.capabilities = o.capabilities),
                  e.source.postMessage({ type: "EH48_HELLO", channel: a }, e.origin));
              }
              "EH48_BOUND" === o.type &&
                2 === o.protocol &&
                e.source === m.source &&
                e.origin === m.origin &&
                ((m.bound = !0), d());
            }
          }
          s.cancel = () =>
            d(Object.assign(new Error("تم تغيير رابط الخدمة قبل اكتمال الاتصال."), { code: "CONNECTION_CHANGED" }));
          const w = "file:" === location.protocol ? "null" : location.origin;
          (window.addEventListener("message", g),
            (u.src = t + "?" + new URLSearchParams({ action: "labBridge", channel: a, parent_origin: w }).toString()),
            document.body.append(u));
        }).finally(() => {
          o === s && (o = null);
        })),
        s.promise
      );
    }
    (window.addEventListener("message", (o) => {
      const s = o.data;
      if (!e || !s || "EH48_REPLY" !== s.type || s.channel !== e.channel || o.source !== e.source || o.origin !== e.origin)
        return;
      const l = t.get(s.id);
      if (l)
        if ((clearTimeout(l.timer), t.delete(s.id), s.result?.success)) l.resolve(s.result);
        else {
          const e = new Error(s.result?.error || "رفضت خدمة Google الطلب.");
          ((e.code = s.result?.code), l.reject(e));
        }
    }),
      (window.__EH_SERVICE__ = {
        connect: c,
        request: async function (e, o = {}, s = {}) {
          const l = await c(s.url || r()),
            a = o.request_id || n();
          if (t.has(a)) throw new Error("نفس الطلب جارٍ تنفيذه بالفعل.");
          return new Promise((u, m) => {
            const E = setTimeout(() => {
              t.delete(a);
              const o = new Error(
                "lab_upload" === e
                  ? "لم يصل تأكيد الحفظ. احتفظ بنفس الملف لإعادة التحقق بنفس رقم الطلب. لم يتم إرسال نسخة أخرى."
                  : "انتهت مهلة الرد. لم يتكرر السؤال تلقائيًا.",
              );
              ((o.code = "BRIDGE_TIMEOUT"), m(o));
            }, s.timeout || 18e4);
            t.set(a, { resolve: u, reject: m, timer: E });
            try {
              l.source.postMessage({ type: "EH48_CALL", channel: l.channel, id: a, body: { ...o, mode: e } }, l.origin);
            } catch (e) {
              (clearTimeout(E), t.delete(a), m(e));
            }
          });
        },
        close: i,
        endpoint: r,
      }));
  })(); /* opm-v52-lab-recon-inline-v31-c57e862ca5fd.js */
  !(function () {
    "use strict";
    if (window.__MOH_LAB_RECON_V31__) return;
    window.__MOH_LAB_RECON_V31__ = !0;
    const e = window.OPM_CONFIG.lab,
      o = [e].filter(Boolean);
    let r = "";
    const t = {
      rows: [],
      loaded: !1,
      loading: !1,
      lastLoad: 0,
      preview: null,
      rev: 0,
      lastPickedDay: "",
      apiReady: !1,
      apiProbe: null,
      apiInfo: null,
      apiStatus: null,
      apiCheckedAt: 0,
      uploading: !1,
      fileRevision: 0,
      pendingUpload: null,
      loadPromise: null,
      uploadNode: null,
      registration: null,
      checkedAt: "",
    };
    ((window.MOH_LAB_API_URL = o[0] || e),
      (window.__LAB_HANDOVER_REVISION__ = window.__LAB_HANDOVER_REVISION__ || 0),
      (window.testMOHLabConnection = async function () {
        try {
          const e = await i(!0),
            o = t.apiInfo;
          return {
            ok: !!o?.success && !0 === o.lab?.ok,
            connected: !!o?.success,
            url: e,
            apiVersion: Number(o?.apiVersion || 0),
            data: o,
            error: o.lab?.ok ? "" : o.lab?.error,
          };
        } catch (e) {
          return { ok: !1, url: r || "", error: e?.message || String(e) };
        }
      }),
      (window.setMOHLabApiUrl = async function (e) {
        if (
          ((e = String(e || "")
            .trim()
            .split("?")[0]),
          !/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(e))
        )
          throw new Error("استخدم رابط Web App الذي ينتهي بـ /exec");
        if (t.uploading) throw new Error("انتظر اكتمال عملية الحفظ.");
        (t.apiProbe && (await t.apiProbe.catch(() => {})),
          window.__EH_SERVICE__.close(),
          o.splice(0, o.length, e),
          (r = ""),
          (window.MOH_LAB_API_URL = ""),
          (t.apiReady = !1),
          (t.apiInfo = null));
        const l = await window.testMOHLabConnection();
        if (!l.ok) throw new Error(l.error);
        return l;
      }));
    const n = (e) =>
      String(e ?? "")
        .replace(/[\u200e\u200f\uFEFF]/g, "")
        .replace(/\s+/g, " ")
        .trim();
    function a(e, o, r = 25e3) {
      return new Promise((t, l) => {
        const _ = "__mohLabV32_" + Date.now() + "_" + Math.random().toString(36).slice(2),
          w = document.createElement("script"),
          d = new URLSearchParams(o || {});
        (d.set("callback", _), d.set("_", Date.now()));
        let p = !1;
        const s = (e, o) => {
            if (!p) {
              if (((p = !0), clearTimeout(u), (w.onerror = w.onload = null), w.removeAttribute("src"), w.remove(), e))
                ((window[_] = () => {}),
                  setTimeout(() => {
                    try {
                      delete window[_];
                    } catch (e) {}
                  }, 12e4));
              else
                try {
                  delete window[_];
                } catch (e) {
                  window[_] = void 0;
                }
              e ? l(e) : t(o);
            }
          },
          u = setTimeout(() => s(new Error("لم يصل رد خدمة النقل. افحص نشر Web App وإتاحته للزوار، ثم أعد المحاولة.")), r);
        ((window[_] = (e) => s(null, e)),
          (w.onerror = () => s(new Error("رابط خدمة النقل غير متاح. حدّث النشر على نفس رابط /exec واجعل الوصول Anyone."))),
          (w.onload = () => {
            p || s(new Error("الرابط لم يرجع رد الخدمة. تأكد من نشر الكود الجديد، والتنفيذ بحساب المالك، والوصول Anyone."));
          }),
          (w.referrerPolicy = "no-referrer"),
          (w.src = e + "?" + d.toString()),
          document.head.appendChild(w));
      });
    }
    async function i(e = !1) {
      return t.apiReady && r && !e && Date.now() - t.apiCheckedAt < 12e4
        ? r
        : (t.apiProbe ||
            (t.apiProbe = (async () => {
              const e = new Set(),
                l = [];
              for (const _ of o) {
                const o = n(_).split("?")[0];
                if (/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(o) && !e.has(o)) {
                  e.add(o);
                  try {
                    const l = await a(o, { action: "ping" }, 3e4);
                    if (!l?.success || Number(l.apiVersion || 0) < 38)
                      throw new Error("خدمة Google قديمة. حدّث نشر خدمة المعمل ثم اختر New version على نفس رابط /exec.");
                    if (l.spreadsheetId && window.__opmSessionSources?.moh !== l.spreadsheetId)
                      throw new Error("الخدمة مرتبطة بشيت آخر. استخدم نشر خدمة المعمل الصحيحة.");
                    if (!l.capabilities?.directUpload || !l.capabilities.uploadReceipts || !l.capabilities.legacyReferenceRead)
                      throw Error("حدّث نشر خدمة المعمل إلى V44 أو أحدث.");
                    const _ = await a(o, { action: "labHealth", from: "2026-01-01" }, 35e3);
                    if (!_?.success) throw Error(_?.error || "تعذرت قراءة مرجع المعمل.");
                    const w = { lab: { ok: !0 } };
                    ((r = o),
                      (t.apiReady = !0),
                      (t.apiInfo = { ...l, lab: w.lab }),
                      (t.apiCheckedAt = Date.now()),
                      (window.MOH_LAB_API_URL = o));
                    return (
                      c(
                        w.lab?.ok ? "ok" : "err",
                        w.lab?.ok
                          ? "اتصال Google جاهز · مرجع المعمل مقروء"
                          : w.lab?.error || "اتصل Google، لكن فحص شيت المعمل لم ينجح.",
                      ),
                      o
                    );
                  } catch (e) {
                    l.push(e?.message || "تعذر الاتصال");
                  }
                }
              }
              ((r = ""), (t.apiReady = !1), (t.apiInfo = null), (window.MOH_LAB_API_URL = ""), window.__EH_SERVICE__.close());
              const _ = l[0] || "خدمة نقل الشيت غير متاحة.";
              throw (c("err", _), new Error(_));
            })().finally(() => {
              t.apiProbe = null;
            })),
          t.apiProbe);
    }
    function c(e, o) {
      t.apiStatus = { kind: e, text: o };
      const r = document.getElementById("labRefApiState");
      if ((r && ((r.className = "labref-api-state " + (e || "")), (r.textContent = o || "")), "err" === e)) {
        const e = document.querySelector(".labref-connection");
        e && (e.open = !0);
      }
    }
    (new Map(), (window.__labReviewModel = {}), (window.__labLiveMonitorV42 = { check: () => window.__opmEnsureLabSources?.() }));
  })();
  !(function () {
    "use strict";
    if (window.__DAILY_LAB_V36_CLEAN__) return;
    window.__DAILY_LAB_V36_CLEAN__ = !0;
    const e = () => document.getElementById("dailyLabDashboard"),
      t = () => "dailyLab" === document.body?.dataset.activeTab && "chronic" !== document.body?.dataset.activeInitiative;
    let a = 0;
    function o(t) {
      const a = e();
      if (!a) return;
      a.classList.toggle("lab-full", !!t);
      const o = document.getElementById("labCompactView"),
        n = document.getElementById("labAllView");
      (o && (o.classList.toggle("active", !t), o.setAttribute("aria-pressed", String(!t))),
        n && (n.classList.toggle("active", !!t), n.setAttribute("aria-pressed", String(!!t))));
    }
    function n() {
      if (!t()) return;
      const a = e();
      if (!a) return;
      const n = a.querySelector(".moh-source-bar .ref-source-label strong");
      n && "تسليم العينات · متابعة التسجيل" !== n.textContent && (n.textContent = "تسليم العينات · متابعة التسجيل");
      const d = a.querySelector(".moh-results .dl-box-h");
      if (d) {
        if (!a.querySelector('table[data-lab-review="11"]') && !d.querySelector(".lab-table-actions")) {
          const e = document.createElement("div");
          ((e.className = "lab-table-actions"),
            (e.innerHTML =
              '<button type="button" id="labCompactView" class="active" aria-pressed="true">مختصر المقارنة</button><button type="button" id="labAllView" aria-pressed="false">كل التفاصيل</button>'),
            d.appendChild(e),
            document.getElementById("labCompactView").addEventListener("click", () => o(!1)),
            document.getElementById("labAllView").addEventListener("click", () => o(!0)));
        }
        if ((o(a.classList.contains("lab-full")), !document.getElementById("labRefUploadV31")))
          try {
            window.__labReviewModel?.prepareUpload?.();
          } catch (a) {}
      }
    }
    function d() {
      (clearTimeout(a), (a = setTimeout(n, 60)));
    }
    function i() {
      const a = e();
      a &&
        (new MutationObserver(() => {
          t() && d();
        }).observe(a, { childList: !0, subtree: !0 }),
        document.addEventListener(
          "click",
          (e) => {
            e.target.closest?.(
              '[data-dashboard-tab="dailyLab"],#mohRefresh,#mohToday,#mohView,#mohResetScope,[data-moh-provider],[data-moh-day],[data-moh-card],[data-moh-workplace]',
            ) && setTimeout(d, 100);
          },
          !0,
        ),
        document.addEventListener(
          "change",
          (e) => {
            ["mohMonth", "mohFrom", "mohTo", "mohType", "mohEmployment"].includes(e.target?.id) && setTimeout(d, 80);
          },
          !0,
        ),
        document.addEventListener("mohLabUpdated", d),
        document.addEventListener("labHandoverUpdated", d),
        document.addEventListener("dataUpdated", d),
        d());
    }
    "loading" === document.readyState ? document.addEventListener("DOMContentLoaded", i, { once: !0 }) : i();
  })();
} catch (error) {
  console.error("OPM startup: opm-js-bundle-14-v71.js", error);
}

/* opm-js-bundle-15-v71.js */
try {
  /* opm-v52-tests-audit-v42-598d4d80451a.js */
  !(function () {
    "use strict";
    const e = (s) => String(s ?? "").trim(),
      t = (s) => Number(s || 0).toLocaleString("en-US");
    function n() {
      return window.__analysisSemantic;
    }
    function o(s, u) {
      if (window.__opmTargetV44) return window.__opmTargetV44.classify(s, u);
      const A = n();
      return s.some((s) => A.requiredBy(u, s))
        ? s.some((s) => A.resultBy(u, s))
          ? "done"
          : s.some((s) => /^(?:done|تم التنفيذ|تم التنفيذ وظهرت نتيجة|منفذ)$/i.test(e("FIT" === u ? s.fitStatus : s.psaStatus)))
            ? "completed"
            : s.some((s) => A.startedBy(u, s) && ("FIT" !== u || "received" !== A.fitCupStage(s))) ||
                s.some((s) => window.__labLedger?.has?.(s.sap, u, s.nid))
              ? "started"
              : "pending"
        : "excluded";
    }
    function r(s) {
      const u = (function (s) {
          const u = s.map((s, u) => u),
            A = new Map();
          function r(s) {
            for (; u[s] !== s; ) ((u[s] = u[u[s]]), (s = u[s]));
            return s;
          }
          function a(s, A) {
            u[r(A)] = r(s);
          }
          s.forEach((s, u) => {
            const w = e(s.sap).replace(/\s+/g, "").replace(/\.0$/, "").toLowerCase(),
              f = e(s.nid).replace(/\D/g, "");
            for (const s of [w ? "sap:" + w : "", f ? "nid:" + f : ""].filter(Boolean)) A.has(s) ? a(u, A.get(s)) : A.set(s, u);
          });
          const w = new Map();
          return (
            s.forEach((s, u) => {
              const A = r(u);
              (w.has(A) || w.set(A, []), w.get(A).push(s));
            }),
            [...w.values()]
          );
        })(s).map((s) => ({ items: s, row: s[0], FIT: o(s, "FIT"), PSA: o(s, "PSA") })),
        A = {
          people: u,
          rows: s.length,
          unique: u.length,
          duplicates: s.length - u.length,
          missing: 0,
          conflicts: 0,
          FIT: { required: 0, done: 0, completed: 0, refused: 0, started: 0, pending: 0, incomplete: 0 },
          PSA: { required: 0, done: 0, completed: 0, refused: 0, started: 0, pending: 0, incomplete: 0 },
          fitOnly: 0,
          psaOnly: 0,
          both: 0,
          pendingPeople: 0,
        };
      for (const s of u) {
        for (const u of ["FIT", "PSA"]) "excluded" !== s[u] && (A[u].required++, A[u][s[u]]++);
        ("pending" === s.FIT && "pending" === s.PSA
          ? A.both++
          : "pending" === s.FIT
            ? A.fitOnly++
            : "pending" === s.PSA && A.psaOnly++,
          s.items.some((s) => e(s.sap) || e(s.nid)) || A.missing++,
          new Set(s.items.map((s) => e(s.nid).replace(/\D/g, "")).filter(Boolean)).size > 1 && A.conflicts++);
      }
      for (const s of ["FIT", "PSA"]) A[s].incomplete = A[s].pending + A[s].started;
      return ((A.pendingPeople = A.fitOnly + A.psaOnly + A.both), A);
    }
    function a() {
      return r(
        (function () {
          let s = "undefined" != typeof DATA && Array.isArray(DATA) ? DATA : [];
          const u = document.body.dataset.activeRegion || window.__dashboardRegion || "all",
            A = window.__banhaQalyoubSubFilter || "all";
          return (
            "بنها_قليوب" === u &&
              "all" !== A &&
              (s = s.filter((s) =>
                "qalyoub" === A
                  ? /قليوب|qalyoub|qalyub|qalub/i.test(e(s.empStatus))
                  : /بنها|banha|benha/i.test(e(s.empStatus)) && !/قليوب|qalyoub|qalyub|qalub/i.test(e(s.empStatus)),
              )),
            s
          );
        })(),
      );
    }
    let s = null;
    for (const u of [
      "dataUpdated",
      "attendanceUpdated",
      "labHandoverUpdated",
      "referenceWorkforceUpdated",
      "lookupUpdated",
      "mohLabUpdated",
      "opmExcelSyncUpdated",
    ])
      document.addEventListener(u, () => {
        s = null;
      });
    function i() {
      const u = "undefined" != typeof DATA && Array.isArray(DATA) ? DATA : [],
        A = [
          window.__dataRevision || 0,
          window.__LAB_HANDOVER_REVISION__ || 0,
          document.body.dataset.activeRegion || window.__dashboardRegion || "all",
          window.__banhaQalyoubSubFilter || "all",
          u.length,
        ].join("|");
      if (
        !s ||
        s.rows !== u ||
        s.master !== window.__ALL_DATA_MASTER ||
        s.key !== A ||
        s.first !== u[0] ||
        s.last !== u[u.length - 1] ||
        s.semantic !== n()
      ) {
        const w = a();
        s = {
          rows: u,
          master: window.__ALL_DATA_MASTER,
          key: A,
          first: u[0],
          last: u[u.length - 1],
          semantic: n(),
          value: { FIT: w.FIT, PSA: w.PSA, pendingPeople: w.pendingPeople },
        };
      }
      return s.value;
    }
    function d(s) {
      const u = n(),
        A = {
          rows: s.length,
          FIT: { required: 0, done: 0, completed: 0, refused: 0, started: 0, pending: 0, incomplete: 0 },
          PSA: { required: 0, done: 0, completed: 0, refused: 0, started: 0, pending: 0, incomplete: 0 },
        };
      for (const w of s) for (const s of ["FIT", "PSA"]) u.requiredBy(s, w) && (A[s].required++, A[s][o([w], s)]++);
      for (const s of ["FIT", "PSA"]) A[s].incomplete = A[s].pending + A[s].started;
      return A;
    }
    function l() {
      const s = Array.isArray(window.__ALL_DATA_RAW) ? window.__ALL_DATA_RAW : [],
        u = Array.isArray(window.__ALL_DATA_MASTER) ? window.__ALL_DATA_MASTER : [];
      return { raw: d(s), master: r(u), current: a(), hasRaw: s.length > 0, hasMaster: u.length > 0 };
    }
    function p(s, u) {
      const A = new Map();
      for (const w of s.people) {
        if ("pending" !== w.FIT && "pending" !== w.PSA) continue;
        const s =
          ("workplace" === u
            ? e(w.row.workplace)
            : "empStatus" === u
              ? e(w.row.empStatus)
              : window.__orgFilters
                ? e(window.__orgFilters.value(w.row, u))
                : e(w.row[u])) || "غير محدد";
        A.has(s) || A.set(s, { label: s, people: 0, FIT: 0, PSA: 0, both: 0 });
        const f = A.get(s);
        (f.people++,
          "pending" === w.FIT && f.FIT++,
          "pending" === w.PSA && f.PSA++,
          "pending" === w.FIT && "pending" === w.PSA && f.both++);
      }
      return [...A.values()].sort((s, u) => u.people - s.people || s.label.localeCompare(u.label, "ar"));
    }
    function c() {
      if (!n()) return;
      const s = i(),
        u = s.FIT.required + s.PSA.required,
        A = s.FIT.done + s.PSA.done;
      for (const [w, f] of Object.entries({
        testsTotalCount: t(s.FIT.incomplete + s.PSA.incomplete),
        testsTotalFit: t(s.FIT.incomplete),
        testsTotalPsa: t(s.PSA.incomplete),
        testsTotalDone: t(A),
        testsTotalPct: (u ? (A / u) * 100 : 0).toFixed(1) + "%",
      })) {
        const s = document.getElementById(w);
        s && (s.textContent = f);
      }
      const w = document.getElementById("testsCombinedExportBtn");
      w && (w.textContent = "⇩ تصدير «لم يبدأ» • " + t(s.pendingPeople) + " شخص");
    }
    ((window.__testsAudit = {
      model: a,
      classify: o,
      aggregate: r,
      sources: l,
      breakdown: p,
      render: c,
      appendSheets: function (s) {
        const u = a(),
          A = l(),
          w = [
            [
              "حالات_التحاليل",
              [
                [
                  "التحليل",
                  "كل المطلوب",
                  "نتائج سليمة",
                  "Done بلا نتيجة سليمة",
                  "رفض التحليل",
                  "قيد التنفيذ",
                  "لم يبدأ",
                  "غير مكتمل",
                ],
                ...["FIT", "PSA"].map((s) => [
                  s,
                  u[s].required,
                  u[s].done,
                  u[s].completed,
                  u[s].refused,
                  u[s].started,
                  u[s].pending,
                  u[s].incomplete,
                ]),
              ],
            ],
            [
              "تدقيق_المصدر",
              [
                ["المرحلة", "السجلات أو الأشخاص", "FIT مطلوب", "PSA مطلوب"],
                [
                  "خام المصدر",
                  A.hasRaw ? A.raw.rows : "غير متاح",
                  A.hasRaw ? A.raw.FIT.required : "غير متاح",
                  A.hasRaw ? A.raw.PSA.required : "غير متاح",
                ],
                [
                  "الكل بلا تكرار",
                  A.hasMaster ? A.master.unique : "غير متاح",
                  A.hasMaster ? A.master.FIT.required : "غير متاح",
                  A.hasMaster ? A.master.PSA.required : "غير متاح",
                ],
                ["النطاق الحالي", u.unique, u.FIT.required, u.PSA.required],
                ["المرجع المقدم من المستخدم", "raw", 5239, 1986],
                ["تعريف المرجع", "incomplete"],
                ["المطابقة تحتاج نفس نطاق وتعريف المصدر"],
              ],
            ],
          ];
        for (const [s, A] of [
          ["department", "الإدارات"],
          ["building", "المباني"],
          ["group", "المجموعات"],
          ["activity", "الأنشطة"],
          ["workplace", "المواقع"],
          ["empStatus", "التشغيل"],
        ])
          w.push([
            A,
            [
              ["التقسيم", "أشخاص بلا تكرار", "FIT لم يبدأ", "PSA لم يبدأ", "التحليلان"],
              ...p(u, s).map((s) => [s.label, s.people, s.FIT, s.PSA, s.both]),
            ],
          ]);
        for (const [u, A] of w) {
          const w = XLSX.utils.aoa_to_sheet(A);
          (window.__prepareExcelSheet && window.__prepareExcelSheet(w, A),
            (w["!cols"] = A[0].map((s, u) => ({ wch: 0 === u ? 38 : 22 }))),
            XLSX.utils.book_append_sheet(s, w, u));
        }
      },
    }),
      document.addEventListener("dataUpdated", () => window.__scheduleTestsRender?.(!0)),
      document.addEventListener("change", (s) => {
        s.target && "banhaQalyoubSubFilter" === s.target.id && c();
      }));
  })(); /* opm-unified-bar-v608.js */
  (() => {
    "use strict";
    if (window.__OPM_UNIFIED_BAR_V1__) return;
    window.__OPM_UNIFIED_BAR_V1__ = !0;
    const e = [
        ["oncology", "الأورام"],
        ["chronic", "الأمراض المزمنة"],
        ["lab", "بيانات المعمل"],
        ["labRefs", "تسجيلات ومقارنة المعمل"],
        ["attendance", "الحضور"],
        ["reference", "البيانات المرجعية"],
        ["checkup", "الدوري والمبادرة والسمعيات"],
        ["clinical", "متابعة الفحوصات"],
      ],
      t = {
        idle: "بانتظار القراءة",
        loading: "جارٍ الفحص",
        ok: "متاح",
        failed: "تعذرت القراءة",
        stale: "تعذّر تأكيد أحدث بيانات",
        unavailable: "المصدر غير مكتمل",
      },
      n = (e = Date.now()) =>
        new Date(e).toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Cairo" }),
      o = (e) => document.getElementById(e),
      a = (e) =>
        String(e ?? "")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 220),
      i = () => !document.hidden && !1 !== navigator.onLine && !!window.opmClinicalScope27();
    let r,
      s,
      c,
      d,
      l,
      u,
      p,
      m = !1,
      f = null,
      h = "",
      w = "",
      g = new Set(),
      _ = new Set(),
      b = !1 !== navigator.onLine;
    const y = new Map();
    function S(e, t) {
      const n = o(e),
        i = a(n?.textContent);
      return {
        loaded: t,
        loading: !!n?.classList.contains("loading"),
        cached: /نسخة (?:محفوظة|محلية)|تحديث جديد/.test(i),
        error: n?.classList.contains("error") ? i : "",
        message: i,
      };
    }
    const C = {
      oncology: () => S("dualCancerStatus", !!window.__ALL_DATA_MASTER?.length),
      chronic: () => {
        const e = S("dualChronicStatus", !!window.chronicIsLoaded?.() || !!window.chronicHasRows?.()),
          t = window.__chronicSheet?.state;
        return { ...e, loading: e.loading || t?.loading, error: t?.error || e.error };
      },
      lab: () => window.__mohLab?.info?.(),
      labRefs: () => {
        const e = window.__labReviewModel?.sourceInfo?.(),
          t = window.__mohLab?.info?.();
        return {
          ...e,
          loaded: !!e?.coherent,
          cached: e?.fromCache || t?.cached,
          loading: e?.loading || t?.loading,
          error: e?.error || t?.error || e?.cohortError,
          missing: !e?.coherent && e?.referenceLoaded && !t?.loading && !!t?.error,
        };
      },
      attendance: () => window.__ATTENDANCE_STATE__,
      reference: () => window.__LOOKUP_STATE__,
      checkup: () => {
        const e = window.__CHECKUP_EXECUTION_STATE__,
          t = window.__LOOKUP_STATE__;
        return {
          ...e,
          loaded: !!e?.loaded && !!window.__REFERENCE_WORKFORCE_READY__,
          loading: e?.loading || t?.loading,
          cached: e?.cached || t?.cached,
          error: e?.error || t?.error,
        };
      },
      clinical: () => window.__clinicalMOH?.info?.(),
      oncologyReference: () => {
        const e = window.__opmOncologyReference?.status?.();
        return { ...e, loaded: !!e?.ready };
      },
      sapClock: () => window.__checkupSapClockState,
    };
    function v(e, t = !1) {
      const n = C[e]?.() || {},
        o = y.get(e),
        i = a(n.error || o?.error),
        r = !(!n.loading && !o?.running),
        s = t && g.has(e),
        c = t && _.has(e),
        d = !!n.loaded;
      let l = "idle",
        u = n.message || (["lab","labRefs","checkup","clinical","chronic"].includes(e) ? "يُقرأ عند فتح القسم أو طلب التحديث" : "لم يتم التحقق بعد");
      if (b)
        if (r || s) ((l = "loading"), (u = "جارٍ التحقق من المصدر" + (d ? " · البيانات المعروضة مكتملة" : "")));
        else if (i) {
          const e = d && (o?.failures || 0) < 2 && b;
          ((l = e ? "loading" : d ? "stale" : n.missing ? "unavailable" : "failed"),
            (u = e ? "آخر قراءة مكتملة معروضة · جارٍ إعادة التحقق تلقائيًا" : i));
        } else if (c || n.pendingCheck) {
          const e = (o?.failures || 0) >= 2;
          ((l = d ? (e ? "stale" : "ok") : "unavailable"),
            (u = d ? (e ? "التحقق مؤجل · تتم إعادة المحاولة تلقائيًا" : "البيانات متاحة") : "بانتظار اكتمال القراءة الأولى"));
        } else if (n.cached || n.fromCache) {
          const e = (o?.failures || 0) >= 2;
          ((l = e ? "stale" : "loading"),
            (u = e ? "تعذّر تأكيد أحدث نسخة؛ آخر قراءة مكتملة معروضة" : "آخر قراءة مكتملة معروضة · جارٍ تأكيد التحديثات"));
        } else d && ((l = "ok"), (u = n.message || "البيانات متاحة"));
      else ((l = d ? "stale" : "failed"), (u = "الاتصال منقطع" + (d ? " · آخر نسخة مكتملة معروضة" : "")));
      return { complete: d, status: l, loading: b && (r || s), message: a(u), time: o?.time || "" };
    }
    function k() {
      return Object.fromEntries(e.map(([e]) => [e, v(e, !0)]));
    }
    function E() {
      if (!r) return;
      const a = k(),
        i = Object.values(a),
        m = i.filter((e) => e.complete).length,
        g = i.filter((e) => ["failed", "unavailable"].includes(e.status)).length,
        _ = i.filter((e) => "stale" === e.status).length,
        y = !b || !!w || _ > 0,
        S = i.filter((e) => e.loading).length,
        C = !!f || S > 0,
        v = e.length,
        E = [
          m + " من " + v + " مصادر جاهزة للعرض",
          _ ? "تحتاج إعادة تحقق: " + _ : "",
          g ? g + " تعذرت قراءتها" : "",
          S ? S + " قيد التحقق" : f ? "جارٍ التحقق" : "",
        ]
          .filter(Boolean)
          .join(" · "),
        L = "معروض " + m + "/" + v;
      (d.textContent !== L && (d.textContent = L),
        (d.dataset.complete = String(m === v)),
        (d.title = E),
        c.setAttribute("aria-label", "تحديثات الموقع · " + E),
        l.style.setProperty("--sync-progress", (m / v) * 360 + "deg"),
        (l.dataset.tone = g && b ? "error" : y ? "warning" : C ? "loading" : m ? "ok" : "idle"),
        (l.dataset.complete = String(m === v && !y && !C)),
        (l.textContent = "true" === l.dataset.complete ? "✓" : ""),
        (p.disabled = !!f),
        (p.dataset.busy = String(!!f)),
        (p.querySelector(".opm-unified-update-text").textContent = f ? "جارٍ الفحص" : "تحديث"));
      const T = o("dualUpdateNotice");
      T && (T.hidden = !0);
      let A = 0;
      for (const e of window.__opmGatewayRequests?.values() || [])
        e.retired ||
          !e.hash ||
          e.endpoint !== window.OPM_GATEWAY_URL ||
          e.checkFailed ||
          (A = Math.max(A, Number(e.lastContentCheckedAt) || 0));
      const x = _ ? "تعذّر تأكيد تحديث " + _ + " مصادر" : "",
        R = b
          ? C
            ? (S ? "جارٍ التحقق · " + S : "جارٍ التحقق") + (_ ? " · تنبيهات بالمصادر: " + _ : "")
            : x ||
              (y
                ? "التحقق مؤجل لبعض المصادر"
                : A
                  ? "آخر تحقق · " + n(A)
                  : h
                    ? "آخر فحص · " + h
                    : m === v
                      ? ""
                      : "بانتظار المصادر")
          : "الاتصال منقطع";
      if ((u.textContent !== R && (u.textContent = R), (u.title = w || u.textContent), !s.hidden))
        for (const [n] of e) {
          const e = s.querySelector('[data-source="' + n + '"]'),
            o = a[n],
            i = e.querySelector(".opm-detail-status");
          ((e.dataset.available = String(o.complete)), (i.dataset.status = o.status), (i.textContent = t[o.status]));
          const r = e.querySelector(".opm-detail-description");
          ((r.textContent = o.message + (o.time ? " · " + o.time : "")), (e.title = r.textContent));
        }
    }
    function L() {
      r &&
        !m &&
        ((m = !0),
        requestAnimationFrame(() => {
          ((m = !1), E());
        }));
    }
    const T = {
        attendance: (e) => window.loadAttendanceFromSheet(!0, e),
        reference: (e) => window.loadLookupSheet(!0, e),
        labComparison: (e) => window.__opmRefreshLabGroup(e),
        chronic: () => window.__opmRefreshChronicLive(),
        checkup: async (e) => {
          const t = await window.loadCheckupSourceSheets(!0, e);
          return !!t?.loaded && !t.error && !t.cached;
        },
        clinical: async () => {
          const e = await window.__clinicalMOH.load(!0);
          return !!e?.loaded && !e.error;
        },
        oncology: () => window.__opmRefreshOncologyLive(),
        oncologyReference: (e) => window.__opmOncologyReference.refresh(!0, e),
        sapClock: (e) => window.__checkupRefreshSapClock(!0, e),
      },
      A = (e) => ("labComparison" === e ? ["lab", "labRefs"] : [e]),
      x = [],
      R = new Map();
    let U = 0,
      M = 0,
      O = !1;
    function D() {
      for (; U < 5 && x.length; ) {
        const e = x.shift(),
          t = A(e.key);
        if (i()) {
          U++;
          for (const e of t) y.set(e, { ...y.get(e), running: !0, error: "" });
          (L(),
            Promise.resolve()
              .then(() => T[e.key](e.plan))
              .then(
                (n) => {
                  ((e.success =
                    !1 !== n &&
                    t.every((e) => {
                      const t = C[e]?.();
                      return !(!t?.loaded || t.error || t.cached || t.fromCache);
                    })),
                    "checkup" === e.key && (e.success = !0 === n));
                },
                (t) => {
                  e.error = a(t?.message || t);
                },
              )
              .finally(() => {
                for (const o of t) {
                  const t = y.get(o);
                  if (!t) continue;
                  const a = v(o),
                    i = e.success && a.complete ? 0 : Math.min(5, (t.failures || 0) + 1);
                  y.set(o, {
                    running: !1,
                    error: e.error || "",
                    failures: i,
                    next: Date.now() + (i ? Math.min(9e4, 1 === i ? 2e3 : 2e3 * 2 ** i) : 15e3),
                    time: e.success && a.complete ? n() : t.time,
                  });
                }
                (U--, R.delete(e.key), e.resolve(!0 === e.success), D(), !O && i() && setTimeout(() => q(), 120), L());
              }));
        } else (R.delete(e.key), e.resolve(!1));
      }
    }
    function I(e, t, n = !1) {
      if ((("lab" !== e && "labRefs" !== e) || (e = "labComparison"), !T[e] || !i())) return Promise.resolve(!1);
      if (R.has(e)) {
        const t = x.findIndex((t) => t.key === e);
        return (t > 0 && n && x.unshift(x.splice(t, 1)[0]), R.get(e));
      }
      const o = new Promise((o) => {
        const a = { key: e, plan: t, resolve: o };
        n ? x.unshift(a) : x.push(a);
      });
      return (R.set(e, o), D(), o);
    }
    // The status bar is not a reason to download all medical sheets. The base
    // workspace needs these three feeds; fetch the rest only for a consumer or
    // for explicit refresh. Annual labView owns its own retries and aborts.
    const baseSources = ["oncology","reference","attendance"];
    const P = [...baseSources,"labComparison","chronic","checkup","clinical"];
    function requestedSources(manual) {
      if (manual) return P;
      const state=document.body.dataset;
      if (state.checkupsOpen==="1") return ["checkup",...baseSources];
      if (state.activeInitiative==="chronic") return ["chronic",...baseSources];
      switch (state.activeTab) {
        case "regionalDaily": return ["checkup","labComparison",...baseSources];
        case "tests": return ["labComparison",...baseSources];
        case "clinical": return ["clinical",...baseSources];
        default: return baseSources;
      }
    }
    function q(e = !1) {
      if (!i() || O) return [];
      if (!e && "journey" === document.body.dataset.activeTab) return [];
      // Explicit refresh of every source must also re-read complete feeds.
      // Existing queued/running work is joined, never started in parallel.
      if(e)return requestedSources(true).filter(key=>R.has(key)||A(key).every(source=>!C[source]?.()?.loading)).map(key=>I(key,undefined,true));
      const t = requestedSources(e).filter(
        (t) =>
          !R.has(t) &&
          A(t).some((t) => {
            const n =
                "checkup" === t && window.__CHECKUP_EXECUTION_STATE__?.loaded
                  ? { complete: !0, status: window.__CHECKUP_EXECUTION_STATE__.cached ? "stale" : "ok" }
                  : v(t),
              o = C[t]?.() || {},
              a = y.get(t);
            return (
              !!(!o.loading && !a?.running) &&
              (function (e, t) {
                if (!t.complete) return !0;
                const n = C[e]?.() || {},
                  o = !(!n.cached && !n.fromCache);
                if (("stale" !== t.status && !o) || "oncology" === e || "chronic" === e) return !1;
                const a = "labRefs" === e ? "labRefs" : e;
                return ![...(window.__opmGatewayRequests?.values() || [])].some((e) => e.source === a && e.hash && !e.retired);
              })(t, n) &&
              (e || Date.now() >= (a?.next || 0))
            );
          }),
      );
      return (e ? t : t.slice(0, Math.max(0, 5 - R.size))).map((e) => I(e));
    }
    function N() {
      (q(), clearTimeout(M), O || (M = setTimeout(N, 4e3)));
    }
    async function H() {
      if (f || !i()) return f;
      const e = q(!0);
      return (
        (f = Promise.allSettled([
          ...e,
          window.__opmRefreshOrderEvents27?.(),
          window.__opmChangeWatcher?.tick?.({ force: !0 }),
          window.checkForDataUpdates?.({ showChecking: !0, applyNow: !0 }),
        ])
          .then(() => {
            h = n();
          })
          .finally(() => {
            ((f = null), L());
          })),
        L(),
        f
      );
    }
    function F(e = s.hidden) {
      if (((s.hidden = !e), c.setAttribute("aria-expanded", String(e)), !e)) return;
      E();
      const t = c.getBoundingClientRect(),
        n = Math.min(744, innerWidth - 24);
      ((s.style.left = Math.max(12, Math.min(innerWidth - n - 12, t.right - n)) + "px"), (s.style.width = n + "px"));
      const o = s.getBoundingClientRect().height;
      s.style.top = (t.bottom + o + 8 < innerHeight ? t.bottom + 6 : Math.max(8, t.top - o - 6)) + "px";
    }
    function B() {
      if (((r = o("dualRefreshBar")), !r)) return;
      (r.setAttribute("aria-label", "تحديثات الموقع الموحدة"), r.setAttribute("role", "group"));
      const t = document.createElement("div");
      ((t.id = "opm-unified-controls"),
        (t.style.cssText = "display:contents"),
        (t.innerHTML =
          '<button type="button" id="opm-unified-summary" class="opm-unified-summary" aria-expanded="false" aria-controls="opm-unified-details"><span class="opm-unified-dot" data-tone="idle" aria-hidden="true"></span><span class="opm-unified-name">تحديثات الموقع</span><span class="opm-unified-count" dir="ltr">جارٍ فحص الحالة…</span><span class="opm-unified-arrow" aria-hidden="true">▾</span></button><span class="opm-unified-time" role="status"></span><button class="opm-unified-update" type="button" id="opm-unified-update" aria-label="فحص تحديثات مصادر الموقع"><span class="opm-unified-update-icon" aria-hidden="true">↻</span><span class="opm-unified-update-text">تحديث</span></button>'),
        r.append(t),
        (c = o("opm-unified-summary")),
        (d = c.querySelector(".opm-unified-count")),
        (l = c.querySelector(".opm-unified-dot")),
        (u = r.querySelector(".opm-unified-time")),
        (p = o("opm-unified-update")),
        (s = document.createElement("div")),
        (s.id = "opm-unified-details"),
        (s.hidden = !0),
        s.setAttribute("role", "region"),
        s.setAttribute("aria-label", "تفاصيل حالة مصادر البيانات"),
        (s.innerHTML =
          '<div class="opm-detail-head"><b>تفاصيل التحديثات</b><button type="button" class="opm-detail-close" aria-label="إغلاق التفاصيل">×</button></div><div class="opm141-source-grid"></div>'));
      const n = s.querySelector(".opm141-source-grid");
      for (const [t, o] of e) {
        const e = document.createElement("button");
        ((e.type = "button"),
          (e.className = "opm-detail-entry"),
          (e.dataset.source = t),
          e.setAttribute("aria-expanded", "false"),
          (e.innerHTML =
            '<span class="opm-detail-source"></span><span class="opm-detail-status"></span><span class="opm-detail-description"></span>'),
          (e.firstChild.textContent = o),
          (e.onclick = () => e.setAttribute("aria-expanded", String(e.classList.toggle("is-expanded")))),
          n.append(e));
      }
      (document.body.append(s),
        r.classList.add("opm-unified-ready"),
        (c.onclick = () => F()),
        (p.onclick = H),
        (s.querySelector(".opm-detail-close").onclick = () => F(!1)),
        document.addEventListener(
          "pointerdown",
          (e) => {
            s.hidden || s.contains(e.target) || c.contains(e.target) || F(!1);
          },
          { passive: !0 },
        ),
        document.addEventListener("keydown", (e) => {
          "Escape" !== e.key || s.hidden || (F(!1), c.focus());
        }),
        window.addEventListener(
          "scroll",
          (e) => {
            s.hidden || s.contains(e.target) || F(!1);
          },
          { capture: !0, passive: !0 },
        ),
        window.addEventListener(
          "resize",
          () => {
            s.hidden || F(!0);
          },
          { passive: !0 },
        ));
      for (const e of [
        "attendanceStatusChanged",
        "attendanceUpdated",
        "mohLabUpdated",
        "mohLabSettled",
        "opmExcelSyncUpdated",
        "opmLabSnapshotUpdated",
        "labHandoverUpdated",
        "labReviewSourceUpdated",
        "lookupUpdated",
        "lookupStatusChanged",
        "referenceWorkforceUpdated",
        "checkupSourcesUpdated",
        "checkupSourcesLoading",
        "checkupSourcesStatus",
        "clinicalMohUpdated",
        "opmGatewaySettled",
        "dataUpdated",
        "chronicDataUpdated",
        "elAuthStateChanged",
      ])
        document.addEventListener(e, L);
      const a = new MutationObserver(L);
      for (const e of ["dualCancerStatus", "dualChronicStatus", "dualRefreshTime"]) {
        const t = o(e);
        t && a.observe(t, { subtree: !0, childList: !0, characterData: !0, attributes: !0, attributeFilter: ["class", "title"] });
      }
      E();
    }
    ((window.__OPM_UNIFIED_STATUS__ = { refresh: H, details: () => s && F(!0), getState: k }),
      (window.__opmLiveSync = {
        refreshAll: H,
        refreshSource: I,
        reportWatchStatus: function (e, t = [], n = []) {
          ((w = a(e)), (g = new Set(t.flatMap(A))), (_ = new Set(n.flatMap(A))), L());
        },
        inspectSource: v,
        runDue: N,
        confirmUnchanged: function (e, t) {
          return (
            L(),
            A(e).some((e) => {
              const t = v(e);
              return "stale" === t.status || "failed" === t.status || "unavailable" === t.status;
            }) && A(e).every((e) => Date.now() >= (y.get(e)?.next || 0))
              ? I(e, t)
              : null
          );
        },
        state: () => ({ active: U, queued: x.map((e) => e.key), jobs: [...y].map(([e, t]) => ({ key: e, ...t })) }),
        pause: () => {
          ((O = !0), clearTimeout(M));
        },
      }),
      window.addEventListener("offline", () => {
        ((b = !1), L());
      }),
      window.addEventListener("online", () => {
        ((b = !0), L(), N());
      }),
      window.OPMSessionModules.subscribe((e) => {
        clearTimeout(M);
        if (e.detail?.locked) {
          // A queued read belongs to this session only. Never let it start
          // with another user's token after unlock.
          for (const job of x.splice(0)) { R.delete(job.key);job.resolve(false); }
          y.clear();
          return;
        }
        M=setTimeout(N,2400);
      }),
      document.addEventListener("visibilitychange", () => {
        i() && !O && N();
      }),
      "loading" === document.readyState ? document.addEventListener("DOMContentLoaded", B, { once: !0 }) : B(),
      (M = setTimeout(N, 400)));
  })(); /* opm-v52-opm-v8-job-levels-fe512b831d0f.js */
  !(function () {
    "use strict";
    if (!document.getElementById("opmJobLevels")) return;
    const t = document.getElementById("opmLevelGrid"),
      n = document.getElementById("opmLevelTally"),
      o = document.getElementById("opmLevelPeople");
    let a = "",
      l = 60,
      r = "",
      s = !1,
      d = [],
      b = null;
    const i = (t) =>
        String(t ?? "").replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]),
      c = (t) => String(t ?? "").trim(),
      p = (t) => Number(t || 0).toLocaleString("en-US");
    function u() {
      try {
        return "undefined" != typeof DATA && Array.isArray(DATA) ? DATA : [];
      } catch (t) {
        return [];
      }
    }
    function m(t) {
      try {
        return "function" == typeof done && !!done(t);
      } catch (t) {
        return !1;
      }
    }
    function v(t) {
      return /^N-\d+$/i.test(t);
    }
    function g() {
      if (!a) return ((o.hidden = !0), void (o.innerHTML = ""));
      const n = d.find((t) => t.key === a),
        t = n?.rows || [];
      if (!n) return ((a = ""), void (o.hidden = !0));
      const r = t.slice(0, l);
      ((o.hidden = !1),
        (o.innerHTML =
          '<div class="opm-level-people-head"><div><strong>المستوى ' +
          i(a) +
          "</strong> <small>" +
          p(n.done) +
          " منفذ · " +
          p(n.total - n.done) +
          " متبقي · " +
          p(n.total) +
          ' إجمالي</small></div><button type="button" data-level-close>إغلاق</button></div><div class="opm-level-table" role="list"><div class="opm-level-record opm-level-record-head" aria-hidden="true"><strong>الاسم</strong><strong>SAP</strong><strong>مكان العمل</strong><strong>الوظيفة</strong><strong>الاستبيان</strong></div>' +
          r
            .map(
              (t) =>
                '<div class="opm-level-record" role="listitem"><span title="' +
                i(t.name || "—") +
                '">' +
                i(t.name || "—") +
                "</span><span>" +
                i(t.sap || "—") +
                "</span><span>" +
                i(t.workplace || "—") +
                "</span><span>" +
                i(t.jobAr || t.job || "—") +
                '</span><span class="opm-level-result' +
                (m(t) ? " done" : "") +
                '">' +
                (m(t) ? "منفذ" : "لم ينفذ") +
                "</span></div>",
            )
            .join("") +
          "</div>" +
          (t.length > r.length
            ? '<button class="opm-level-more" type="button" data-level-more>عرض المزيد (' + p(t.length - r.length) + ")</button>"
            : "")),
        o.querySelector("[data-level-close]")?.addEventListener("click", () => {
          ((a = ""), f());
        }),
        o.querySelector("[data-level-more]")?.addEventListener("click", () => {
          ((l += 60), g());
        }));
    }
    let paintedLevels = null;
    function f() {
      s = !1;
      if (
        document.body?.dataset.activeTab !== "survey" ||
        document.hidden ||
        document.documentElement.classList.contains("el-auth-locked")
      )
        return;
      const detailed = window.__OPM_SURVEY_TREE_V2__,
        prepared = detailed?.indexFor(u());
      if (window.__opmSurveyUsesDetailedView?.() && !prepared) return;
      (function () {
        const t = u(),
          n =
            (window.__dashboardRegion || "all") +
            "|" +
            (window.__regionBasis || "") +
            "|" +
            (window.__dataRevision || 0) +
            "|" +
            t.length;
        if (n === r && b === t) return;
        ((b = t), (r = n));
        if (prepared) {
          d = [...prepared.levels.values()].sort((x, y) => Number(x.key.slice(2)) - Number(y.key.slice(2)));
          return;
        }
        const o = new Map();
        for (const n of t) {
          const t = c(n.org).toUpperCase();
          if (!v(t)) continue;
          let a = o.get(t);
          (a || ((a = { key: t, total: 0, done: 0, rows: [] }), o.set(t, a)), a.total++, a.rows.push(n), m(n) && a.done++);
        }
        d = Array.from(o.values()).sort((t, n) => Number(t.key.slice(2)) - Number(n.key.slice(2)));
      })();
      if (paintedLevels && paintedLevels.rows === d && paintedLevels.selected === a && paintedLevels.limit === l) return;
      paintedLevels = { rows: d, selected: a, limit: l };
      ((n.textContent = d.length ? p(d.length) + " مستويات" : "لا توجد مستويات مسجلة"),
        (t.innerHTML = d.length
          ? d
              .map((t) => {
                const n = t.total ? (100 * t.done) / t.total : 0;
                return (
                  '<button type="button" class="opm-level-card" data-level="' +
                  i(t.key) +
                  '" aria-pressed="' +
                  (a === t.key) +
                  '" aria-label="المستوى ' +
                  i(t.key) +
                  "، " +
                  p(t.done) +
                  " منفذ من " +
                  p(t.total) +
                  '"><span class="opm-level-line"><span class="opm-level-name">' +
                  i(t.key) +
                  '</span><span class="opm-level-percent">' +
                  n.toFixed(0) +
                  '%</span></span><span class="opm-level-track"><i style="width:' +
                  Math.min(100, n).toFixed(1) +
                  '%"></i></span><span class="opm-level-foot"><span>' +
                  p(t.done) +
                  " منفذ</span><span>" +
                  p(t.total - t.done) +
                  " متبقي</span></span></button>"
                );
              })
              .join("")
          : '<span class="opm-level-empty">لا توجد مستويات N مسجلة في النطاق الحالي</span>'),
        t.querySelectorAll("[data-level]").forEach((t) =>
          t.addEventListener("click", () => {
            ((a = a === t.dataset.level ? "" : t.dataset.level), (l = 60), f());
          }),
        ),
        g());
    }
    function y() {
      s || ((s = !0), requestAnimationFrame(f));
    }
    function h() {
      ((r = ""), y());
    }
    ["dataUpdated", "referenceWorkforceUpdated", "lookupUpdated", "dashboardRegionChanged", "opmSurveyIndexUpdated"].forEach(
      (t) => document.addEventListener(t, h),
    );
    ["dashboardTabChanged", "visibilitychange"].forEach((event) => document.addEventListener(event, y));
    const L = window.renderSurveyProduction;
    if ("function" == typeof L && !L.__opmLevelWrapped) {
      const e = function () {
        const t = L.apply(this, arguments);
        return (y(), t);
      };
      ((e.__opmLevelWrapped = !0), (window.renderSurveyProduction = e));
    }
    ((window.__OPM_JOB_LEVELS__ = { refresh: h, stats: () => d.map(({ key, total, done }) => ({ key, total, done })) }),
      "loading" === document.readyState ? document.addEventListener("DOMContentLoaded", h, { once: !0 }) : h());
  })();
} catch (error) {
  console.error("OPM startup: opm-js-bundle-15-v71.js", error);
}

;document.dispatchEvent(new Event("labModulesReady27"));
