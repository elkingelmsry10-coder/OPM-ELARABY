/* OPM startup. Components execute in their original order. */

/* opm-js-bundle-08-v71.js */
try {
;/* opm-attendance-baseline-v170-eba6ab00012f.js */
(() => {
  "use strict";
  const e = (e) =>
    null == e
      ? ""
      : String(e)
          .normalize("NFKC")
          .replace(/[\u200e\u200f\uFEFF]/g, "")
          .trim();
  window.__opmSnapshotSignature = (t) =>
    JSON.stringify(
      (t || [])
        .map((t) =>
          JSON.stringify(
            Array.isArray(t)
              ? t.map(e)
              : Object.keys(t)
                  .sort()
                  .map((n) => [n, e(t[n])]),
          ),
        )
        .sort(),
    );
})(),
  (function () {
    "use strict";
    const e = "1OPM27_AUTHORIZED_MOH_______________________",
      t = "SAP_حضور_اليوم",
      n = e,
      o = "1641178878",
      r = "select * where A is not null",
      a =
        "https://docs.google.com/spreadsheets/d/" +
        e +
        "/gviz/tq?tqx=out:csv&headers=1&sheet=" +
        encodeURIComponent(t),
      i = "https://docs.google.com/spreadsheets/d/" + e + "/gviz/tq?tqx=out:csv&sheet=" + encodeURIComponent(t);
    encodeURIComponent(o), encodeURIComponent(r), encodeURIComponent(o), encodeURIComponent(r);
    let c = [],
      d = !1;
    function s() {
      try {
        const e = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Africa/Cairo",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
          }).formatToParts(new Date()),
          t = Object.fromEntries(e.map((e) => [e.type, e.value]));
        return t.year + "-" + t.month + "-" + t.day;
      } catch (e) {
        const t = new Date();
        return (
          t.getFullYear() +
          "-" +
          String(t.getMonth() + 1).padStart(2, "0") +
          "-" +
          String(t.getDate()).padStart(2, "0")
        );
      }
    }
    let u = !1,
      l = null,
      _ = 0,
      w = 0,
      p = 0,
      h = "",
      E = "",
      m = null,
      g = "";
    const f = "kv",
      A = "MOH_REFERENCE_ALL_COLUMNS_V4";
    const scope27 = () => window.opmClinicalScope27();
    function stamp27(){
      const scope=scope27(), sid=window.__opmAuthSid?.();
      return { scope, current:()=>!!scope && scope===scope27() && sid===window.__opmAuthSid?.() };
    }
    function valid27(snapshot,stamp){
      return !!snapshot && snapshot.schema27===1 && snapshot.owner27===stamp.scope && stamp.current();
    }
    function S() {
      return new Promise((e, t) => {
        try {
          const n = indexedDB.open("ELARABY_HEALTH_REFERENCE_CACHE_V2", 1),
            o = setTimeout(() => t(new Error("Cache timeout")), 5e3);
          n.addEventListener("success", () => clearTimeout(o)),
            n.addEventListener("error", () => clearTimeout(o)),
            (n.onblocked = () => {
              clearTimeout(o), t(new Error("Cache blocked"));
            }),
            (n.onupgradeneeded = () => {
              const e = n.result;
              e.objectStoreNames.contains(f) || e.createObjectStore(f);
            }),
            (n.onsuccess = () => e(n.result)),
            (n.onerror = () => t(n.error || new Error("IDB")));
        } catch (e) {
          t(e);
        }
      });
    }
    const T = Object.create(null),
      C = Object.create(null),
      y = [],
      R = Object.create(null);
    function v(e) {
      return String(e ?? "").trim();
    }
    function N() {
      return window.__opmReadGviz(
        "https://docs.google.com/spreadsheets/d/" + e + "/gviz/tq?sheet=" + encodeURIComponent(t) + "&headers=1",
        { priority: 0 },
      );
    }
    function O(e) {
      if (e.length < 2) throw new Error("شيت الحضور يجب أن يحتوي العمود A للساب والعمود B للحضور");
      return { id: 0, status: 1 };
    }
    function b(e) {
      if (/^\s*(?:<!doctype|<html|<head|<body)/i.test(e) || /accounts\.google\.com\/ServiceLogin/i.test(e))
        throw new Error("مصدر الحضور أعاد صفحة تسجيل دخول بدل البيانات. تحقق من صلاحية فتح الشيت.");
      const t = (function (e) {
        const t = [];
        let n = [],
          o = "",
          r = !1;
        for (let a = 0; a < e.length; a++) {
          const i = e[a];
          r
            ? '"' === i && '"' === e[a + 1]
              ? ((o += '"'), a++)
              : '"' === i
                ? (r = !1)
                : (o += i)
            : '"' === i
              ? (r = !0)
              : "," === i
                ? (n.push(o), (o = ""))
                : "\n" === i
                  ? (n.push(o), t.push(n), (n = []), (o = ""))
                  : "\r" !== i && (o += i);
        }
        return ("" !== o || n.length) && (n.push(o), t.push(n)), t.filter((e) => e.some((e) => "" !== v(e)));
      })(e);
      if (!t.length) throw new Error("لم يصل محتوى صالح من شيت الحضور");
      const n = O(t[0]);
      return t
        .slice(1)
        .map((e) => ({ id: P(e[n.id]), status: v(e[n.status]), stamp: v(e[7]) }))
        .filter((e) => /^\d+$/.test(e.id));
    }
    async function k(e) {
      if (window.OPM_GATEWAY_URL) return window.__opmReadGviz(e, { priority: 0, once: !0 });
      const t = new AbortController();
      let n;
      const o = new Promise((e, o) => {
        n = setTimeout(() => {
          t.abort(), o(new Error("انتهت مهلة تحميل شيت الحضور؛ أعد المحاولة."));
        }, 7e4);
      });
      try {
        return await Promise.race([
          (async () => {
            const n = await fetch(
              e +
                (e.includes("?") ? "&" : "?") +
                "t=" +
                Date.now() +
                "&_r=" +
                Math.random().toString(36).slice(2, 8),
              { cache: "no-store", credentials: "omit", mode: "cors", redirect: "follow", signal: t.signal },
            );
            if (!n.ok) throw new Error("تعذر تحميل شيت الحضور (HTTP " + n.status + ")");
            return await n.text();
          })(),
          o,
        ]);
      } finally {
        clearTimeout(n);
      }
    }
    function D(e) {
      var t = v(e)
        .replace(/[٠-٩]/g, function (e) {
          return String("٠١٢٣٤٥٦٧٨٩".indexOf(e));
        })
        .replace(/[۰-۹]/g, function (e) {
          return String("۰۱۲۳۴۵۶۷۸۹".indexOf(e));
        });
      if (/[eE][+-]?\d+$/.test(t)) {
        var n = Number(t);
        Number.isFinite(n) && (t = n.toFixed(0));
      }
      return t.replace(/\.0+$/, "").replace(/\D/g, "");
    }
    function P(e) {
      var t = D(e);
      return t ? t.replace(/^0+(?=\d)/, "") : "";
    }
    function L(e) {
      var t = D(e);
      return 14 === t.length ? t : "";
    }
    function I(e) {
      return v(e)
        .replace(/[\u200f\u200e\uFEFF]/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();
    }
    function U(e) {
      Object.keys(e).forEach(function (t) {
        delete e[t];
      });
    }
    function F(e) {
      return (
        (e.building ? 5 : 0) +
        (e.department ? 3 : 0) +
        (e.group ? 2 : 0) +
        (e.job ? 1 : 0) +
        (e.workplace && "طبي" !== I(e.workplace) ? 2 : 0)
      );
    }
    function K(e) {
      return I(
        [
          e.name,
          e.sap,
          e.nid,
          e.workplace,
          e.building,
          e.department,
          e.group,
          e.job,
          e.activity,
          e.residence,
          e.center,
          e.section,
          e.manager,
        ].join(" "),
      );
    }
    function j(e, T, C, R, y) {
      if (e && ((e.sap = P(e.sap)), (e.nid = L(e.nid)), e.sap || e.nid)) {
        e.__search = K(e);
        var t = e.sap ? T[e.sap] || (T[e.sap] = []) : null;
        t && t.push(e), e.nid && (C[e.nid] || (C[e.nid] = [])).push(e);
        var n = e.sap ? "S:" + e.sap : "N:" + e.nid;
        e.__key = n;
        var o = R[n];
        if (null == o) return (R[n] = y.length), void y.push(e);
        var r = y[o];
        F(e) > F(r)
          ? ((e.__variants = (r.__variants || [r]).concat([e])), (e.__search = K(e)), (y[o] = e))
          : ((r.__variants = r.__variants || [r]),
            r.__variants.push(e),
            [
              "activity",
              "residence",
              "center",
              "building",
              "department",
              "section",
              "manager",
              "group",
              "job",
              "name",
              "status",
              "gender",
              "workplace",
              "phone",
              "nid",
              "org",
            ].forEach(function (t) {
              !r[t] && e[t] && (r[t] = e[t]);
            }),
            (r.__search = K(r)));
      }
    }
    function M(e) {
      const t = P((e = e || {}).sap ?? e.SAP),
        n = L(e.nid ?? e.nationalId),
        o = (t ? T[t] : n ? C[n] : null) || [],
        r = new Set(o.map((e) => L(e.nid)).filter(Boolean)),
        a = new Set(o.map((e) => P(e.sap)).filter(Boolean));
      return r.size > 1 || a.size > 1 || (t && a.size && !a.has(t)) || (n && r.size && !r.has(n))
        ? null
        : o.slice().sort((e, t) => F(t) - F(e))[0] || null;
    }
    function B(e) {
      if (!e || "object" != typeof e) return e;
      var t = M(e);
      return t
        ? ((e.building = t.building || ""),
          (e.department = t.department || ""),
          (e.group = t.group || ""),
          (e.section = window.__opmReferenceOrg(e).section),
          (e.manager = window.__opmReferenceOrg(e).manager),
          (e["المبني"] = e.building),
          (e["المبنى"] = e.building),
          (e["الادارة"] = e.department),
          (e["الإدارة"] = e.department),
          (e["المجموعة"] = e.group),
          !v(e.activity) && t.activity && (e.activity = t.activity),
          !v(e.name) && t.name && (e.name = t.name),
          v(e.jobAr) || v(e.job) || !t.job || ((e.jobAr = t.job), (e.job = t.job)),
          !v(e.empStatus) && t.status && (e.empStatus = t.status),
          !v(e.workplace) && t.workplace && (e.workplace = t.workplace),
          !v(e.phone) && t.phone && (e.phone = t.phone),
          !v(e.nid) && t.nid && (e.nid = t.nid),
          !v(e.org) && t.org && (e.org = t.org),
          e)
        : e;
    }
    function Y(e, t, n, o) {
      const r =
        P(e) ||
        (function (e) {
          return v(e)
            .replace(/\u200f|\u200e/g, "")
            .replace(/\s+/g, "");
        })(e);
      if (r) {
        if (
          (window.ACTIVITY_BY_SAP || (window.ACTIVITY_BY_SAP = {}),
          window.RESIDENCE_CENTER_MAP || (window.RESIDENCE_CENTER_MAP = {}),
          t)
        ) {
          window.ACTIVITY_BY_SAP[r] = t;
          try {
            ACTIVITY_BY_SAP[r] = t;
          } catch (e) {}
        }
        if (n || o) {
          const t = window.RESIDENCE_CENTER_MAP[r] || ["", ""],
            a = [n || t[0] || "", o || t[1] || ""];
          window.RESIDENCE_CENTER_MAP[r] = a;
          try {
            RESIDENCE_CENTER_MAP[r] = a;
          } catch (e) {}
        }
      }
    }
    async function x(e, alive) {
      if (!e || e.length < 2) return 0;
      const t = (e[0] || []).map(v),
        n = (e) => I(e).replace(/\s+/g, ""),
        o = (e) => {
          for (const o of e) {
            const e = n(o),
              r = t.findIndex((t) => n(t) === e);
            if (r >= 0) return r;
          }
          return -1;
        };
      let r = 0;
      const a = o(["SAP", "sap", "الساب", "ساب", "رقم الساب", "المسلسل", "الرقم", "كود"]),
        i = o(["النشاط", "نشاط", "activity", "Activity"]),
        c = t
          .map((e, t) => ({ h: e, i: t }))
          .filter((e) => v(e.h))
          .slice(-2),
        d = (e) => {
          const t = c.find((t) => e.some((e) => n(e) === n(t.h)));
          return t ? t.i : -1;
        },
        s = d(["قرية السكن", "قرية", "مكان السكن", "محل السكن", "السكن", "village", "residence"]),
        u = d(["مركز السكن", "المركز", "مركز", "center"]);
      window.__REFERENCE_RESIDENCE_SCHEMA__ = {
        ready: s >= 0 && u >= 0 && s !== u,
        villageColumn: s,
        centerColumn: u,
        headers: c.map((e) => e.h),
      };
      const l = o(["المبني", "المبنى", "مبنى", "building", "Building"]),
        _ = o(["الادارة", "الإدارة", "ادارة", "إدارة", "department", "Department"]),
        w = o(["المجموعة", "مجموعة", "group", "Group"]),
        p = o(["الوظيفة بالعربي", "الوظيفة", "وظيفة", "job", "Job"]),
        h = o(["الاسم", "اسم", "name", "Name"]),
        E = o(["status", "Status", "الحالة", "موقف التشغيل"]),
        m = o(["gender", "Gender", "النوع"]),
        g = o(["workplace", "Work place", "مكان العمل", "موقع العمل", "الموقع"]),
        f = o(["work_mob", "رقم التليفون", "التليفون", "الموبايل", "phone", "Phone"]),
        A = o(["البطاقة", "رقم البطاقة", "nid", "NID", "الرقم القومي", "رقم قومي", "national id", "National ID"]),
        S = o(["org_depth", "org depth", "المستوى الوظيفي", "الدرجة الوظيفية"]),
        N = [
          ["الساب", a],
          ["الاسم", h],
          ["مكان العمل", g],
          ["المجموعة", w],
          ["الادارة", _],
          ["النشاط", i],
          ["الوظيفة بالعربي", p],
          ["المبنى", l],
          ["البطاقة", A],
          ["org_depth", S],
        ]
          .filter(function (e) {
            return e[1] < 0;
          })
          .map(function (e) {
            return e[0];
          });
      if (
        ((window.__REFERENCE_CHECKUP_SCHEMA__ = {
          ready: 0 === N.length,
          loading: !1,
          missing: N,
          headers: t.slice(),
          mode: "master-reference-only",
          executionSource: "external-sheets",
          columns: {
            section: 8,
            manager: 14,
            sap: a,
            name: h,
            gender: m,
            workplace: g,
            group: w,
            department: _,
            activity: i,
            job: p,
            building: l,
            phone: f,
            nid: A,
            org: S,
            residence: s,
            center: u,
          },
        }),
        N.length)
      )
        throw new Error("تبويب البيانات المرجعية غير صحيح: أعمدة ناقصة — " + N.join("، "));
      // Build new indexes privately. A yield never exposes a partially-built
      // workforce to eligibility, search, export or executive totals.
      const bySap=Object.create(null), byNid=Object.create(null), index=Object.create(null), people=[];
      const addresses=[];
      if(a>=0)r=a;
      let O=0, tick=performance.now();
      for (let t=1;t<e.length;t++) {
        if ((t&127)===0 && performance.now()-tick>=9) {
          if (window.scheduler?.yield) await window.scheduler.yield();
          else await new Promise(resolve=>setTimeout(resolve,0));
          if (!alive()) return 0;
          tick=performance.now();
        }
        const n = e[t] || [],
          o = P(n[r] || n[0]),
          a = A >= 0 ? L(n[A]) : "";
        if (!o && !a) continue;
        const c = (e) => (/^(?:0+|٠+|۰+|—|-|غير مسجل|غير محدد|null|undefined|nan)?$/i.test(v(e)) ? "" : v(e)),
          d = {
            sap: o,
            nid: a,
            section: c(n[8]),
            manager: c(n[14]),
            activity: i >= 0 ? v(n[i]) : "",
            residence: s >= 0 ? c(n[s]) : "",
            center: u >= 0 ? c(n[u]) : "",
            building: l >= 0 ? v(n[l]) : "",
            department: _ >= 0 ? v(n[_]) : "",
            group: w >= 0 ? v(n[w]) : "",
            job: p >= 0 ? v(n[p]) : "",
            name: h >= 0 ? v(n[h]) : "",
            status: E >= 0 ? v(n[E]) : "",
            gender: m >= 0 ? v(n[m]) : "",
            workplace: g >= 0 ? v(n[g]) : "",
            phone: f >= 0 ? v(n[f]) : "",
            org: S >= 0 ? v(n[S]) : "",
          };
        addresses.push([d.sap || d.nid,d.activity,d.residence,d.center]);
        j(d,bySap,byNid,index,people);
        O++;
      }
      if(!alive())return 0;
      U(window.RESIDENCE_CENTER_MAP || {});
      U(T);U(C);U(R);
      Object.assign(T,bySap);Object.assign(C,byNid);Object.assign(R,index);
      y.length=0;
      for(const person of people)y.push(person);
      for (const row of addresses) Y(...row);
      return (
        (window.__REFERENCE_WORKFORCE_COUNT__ = y.length),
        (window.__REFERENCE_WORKFORCE_READY__ = !0),
        document.dispatchEvent(
          new CustomEvent("referenceWorkforceUpdated", { detail: { rows: O, people: y.length } }),
        ),
        O
      );
    }
    function H(e, t, a = !1, i = {}) {
      return window
        .__opmReadGviz(
          "https://docs.google.com/spreadsheets/d/" +
            n +
            "/gviz/tq?gid=" +
            encodeURIComponent(o) +
            "&headers=1&tq=" +
            encodeURIComponent(r + " limit " + t + " offset " + e),
          { priority: 4, fresh: a, ...i },
        )
        .then((e) => {
          if (e?.gw?.stale || e?.gw?.refreshing) throw Error("أحدث نسخة من البيانات المرجعية لم تتأكد بعد");
          return e;
        });
    }
    function z(e, t) {
      const n = e && e.table;
      if (!n || !Array.isArray(n.rows)) throw new Error("استجابة شيت البيانات غير صالحة");
      const o = (n.cols || []).map((e) => v(e.label));
      if (t && t.length && JSON.stringify(o) !== JSON.stringify(t))
        throw Error("تغيّرت أعمدة البيانات المرجعية أثناء القراءة");
      const r = t && t.length ? t : o,
        a = n.rows.map((e) => {
          let t = q.get(e);
          if (t) return t;
          const n = e.c || [];
          return (t = r.map((e, t) => n[t]?.v ?? "")), q.set(e, t), t;
        });
      return { headers: r, rows: a };
    }
    let lookupTurn=0;
    async function W() {
      const stamp=stamp27(), turn=lookupTurn;
      if(!stamp.scope)return false;
      const valid=()=>stamp.current() && turn===lookupTurn && !window.__REFERENCE_WORKFORCE_READY__;
      if (window.__REFERENCE_WORKFORCE_READY__) return !0;
      try {
        const e = await (async function () {
          const e = await S();
          return await new Promise((t, n) => {
            const o = e.transaction(f, "readonly").objectStore(f).get(A);
            (o.onsuccess = () => t(o.result || null)), (o.onerror = () => n(o.error));
          });
        })();
        if (!valid27(e,stamp) || !valid() || !Array.isArray(e.raw) || e.raw.length < 2) return !1;
        const t = await x(e.raw,valid);
        if(!stamp.current() || !t)return false;
        return (
          (g = e.receipt || ""),
          (window.__LOOKUP_STATE__ = {
            loaded: !0,
            loading: !1,
            count: t,
            people: y.length,
            gid: o,
            cached: !0,
            updatedAt: e.savedAt || "",
          }),
          document.dispatchEvent(new CustomEvent("lookupUpdated", { detail: window.__LOOKUP_STATE__ })),
          console.info("[lookup] تم استرجاع العمالة من الكاش", y.length),
          !0
        );
      } catch (e) {
        return console.warn("[lookup] cache restore failed", e), !1;
      }
    }
    const G = new Map(),
      q = new WeakMap();
    async function V(e, t) {
      const o = 4e3,
        r = t?.revision || (await window.__opmWorkbookFence(n)),
        a = t ? [...t.receipts.values()] : [],
        i = [],
        c = [],
        d = new Map();
      let s = null;
      for (let t = 0; t < 20; t++) {
        const n = t * o,
          u = a.find((e) => e.revision === r && Number(e.params.tq?.match(/\boffset (\d+)$/i)?.[1]) === n);
        let l = G.get(n);
        if (!l || !u?.hash || l.hash !== u.hash || !1 === u.reuse) {
          const t = await H(n, o, e, { expectedRevision: r, expectedHash: u?.hash }),
            a = t.gw?.hash;
          (l && a && l.hash === a) || (l = { ...z(t, s), hash: a });
        }
        if (s && JSON.stringify(l.headers) !== JSON.stringify(s))
          throw Error("تغيّرت أعمدة البيانات المرجعية أثناء القراءة");
        if ((s || ((s = l.headers), i.push(s)), l.rows.length > o))
          throw Error("جزء من المرجعية تجاوز حجم الصفحة.");
        if (
          (d.set(n, l),
          c.push(l.hash || ""),
          i.push(...l.rows),
          (window.__LOOKUP_PROGRESS__ = { loaded: i.length - 1, chunk: t + 1 }),
          document.dispatchEvent(new CustomEvent("lookupProgress", { detail: window.__LOOKUP_PROGRESS__ })),
          l.rows.length < o)
        ) {
          if (i.length < 2) throw Error("البيانات المرجعية لم تُرجع عمالة.");
          return { rows: i, receipts: c, pages: d, lastOffset: n };
        }
      }
      throw Error("البيانات المرجعية تجاوزت حد القراءة؛ آخر نسخة مكتملة معروضة.");
    }
    function $(e) {
      for (const t of window.__opmGatewayRequests?.values() || []) {
        if ("reference" !== t.source || t.endpoint !== window.OPM_GATEWAY_URL) continue;
        Number(t.params.tq?.match(/\boffset (\d+)$/i)?.[1]) > e && (t.retired = !0);
      }
    }
    function J(e, t) {
      const stamp=stamp27();
      if(!stamp.scope)return Promise.resolve(0);
      const n = !!e;
      return (
        m ||
        (window.__REFERENCE_WORKFORCE_READY__ && !e
          ? Promise.resolve(y.length)
          : ((m = (async function () {
              const turn=++lookupTurn, active=()=>stamp.current() && turn===lookupTurn;
              const e = o,
                r = !!window.__REFERENCE_WORKFORCE_READY__;
              window.__LOOKUP_STATE__ = {
                loaded: r,
                loading: !0,
                count: r ? y.length : 0,
                people: r ? y.length : 0,
                gid: e,
                cached: r,
                updatedAt: window.__LOOKUP_STATE__?.updatedAt,
              };
              try {
                const { rows: o, receipts: r, lastOffset: a, pages: i } = await V(n, t),
                  c = r.every(Boolean) ? r.join("|") + ":" + o.length : "";
                if(!active())return 0;
                if (c && g === c && window.__REFERENCE_WORKFORCE_READY__ && y.length > 0) {
                  for (const [e, t] of i) G.set(e, t);
                  return (
                    $(a),
                    (window.__LOOKUP_STATE__ = {
                      loaded: !0,
                      loading: !1,
                      count: y.length,
                      people: y.length,
                      gid: e,
                      cached: !1,
                      updatedAt: window.__LOOKUP_STATE__?.updatedAt || "",
                      checkedAt: Date.now(),
                      unchanged: !0,
                    }),
                    document.dispatchEvent(
                      new CustomEvent("lookupStatusChanged", { detail: window.__LOOKUP_STATE__ }),
                    ),
                    y.length
                  );
                }
                const d = await x(o,active);
                if(!active())return 0;
                G.clear();
                for (const [e, t] of i) G.set(e, t);
                return (
                  $(a),
                  (g = c),
                  (window.__LOOKUP_STATE__ = {
                    loaded: !0,
                    loading: !1,
                    count: d,
                    people: y.length,
                    gid: e,
                    cached: !1,
                    updatedAt: new Date().toLocaleString("ar-EG"),
                  }),
                  document.dispatchEvent(new CustomEvent("lookupUpdated", { detail: window.__LOOKUP_STATE__ })),
                  (async function (e) {
                    const t = await S();
                    return await new Promise((n, o) => {
                      const r = t.transaction(f, "readwrite");
                      r.objectStore(f).put({...e,owner27:stamp.scope,schema27:1}, A), (r.oncomplete = () => n(!0)), (r.onerror = () => o(r.error));
                    });
                  })({ raw: o, receipt: c, savedAt: new Date().toISOString(), gid: e }).catch(() => {}),
                  console.info("[lookup] تم تحميل", d, "صف /", y.length, "عامل من البيانات المرجعية — مجزأ"),
                  d
                );
              } catch (r) {
                if(!active())return 0;
                if ((console.warn("[lookup] فشل التحميل الحي", r), window.__REFERENCE_WORKFORCE_READY__))
                  return (
                    (window.__LOOKUP_STATE__ = {
                      loaded: !0,
                      loading: !1,
                      error: r.message || String(r),
                      count: y.length,
                      people: y.length,
                      gid: e,
                      cached: !0,
                    }),
                    document.dispatchEvent(
                      new CustomEvent("lookupStatusChanged", { detail: window.__LOOKUP_STATE__ }),
                    ),
                    y.length
                  );
                throw (
                  ((window.__LOOKUP_STATE__ = { loaded: !1, loading: !1, error: r.message || String(r), gid: e }),
                  document.dispatchEvent(new CustomEvent("lookupUpdated", { detail: window.__LOOKUP_STATE__ })),
                  r)
                );
              }
            })()),
            m
              .finally(function () {
                m = null;
              })
              .catch(function () {}),
            m))
      );
    }
    function Q(e) {
      const t = window.__ATTENDANCE_STATE__,
        n = s(),
        o = t && t.day === n ? t : { loaded: !1, ids: new Set(), count: 0, updatedAt: "", day: n },
        r = !0 === e.dataUnchanged;
      if ((delete e.dataUnchanged, r && t))
        for (const n of ["rows", "ids", "allIds", "stampCodesBySap", "stampTextBySap"]) t[n] && (e[n] = t[n]);
      const a = !t || t.day !== n || ("loaded" in e && e.loaded !== t.loaded) || ("rows" in e && !r);
      (window.__ATTENDANCE_STATE__ = Object.assign({}, o, e, { day: n, sourceTab: "SAP_حضور_اليوم" })),
        document.dispatchEvent(new CustomEvent(a ? "attendanceUpdated" : "attendanceStatusChanged"));
    }
    function Z(e) {
      const stamp=stamp27();
      if(!stamp.scope)return Promise.resolve(null);
      const t = window.__ATTENDANCE_STATE__;
      return e || !t?.loaded || t.error || t.day !== s()
        ? l ||
            (!0 === e && (clearTimeout(p), (_ = 0), (w = 0)),
            Date.now() < w
              ? Promise.resolve(window.__ATTENDANCE_STATE__ || null)
              : ((u = !0),
                (h = ""),
                Q({ loading: !0, error: "" }),
                re("جاري تحميل الحضور من SAP_حضور_اليوم…", "loading"),
                (l = (async function () {
                  try {
                    if ((await oe(), !1 === navigator.onLine))
                      throw new Error("لا يوجد اتصال بالإنترنت؛ أعد المحاولة عند عودة الاتصال.");
                    let e,
                      t,
                      n = "";
                    try {
                      const t = await N(),
                        o = window.__ATTENDANCE_STATE__;
                      if(!stamp.current())return;
                      if (((n = t?.gw?.hash || ""), n && o?.loaded && o.day === s() && n === o.gatewayHash))
                        return (
                          (d = !0),
                          (_ = 0),
                          (w = 0),
                          clearTimeout(p),
                          Q({ loaded: !0, loading: !1, error: "", cached: !1, checkedAt: Date.now() }),
                          re("تم التحقق من الحضور • " + o.count.toLocaleString("en-US") + " حاضر", "ok"),
                          window.__ATTENDANCE_STATE__
                        );
                      e = (function (e) {
                        if (e && "error" === e.status)
                          throw new Error(
                            "تعذر قراءة شيت الحضور من Google Sheets؛ تحقق من صلاحية الوصول إلى المصدر.",
                          );
                        const t = e && e.table;
                        if (!t || !Array.isArray(t.rows) || !Array.isArray(t.cols) || t.cols.length < 2)
                          throw new Error("استجابة شيت الحضور غير صالحة");
                        const n = O(t.cols.map((e) => v(e.label)));
                        return t.rows
                          .map((e) => {
                            const t = e.c || [],
                              o = (e) => (t[e] && null != t[e].v ? t[e].v : "");
                            return { id: P(o(n.id)), status: v(o(n.status)), stamp: v(o(7)) };
                          })
                          .filter((e) => /^\d+$/.test(e.id));
                      })(t);
                    } catch (e) {
                      if ("ATTENDANCE_SCHEMA" === e.code || (e.retryable && "schema_invalid" !== e.reasonCode))
                        throw e;
                      t = e;
                    }
                    if(!stamp.current())return;
                    if (!e)
                      for (const n of [a, i])
                        try {
                          e = b(await k(n));
                          break;
                        } catch (e) {
                          if (e.retryable && "schema_invalid" !== e.reasonCode) throw e;
                          t = e;
                        }
                    if (!e) throw t || new Error("تعذر تحميل شيت الحضور");
                    if(!stamp.current())return;
                    (c = e), (d = !0), (_ = 0), (w = 0), clearTimeout(p);
                    const o = c.filter((e) =>
                        /^(حضور|حاضر|present|p|1|نعم|true)$/i.test(
                          v(e.status).replace(/[‏‎﻿]/g, "").replace(/\s+/g, ""),
                        ),
                      ),
                      r = new Set(o.map((e) => P(e.id))),
                      u = new Set(o.map((e) => P(e.id))),
                      l = new Map(),
                      h = new Map();
                    let m = 0,
                      g = 0;
                    for (const e of o) {
                      const t = v(e.stamp);
                      if (!t) continue;
                      m++;
                      const n = P(e.id);
                      h.has(n) || h.set(n, []), h.get(n).includes(t) || h.get(n).push(t);
                      const o = window.__parseAttendanceStampCodes(t);
                      if (o.size) {
                        g++, l.has(n) || l.set(n, new Set());
                        for (const e of o) l.get(n).add(e);
                      }
                    }
                    const f = g > 0,
                      A = window.__ATTENDANCE_STATE__,
                      S = window.__opmSnapshotSignature(c),
                      T = A?.loaded && A.day === s() && window.__opmSnapshotSignature(A.rows || []) === S,
                      C = window.__opmAttendanceClock.observe(S, te, ne);
                    (te = S),
                      (ne = C),
                      (window.__ATTENDANCE_SOURCE_CLOCK__ = C),
                      (E = C.updatedAt),
                      Q({
                        loaded: !0,
                        loading: !1,
                        error: "",
                        ids: u,
                        allIds: r,
                        rows: c,
                        dataUnchanged: T,
                        snapshotSignature: S,
                        gatewayHash: n,
                        count: u.size,
                        stampCodesBySap: l,
                        stampTextBySap: h,
                        stampAvailable: f,
                        stampRows: m,
                        parsedStampRows: g,
                        updatedAt: E,
                        sourceChangedAt: C.changedAt,
                        cached: !1,
                        checkedAt: Date.now(),
                      }),
                      (!T || A?.cached) && X(window.__ATTENDANCE_STATE__),
                      re("تم تحميل الحضور • " + u.size.toLocaleString("en-US") + " حاضر • آخر تحديث: " + E, "ok"),
                      window.__ATTENDANCE_STATE__;
                  } catch (e) {
                    const t = window.__ATTENDANCE_STATE__,
                      n = t?.loaded && t.day === s(),
                      o = Math.max(5500, Math.min(12e4, 1e3 * Number(e.retryAfter) || 15e3));
                    if (
                      ((h = e.message || "تعذر قراءة شيت الحضور"),
                      (w = Date.now() + o),
                      Q(
                        n
                          ? { loading: !1, error: h, cached: !0 }
                          : {
                              loaded: !1,
                              loading: !1,
                              error: h,
                              cached: !1,
                              ids: new Set(),
                              allIds: new Set(),
                              rows: [],
                              count: 0,
                              updatedAt: "",
                            },
                      ),
                      re(
                        n ? "تعذر التحديث · آخر حضور محفوظ لنفس اليوم: " + t.updatedAt : "تعذر تحديث الحضور: " + h,
                        "error",
                      ),
                      _ < 2 && !1 !== navigator.onLine)
                    ) {
                      const e = Math.max(o, [5500, 12e3][_++]) + 250;
                      p = setTimeout(() => {
                        !1 !== navigator.onLine &&
                          !document.hidden &&
                          !document.documentElement.classList.contains("el-auth-locked") &&
                          (l || Z().catch(() => {}));
                      }, e);
                    }
                    throw e;
                  }
                })().finally(() => {
                  (u = !1), (l = null);
                })),
                l.catch(() => {}),
                l))
        : Promise.resolve(t);
    }
    async function X(e) {
      try {
        const stamp=stamp27();
        if(!stamp.scope)return;
        const t = await S();
        if(!stamp.current())return;
        await new Promise((n, o) => {
          const r = t.transaction(f, "readwrite");
          r
            .objectStore(f)
            .put({ ...e, owner27:stamp.scope,schema27:1, error: "", loading: !1, cacheSavedAt: Date.now() }, "ATTENDANCE_SNAPSHOT_V170"),
            (r.oncomplete = n),
            (r.onerror = () => o(r.error)),
            (r.onabort = () => o(r.error));
        });
      } catch (e) {
        console.warn("Attendance cache", e.message);
      }
    }
    let ee = null,
      te = "",
      ne = null;
    function oe() {
      const stamp=stamp27();
      if(!stamp.scope)return Promise.resolve(false);
      return (
        ee ||
        (ee = (async () => {
          try {
            const e = await S(),
              t = await new Promise((t, n) => {
                const o = e.transaction(f, "readonly").objectStore(f).get("ATTENDANCE_SNAPSHOT_V170");
                (o.onsuccess = () => t(o.result)), (o.onerror = () => n(o.error));
              });
            if (!valid27(t,stamp))return false;
            if (
              (t?.loaded &&
                ((te = window.__opmSnapshotSignature(t.rows || [])),
                (ne = { updatedAt: t.updatedAt || "", changedAt: t.sourceChangedAt || "" }),
                (window.__ATTENDANCE_SOURCE_CLOCK__ = ne),
                document.dispatchEvent(new Event("attendanceStatusChanged"))),
              t?.loaded && t.day === s() && !window.__ATTENDANCE_STATE__?.loaded)
            )
              return (
                (c = t.rows || []), (E = t.updatedAt || ""), Q({ ...t, cached: !0, loading: !1, error: "" }), !0
              );
          } catch (e) {}
          return !1;
        })())
      );
    }
    function re(e, t) {
      const n = document.getElementById("attendanceLabStatus");
      n && ((n.textContent = e), (n.className = "attendance-status " + (t || "")));
    }
    (window.__REFERENCE_BY_SAP = T),
      (window.__REFERENCE_BY_NID = C),
      (window.__REFERENCE_WORKFORCE__ = y),
      (window.__REFERENCE_WORKFORCE_READY__ = !1),
      (window.__REFERENCE_CHECKUP_SCHEMA__ = {
        ready: !1,
        loading: !0,
        missing: [],
        mode: "master-reference-only",
        executionSource: "external-sheets",
      }),
      (window.__referencePersonFor = function (e) {
        return M(e);
      }),
      (window.__referencePersonByIds = function (e, t, n) {
        return M({ sap: e, nid: t, workplace: n });
      }),
      (window.__enrichReferenceRows = function () {
        try {
          var e = new Set();
          [window.__ALL_DATA_MASTER, window.DATA, "undefined" != typeof DATA ? DATA : null].forEach(function (t) {
            if (Array.isArray(t) && !e.has(t)) {
              e.add(t);
              for (var n = 0; n < t.length; n++) B(t[n]);
            }
          });
        } catch (e) {
          console.warn("[lookup] enrich failed", e);
        }
      }),
      (window.restoreReferenceWorkforceCache = W),
      (window.loadLookupSheet = J),
      (window.setLookupSheetGid = function () {
        try {
          localStorage.removeItem("dashboardLookupGid");
        } catch (e) {}
        return J();
      });
    const ae = window.dailyLabOpen;
    function ie() {
      (window.__ATTENDANCE_STATE__ = {
        loaded: !1,
        ids: new Set(),
        count: 0,
        updatedAt: "",
        sourceTab: "SAP_حضور_اليوم",
      }),
        (window.loadAttendanceFromSheet = Z),
        (window.__attendanceColumns__ = {
          sap: "A",
          presence: "B",
          stamp: "H",
          readStamp: !0,
          stampIsOptional: !0,
        }),
        (window.__applyAttendanceLocation = function () {
          window.renderCombinedAttendance?.();
        }),
        document.addEventListener("dashboardRegionChanged", () => window.__applyAttendanceLocation()),
        setInterval(() => {
          const e = window.__ATTENDANCE_STATE__;
          e?.loaded &&
            e.day !== s() &&
            ((c = []),
            Q({ loaded: !1, ids: new Set(), allIds: new Set(), rows: [], count: 0, updatedAt: "" }),
            document.documentElement.classList.contains("el-auth-locked") || Z(!0).catch(() => {}));
        }, 6e4);
      try {
        localStorage.removeItem("elaraby_attendance_SAP_today_v25");
      } catch (e) {}
      document.addEventListener("attendanceUpdated", function () {
        "function" == typeof window.__markTestsDirty && window.__markTestsDirty();
      });
      // Start only after the authorized shell paints. No blanket 900 ms
      // pause on cold logins and no pre-auth IndexedDB deserialization.
      let lastSid="";
      function o(){
        const stamp=stamp27(), sid=window.__opmAuthSid?.();
        if(!stamp.scope || lastSid===sid)return;
        lastSid=sid;
        W().catch(()=>false).then(cached=>{
          if(!stamp.current())return;
          const verify=()=>{if(stamp.current())J(true).catch(()=>{});};
          if (cached && window.requestIdleCallback)window.requestIdleCallback(verify,{timeout:900});
          else verify();
        });
        oe().catch(()=>false).finally(()=>{
          if(stamp.current())Z(true).catch(()=>{});
        });
      }
      function r(e) {
        try {
          Z(!!e).catch(function () {});
        } catch (e) {}
        try {
          J(!!e).catch(function () {});
        } catch (e) {}
      }
      window.OPMSessionModules.subscribe(event=>{
        if(event.detail?.locked){lookupTurn++;lastSid="";clearTimeout(p);ee=null;return;}
        o();
      });
      if(scope27())requestAnimationFrame(o);
        document.addEventListener(
          "click",
          function (e) {
            const t = e.target.closest("[data-dashboard-tab]");
            t &&
              ["dailyLab", "tests"].includes(t.dataset.dashboardTab) &&
              (r(!1),
              setTimeout(function () {
                try {
                  "function" == typeof window.renderDailyLab && window.renderDailyLab();
                } catch (e) {}
              }, 50)),
              e.target.closest && e.target.closest("#ckuBtn") && r(!1),
              ("refreshSheetBtn" === e.target.id || (e.target.closest && e.target.closest("#refreshSheetBtn"))) &&
                setTimeout(function () {
                  r(!0);
                }, 150);
          },
          !0,
        );
    }
    (window.dailyLabOpen = function (e) {
      if ("function" == typeof ae) return ae(e);
    }),
      "loading" === document.readyState ? document.addEventListener("DOMContentLoaded", ie) : ie();
  })();
;/* opm-v52-opm-attendance-visual-v169-6b22825ef4e0.js */
(()=>{"use strict";if(window.__OPM_ATTENDANCE_VISUAL_V169__)return;window.__OPM_ATTENDANCE_VISUAL_V169__=!0;const t="opm.attendance.visualChanges.v169.",e=(t=new Date)=>{const e=Object.fromEntries(new Intl.DateTimeFormat("en-GB",{timeZone:"Africa/Cairo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(t).map((t=>[t.type,t.value])));return e.year+"-"+e.month+"-"+e.day},n=t=>{const e=String(t||"");let n=2166136261,r=2654435769;for(let t=0;t<e.length;t++){const a=e.charCodeAt(t);n=Math.imul(n^a,16777619)>>>0,r=Math.imul(r^a,2246822519)+3266489917>>>0}return e.length.toString(36)+"-"+n.toString(36)+"-"+r.toString(36)},r=new Map;function a(e){try{const n=localStorage.getItem(t+e),r=n&&JSON.parse(n);if(r&&r.day===e&&Number.isSafeInteger(r.count)&&r.count>0&&"string"==typeof r.hash)return r}catch(t){}return r.get(e)||null}function o(){const o=window.__ATTENDANCE_STATE__;if(!function(t){return!!(t&&t.loaded&&!t.loading&&!t.error&&!t.cached&&t.day===e()&&Number(t.count)>0&&!1!==t.dayVerified&&Array.isArray(t.rows))}(o))return;if("function"!=typeof window.__opmSnapshotSignature)return;const i=e(),d=n(window.__opmSnapshotSignature(o.rows)),c=a(i);if(c&&c.hash===d)return;const u=new Date;!function(e,n){r.set(e,n);try{localStorage.setItem(t+e,JSON.stringify(n))}catch(t){}}(i,{day:i,hash:d,count:c?c.count+1:1,changedAt:u.toISOString()})}let i=!1;function d(){i=!1;const t=document.getElementById("dualRefreshBar");if(!t)return;let n=document.getElementById("attendanceSourceClock");if(!n){n=document.createElement("span"),n.id="attendanceSourceClock",n.setAttribute("role","status"),n.setAttribute("aria-live","polite"),n.innerHTML='<span class="attendance-clock-dot" aria-hidden="true"></span><strong></strong>';const e=t.querySelector("#opm-unified-update");e?e.before(n):t.appendChild(n)}const r=window.__ATTENDANCE_STATE__||{},o=a(e()),d=!!r.loaded&&r.day===e()&&Number(r.count)>0&&!1!==r.dayVerified&&o&&o.changedAt,c=d?"تحديث الحضور "+o.count+" · "+function(t){const e=new Date(t);if(!Number.isFinite(e.getTime()))return"";const n=Object.fromEntries(new Intl.DateTimeFormat("en-GB",{timeZone:"Africa/Cairo",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit",hour12:!1}).formatToParts(e).map((t=>[t.type,t.value]))),r=Number(n.hour);return n.day+"/"+n.month+" · "+String(r%12||12).padStart(2,"0")+":"+n.minute+(r>=12?"م":"ص")}(o.changedAt):r.error?"تعذر تحديث الحضور":"الحضور لم يتوفر بعد",u=d?"تحديث الحضور رقم "+o.count+"، آخر اختلاف فعلي "+o.changedAt:r.error?"تعذر الوصول إلى بيانات الحضور؛ لم يتم اعتبار ذلك تحديثًا جديدًا":"لم تتوفر بيانات حضور معتمدة حتى الآن";n.dataset.state=d?"ready":r.error?"warning":"waiting";const s=n.querySelector("strong");s&&s.textContent!==c&&(s.textContent=c),n.title=u,n.setAttribute("aria-label",u)}function c(){i||(i=!0,requestAnimationFrame(d))}function u(){try{o()}catch(t){console.warn("[attendance visual]",t)}c()}document.addEventListener("attendanceUpdated",u),document.addEventListener("attendanceStatusChanged",u),document.addEventListener("visibilitychange",c),window.addEventListener("storage",(e=>{e.key?.startsWith(t)&&c()})),"loading"===document.readyState?document.addEventListener("DOMContentLoaded",c,{once:!0}):c()})();
;!function(){"use strict";var e=["siteDetail","sv3Detail","clinicalDetailsTemp","v37People","surveyProdPeople","dlModal","chronicPersonModal","v35DataModal"];function t(t){e.forEach((function(e){e!==t&&function(e){var t=function(e){return document.getElementById(e)}(e);if("surveyProdPeople"!==e){if(t)if("siteDetail"!==e&&"sv3Detail"!==e){if("clinicalDetailsTemp"!==e)return"v37People"===e||"surveyProdPeople"===e?(t.innerHTML="",void t.removeAttribute("data-single-open")):void t.classList.remove("open");t.remove()}else t.classList.remove("active")}else window.clearSurveyProdPeople?.()}(e)}));try{"surveyProdPeople"!==t&&"undefined"!=typeof surveyProdMode&&(surveyProdMode="")}catch(e){}try{"v37People"!==t&&window.__v37ClinicalKey}catch(e){}}window.__closeAllOpenDetails=t,document.addEventListener("click",(function(e){var o=function(e){if(!e)return!1;if(e.closest("[data-site-mode]"))return"siteDetail";if(e.closest(".v37-row"))return"v37People";if(e.closest("[data-survey-prod-mode]"))return"surveyProdPeople";if(e.closest("[data-chronic-row]"))return"chronicPersonModal";if(e.closest(".daily-kpi"))return"dlModal";if(e.closest(".daily-bar-row[data-day]"))return"dlTableBox";if(e.closest("[data-open-table],[data-table-trigger],[data-detail-trigger]"))return!0;var t=e.closest("[onclick]");if(t){var o=(t.getAttribute("onclick")||"").toLowerCase();if(/setsitemode|surve yv3mode|surveyv3select|showclinicaldetails|__clinicalfilter|openperson|showpeople|dailylabopen|openv35data|applyaction|selectmonth|selectday|selectsitereport/.test(o.replace(/\s+/g,"")))return!0}return!1}(e.target);o&&t(!0===o?null:o)}),!0),document.addEventListener("click",(function(e){e.target.closest("[data-dashboard-tab],[data-initiative]")&&setTimeout((function(){t(null)}),0)}),!0)}();
;!function(){"use strict";if(!window.__EH_STATUS_DECORATOR_R4__){window.__EH_STATUS_DECORATOR_R4__=!0;var e=new Set(["تم التنفيذ","تم التنفيذ وظهرت نتيجة","تم عمل استبيان 2026 داخل العربي","تم عمل استبيان 2026 خارج العربي","منفذ"]),t=new Set(["لم يتم التنفيذ","لم يكتمل بعد","Not Done","لا يوجد تحليل مطلوب/نتيجة","مطلوب منظار قولون","مطلوب تأكيد اورام بروستاتا","لسه منفذش"]),n=new Set(["مؤجل وله تحاليل","مؤجل","رافض اجراء منظار قولون"]),a=new Set(["Not Needed","غير مسجل"]),o=!1;["dataUpdated","attendanceUpdated","mohLabUpdated","lookupUpdated","referenceWorkforceUpdated","checkupSourcesUpdated"].forEach((function(e){document.addEventListener(e,i)})),document.addEventListener("click",(function(e){e.target&&e.target.closest&&e.target.closest('[data-dashboard-tab],.initiative-choice,.regional-choice,#ckuBtn,button,summary,[role="button"]')&&i()}),{passive:!0}),document.addEventListener("change",(function(e){e.target&&e.target.closest&&e.target.closest("main.wrap,#checkupPanel,#chronicPanel")&&i()}),{passive:!0}),"loading"===document.readyState?document.addEventListener("DOMContentLoaded",i,{once:!0}):i(),window.__EH_SCAN_ACTIVE_TABLES=i}function d(o){return o=String(o??"").trim(),e.has(o)?"done":t.has(o)?"pending":n.has(o)?"late":a.has(o)?"neutral":""}function c(e){if(e&&e.tBodies)for(var t=0;t<e.tBodies.length;t++)for(var n=e.tBodies[t].rows,a=0;a<n.length;a++)for(var o=n[a].cells,c=0;c<o.length;c++){var i=o[c];if(!i.childElementCount){var r=String(i.textContent||"").trim(),u=d(r);if(u){var s=document.createElement("span");s.className="status-pill "+u,s.textContent=r,i.replaceChildren(s)}}}}function i(){o||(o=!0,(window.requestAnimationFrame||setTimeout)((function(){o=!1;var e=document.body&&"1"===document.body.getAttribute("data-checkups-open")?document.getElementById("checkupPanel"):document.body&&"chronic"===document.body.dataset.activeInitiative?document.getElementById("chronicPanel"):document.querySelector("main.wrap > [data-dashboard-pane].active:not([hidden])");e&&("TABLE"===e.tagName?c(e):e.querySelectorAll("table").forEach(c))}),16))}}();
;
} catch (error) {
  console.error("OPM startup: opm-js-bundle-08-v71.js", error);
}

/* opm-js-bundle-09-v71.js */
try {
;/* opm-v52-excel-and-daily-lab-final-2026-09-16-d872322716d8.js */
!function(){"use strict";function e(n){return String(n??"").replace(/\s+/g," ").trim()}function t(n){var r=e(n);return r&&"—"!==r&&"-"!==r&&(r=r.replace(/[٠-٩]/g,function(n){return String("٠١٢٣٤٥٦٧٨٩".indexOf(n))}).replace(/[۰-۹]/g,function(n){return String("۰۱۲۳۴۵۶۷۸۹".indexOf(n))}).replace(/[^0-9]/g,""))?(0===r.indexOf("0020")&&14===r.length?r="0"+r.slice(4):0===r.indexOf("20")&&12===r.length?r="0"+r.slice(2):"0"!==r.charAt(0)&&(r="0"+r),r):""}var n={font:{name:"Sakkal Majalla",sz:14,bold:!0},alignment:{horizontal:"center",vertical:"center",wrapText:!0},border:{top:{style:"thin"},bottom:{style:"thin"},left:{style:"thin"},right:{style:"thin"}}},r={font:{name:"Sakkal Majalla",sz:15,bold:!0},alignment:{horizontal:"center",vertical:"center",wrapText:!0},border:{top:{style:"thin"},bottom:{style:"thin"},left:{style:"thin"},right:{style:"thin"}},fill:{fgColor:{rgb:"D9EAF4"}}};function o(n,r){if("اتصال"===(r=e(r)))return"";if("نشاط"===r||"النشاط"===r)return window.__orgFilters?.value?.(n,"activity")||window.__activityOf?.(n)||n.activity||"";if("قرية السكن"===r||"مركز السكن"===r){try{if("function"==typeof geoValue)return geoValue(n,"مركز السكن"===r?0:1)||""}catch(n){}return"مركز السكن"===r?n.center||n.residenceCenter||"":n.village||n.residenceVillage||""}if(0===r.indexOf("حالة FIT"))return n.fitStatus||n.fitResult||"";if(0===r.indexOf("حالة PSA"))return n.psaStatus||n.psaResult||"";if("متابعة"===r)return n.follow||n.scope||n.prostate||"";var u={"الاسم":"name","رقم التليفون":"phone","الهاتف":"phone","التليفون":"phone",SAP:"sap","رقم الساب":"sap","الرقم القومي":"nid","الموقع":"workplace","مكان العمل":"workplace","Work place":"workplace","نشاط":"activity","الوظيفة":"jobAr","المبنى":"building","المبني":"building","الإدارة":"department","الادارة":"department","المجموعة":"group","المستوى الوظيفي":"org","الدرجة الوظيفية":"org","الحالة":"status","موقف التشغيل":"empStatus","المطلوب":"required","المعمل":"lab","جهة التحليل":"lab","موقف جهة التحليل":"labStatus","نتيجة FIT":"fitResult",FIT:"fitResult","نتيجة PSA":"psaResult",PSA:"psaResult","الإجراء المسجل":"scope","تأكيد أورام بروستاتا":"prostate","منظار/متابعة":"scope","عنق رحم":"cervix","أشعة الرئة":"lung","الإقلاع عن التدخين":"smoking","ملاحظات":"note","التاريخ":"date","مكان السكن":"residence","المركز":"center","تاريخ السحب":"sampleDate"}[r];return["building","department","group","activity","workplace"].includes(u)?window.__orgFilters?.value?.(n,u)||n[u]||"":"jobAr"===u?n.jobAr||n.job||window.__referencePersonByIds?.(n.sap,n.nid,n.workplace)?.job||"":"org"===u?n.org||n.org_depth||window.__referencePersonByIds?.(n.sap,n.nid,n.workplace)?.org||"":u?"phone"===u?t(n[u]):n[u]??"":""}function i(u,d){var f=d.reduce(function(n,r){return Math.max(n,r.length)},0);if(d.length&&f){for(var p=0;p<d.length;p++)for(var _=0;_<f;_++){var w=XLSX.utils.encode_cell({r:p,c:_});u[w]||(u[w]={t:"s",v:""}),u[w].s=0===p?r:n}u["!cols"]=Array.from({length:f},function(n,r){for(var u=Math.max(12,String(d[0][r]||"").length+4),f=Math.min(d.length,5e3),p=1;p<f;p++)u=Math.max(u,Math.min(42,String(d[p][r]||"").length+3));return{wch:Math.min(42,u)}}),u["!rows"]=[{hpt:28}],u["!autofilter"]={ref:"A1:"+XLSX.utils.encode_cell({r:d.length-1,c:f-1})}}}function a(r,u){var d=u[0]||[],f=d.findIndex(function(n){return["رقم التليفون","الهاتف","التليفون"].indexOf(n)>=0}),p=d.findIndex(function(n){return"اتصال"===n});if(!(f<0||p<0))for(var _=1;_<u.length;_++){var w=t(u[_][f]);r[XLSX.utils.encode_cell({r:_,c:p})]=w?{t:"s",v:"اتصال",f:'HYPERLINK("tel:'+w+'","اتصال")',l:{Target:"tel:"+w,Tooltip:"اتصال بالرقم "+w},s:n}:{t:"s",v:"",s:n}}}function l(n){!function(n){if(!Array.isArray(n)||!n.length)return n;n[0]=function(n){var r=Object.create(null);return n.map(function(n,u){var d=e(n)||"عمود "+(u+1),f=r[d]||0;return r[d]=f+1,f?d+" "+f:d})}((n[0]||[]).map(e));var r=n[0],u=r.findIndex(function(n){return["رقم التليفون","الهاتف","التليفون"].indexOf(n)>=0});if(u>=0&&!r.some(function(n){return"اتصال"===n})){r.splice(u+1,0,"اتصال");for(var d=1;d<n.length;d++){var f=t(n[d][u]);n[d].splice(u+1,0,f)}}var p=r.findIndex(function(n){return"SAP"===n||n.indexOf("SAP")>-1});if(p>=0&&!r.some(function(n){return"نشاط"===n})){var _=r.findIndex(function(n){return"رقم التليفون"===n||"الهاتف"===n||"التليفون"===n});_=_>=0?_+1:Math.min(p+1,r.length),r.splice(_,0,"نشاط");for(var w=1;w<n.length;w++){var g=p+(_<=p?1:0),A=e(n[w][g]||"").replace(/\.0$/,""),h=window.__activityOf?window.__activityOf({sap:A}):"";n[w].splice(_,0,e(h))}}}(n);var r=XLSX.utils.aoa_to_sheet(n);return i(r,n),a(r,n),r}function c(){try{document.querySelectorAll("table").forEach(function(n){if(n&&"1"!==n.dataset.excelReadyV3&&"1"!==n.dataset.excelReady&&(!n.closest(".daily-modal-card")||""===n.closest(".daily-modal-card").id)&&!n.classList.contains("combined-people-table")&&!n.classList.contains("simple-tests-table")){n.dataset.excelReadyV3="1";var r=document.createElement("div");r.className="table-export-bar excel-export-v3-bar";var u=document.createElement("button");u.type="button",u.className="excel-export-btn",u.textContent="تصدير Excel الجدول إلى Excel",u.onclick=function(){var r=n.querySelector("caption"),u=r&&r.innerText||n.getAttribute("data-export-title")||n.id||"الجدول";if(n.classList.contains("analysis-table")&&"function"==typeof window.__analysisExport){var d=n.closest("#fit,#psa"),f=d&&"fit"===d.id?"FIT":d&&"psa"===d.id?"PSA":"";if(f)return void window.__analysisExport(f)}window.exportAnyTableToExcel(n,u)},r.appendChild(u),n.parentNode&&n.parentNode.insertBefore(r,n)}})}catch(n){console.warn("Excel/Daily final fix",n)}}function s(){c();var n=document.querySelector("main.wrap");if(n){var r=window.__rafCoalesce(c);window.__opmTableHub.subscribe(function(n){n.some(function(n){return Array.from(n.addedNodes).some(function(n){return 1===n.nodeType&&("TABLE"===n.tagName||n.querySelector?.("table"))})})&&r()})}}window.exportRowsToExcel=function(){var n;if(document.getElementById("opsPanel")&&document.getElementById("opsPanel").classList.contains("active")&&Array.isArray(window.__lastFilteredRows))n=window.__lastFilteredRows;else if(Array.isArray(window.__ALL_DATA_RAW)&&window.__ALL_DATA_RAW.length){var r=window.__dashboardRegion||"all";n="all"===r?window.__ALL_DATA_RAW:window.__ALL_DATA_RAW.filter(function(n){try{return"function"==typeof window.__regionOf&&window.__regionOf(n)===r&&window.__townMatches(n)}catch(n){return!1}})}else n="undefined"!=typeof DATA&&Array.isArray(DATA)?DATA:Array.isArray(window.__ALL_DATA_MASTER)&&window.__ALL_DATA_MASTER.length?window.__ALL_DATA_MASTER:[];if(n.length)if("undefined"!=typeof XLSX){var u=["الاسم","رقم التليفون","نشاط","SAP","الرقم القومي","الموقع","الوظيفة","المستوى الوظيفي","الحالة","التاريخ","المطلوب","حالة FIT","نتيجة FIT","حالة PSA","نتيجة PSA","تأكيد أورام بروستاتا","منظار/متابعة","عنق رحم","أشعة الرئة","جهة التحليل","موقف جهة التحليل","الإقلاع عن التدخين","ملاحظات"],d=[u].concat(n.map(function(n){return u.map(function(r){return o(n,r)})})),f=l(d),p=XLSX.utils.book_new();XLSX.utils.book_append_sheet(p,f,"البيانات");var _=new Date,w=_.getFullYear()+("0"+(_.getMonth()+1)).slice(-2)+("0"+_.getDate()).slice(-2);window.__downloadReadyExcel(p,"مبادرة_الاورام_كل_البيانات_"+w+".xlsx")}else(window.uiToast||console.warn)("أداة Excel لم تكتمل في التحميل، حاول مرة أخرى.");else(window.uiToast||console.warn)("لا توجد بيانات لتصديرها حاليًا")},window.exportAnyTableToExcel=function(n,r){if(n&&"undefined"!=typeof XLSX){var u=[];if("function"==typeof n.__exportData)u=n.__exportData();else if(Array.isArray(n.__exportRows)){var d=Array.from(n.querySelectorAll("thead tr:first-child th")).map(function(n){return e(n.innerText)});u=[d].concat(n.__exportRows.map(function(n){return d.map(function(r){return o(n,r)})}))}else n.querySelectorAll("tr").forEach(function(n){var r=n.querySelectorAll("th,td");r.length&&u.push(Array.from(r).map(function(n){return e(n.innerText)}))});if(n&&"function"==typeof n.__orgFilterExport&&(u=n.__orgFilterExport(u)),u.length<2)(window.uiToast||console.warn)("لا توجد بيانات في هذا الجدول للتصدير.");else{var f=u.reduce(function(n,r){return Math.max(n,r.length)},0),p=l(u=u.map(function(n){for(var r=n.slice();r.length<f;)r.push("");return r})),_=XLSX.utils.book_new();XLSX.utils.book_append_sheet(_,p,(r||"الجدول").slice(0,31));var w=new Date,g=w.getFullYear()+("0"+(w.getMonth()+1)).slice(-2)+("0"+w.getDate()).slice(-2)+"_"+("0"+w.getHours()).slice(-2)+("0"+w.getMinutes()).slice(-2);window.__downloadReadyExcel(_,(r||"تصدير_الجدول")+"_"+g+".xlsx")}}else(window.uiToast||console.warn)("أداة تصدير Excel غير متاحة حاليًا.")},"loading"===document.readyState?document.addEventListener("DOMContentLoaded",function(){setTimeout(s,3500)},{once:!0}):setTimeout(s,1800)}();
;/* opm-v52-excel-root-fix-v4-20260916-aa45d5380875.js */
!function(){"use strict";function e(n){return String(n??"").replace(/\s+/g," ").trim()}function t(n){var r=e(n);return r&&"—"!==r&&"-"!==r&&(r=r.replace(/[٠-٩]/g,function(n){return String("٠١٢٣٤٥٦٧٨٩".indexOf(n))}).replace(/[۰-۹]/g,function(n){return String("۰۱۲۳۴۵۶۷۸۹".indexOf(n))}).replace(/[^0-9]/g,""))?(0===r.indexOf("0020")&&14===r.length?r="0"+r.slice(4):0===r.indexOf("20")&&12===r.length?r="0"+r.slice(2):"0"!==r.charAt(0)&&(r="0"+r),r):""}var n={font:{name:"Sakkal Majalla",sz:14,bold:!0},alignment:{horizontal:"center",vertical:"center",wrapText:!0},border:{top:{style:"thin"},bottom:{style:"thin"},left:{style:"thin"},right:{style:"thin"}}},r={font:{name:"Sakkal Majalla",sz:15,bold:!0},alignment:{horizontal:"center",vertical:"center",wrapText:!0},border:{top:{style:"thin"},bottom:{style:"thin"},left:{style:"thin"},right:{style:"thin"}},fill:{fgColor:{rgb:"D9EAF4"}}};function o(i){i=function(n){if(!(n=function(n){if(!Array.isArray(n)||!n.length)return[];if(!n.some(function(n){return n&&"object"==typeof n&&!Array.isArray(n)}))return n.map(function(n){return Array.isArray(n)?n.slice():[]});var r=[];return n.forEach(function(n){Object.keys(n||{}).forEach(function(n){r.indexOf(n)<0&&r.push(n)})}),[r].concat(n.map(function(n){return r.map(function(r){return n&&null!=n[r]?n[r]:""})}))}(n)).length)return n;n[0]=function(n){var r={};return n.map(function(n,i){var a=e(n)||"عمود "+(i+1),c=r[a]||0;return r[a]=c+1,c?a+" "+c:a})}(n[0]||[]);var r=n[0],i=r.findIndex(function(n){return["رقم التليفون","الهاتف","التليفون"].indexOf(e(n))>=0});if(i>=0&&!r.some(function(n){return"اتصال"===e(n)})){r.splice(i+1,0,"اتصال");for(var a=1;a<n.length;a++)n[a].splice(i+1,0,t(n[a][i]))}var c=r.findIndex(function(n){return"SAP"===e(n)||e(n).indexOf("SAP")>-1});if(c>=0&&!r.some(function(n){return"نشاط"===e(n)})){var l=r.findIndex(function(n){return["رقم التليفون","الهاتف","التليفون"].indexOf(e(n))>=0});l=l>=0?l+1:Math.min(c+1,r.length),r.splice(l,0,"نشاط");for(var f=1;f<n.length;f++){var u=c,s=e(n[f][u]||"").replace(/\.0$/,""),h=window.__activityOf?window.__activityOf({sap:s}):"";n[f].splice(l+0,0,e(h))}}var d=n.reduce(function(n,r){return Math.max(n,r.length)},0);return n=n.map(function(n){for(var r=n.slice();r.length<d;)r.push("");return r}),n}(i);for(var a=XLSX.utils.aoa_to_sheet(i),c=i[0]?i[0].length:0,l=0;l<i.length;l++)for(var f=0;f<c;f++){var u=XLSX.utils.encode_cell({r:l,c:f});a[u]||(a[u]={t:"s",v:""}),a[u].s=0===l?r:n}a["!cols"]=Array.from({length:c},function(n,r){for(var a=Math.max(12,e(i[0][r]).length+4),c=1;c<Math.min(i.length,5e3);c++)a=Math.max(a,Math.min(42,e(i[c][r]).length+3));return{wch:Math.min(42,a)}}),a["!rows"]=Array.from({length:i.length},function(n,r){return{hpt:0===r?30:22}}),i.length>1&&(a["!autofilter"]={ref:"A1:"+XLSX.utils.encode_cell({r:i.length-1,c:c-1})}),a["!freeze"]={xSplit:0,ySplit:1};var s=i[0].findIndex(function(n){return"رقم التليفون"===e(n)});if(f=i[0].findIndex(function(n){return"اتصال"===e(n)}),s>=0&&f>=0)for(var h=1;h<i.length;h++){var d=t(i[h][s]),p=XLSX.utils.encode_cell({r:h,c:f});a[p]={t:"s",v:d?"اتصال":"",s:n},d&&(a[p].f='HYPERLINK("tel:'+d+'","اتصال")',a[p].l={Target:"tel:"+d,Tooltip:"اتصال بالرقم "+d})}return{ws:a,data:i}}window.__prepareExcelSheet=function(n,r){try{var i=o(r);return Object.keys(n||{}).forEach(function(r){delete n[r]}),Object.keys(i.ws).forEach(function(r){n[r]=i.ws[r]}),n}catch(n){throw console.error("prepareExcelSheet root fix",n),n}},window.__downloadReadyExcel=function(n,r){if(window.XLSX?.__nativeOPM)return window.__opmWriteWorkbook(n,r).catch(n=>(console.error("Excel export",n),window.uiToast?.("تعذر تجهيز ملف Excel: "+n.message),!1));try{if("undefined"==typeof XLSX)throw new Error("XLSX unavailable");var i=XLSX.write(n,{bookType:"xlsx",type:"array",compression:!1}),a=new Blob([i],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}),c=URL.createObjectURL(a),l=document.createElement("a");return l.href=c,l.download=String(r||"تصدير_البيانات.xlsx").replace(/[\\/:*?"<>|]/g,"_"),l.style.display="none",document.body.appendChild(l),l.click(),setTimeout(function(){try{l.remove(),URL.revokeObjectURL(c)}catch(n){}},2e3),!0}catch(i){console.error("Excel root export failed",i);try{var f=XLSX.utils.book_new();(n.SheetNames||[]).forEach(function(r){var i=n.Sheets[r],a=XLSX.utils.sheet_to_json(i,{header:1,defval:""});XLSX.utils.book_append_sheet(f,XLSX.utils.aoa_to_sheet(a),String(r).slice(0,31)||"البيانات")});var u=XLSX.write(f,{bookType:"xlsx",type:"array",compression:!1}),s=new Blob([u],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}),h=URL.createObjectURL(s),d=document.createElement("a");return d.href=h,d.download=String(r||"تصدير_البيانات.xlsx").replace(/[\\/:*?"<>|]/g,"_"),document.body.appendChild(d),d.click(),setTimeout(function(){try{d.remove(),URL.revokeObjectURL(h)}catch(n){}},2e3),!0}catch(n){return console.error("Excel plain fallback failed",n),(window.uiToast||console.warn)("تعذر تصدير الجدول حاليًا. البيانات الأصلية لم تتأثر."),!1}}}}();
;!function(){"use strict";const t=document.documentElement;function e(){return"light"===t.getAttribute("data-theme")?"light":"dark"}function n(){const t="dark"===e(),n=document.getElementById("themeColorMeta");n&&n.setAttribute("content",t?"#0b1d29":"#f7faf9")}function a(a){t.setAttribute("data-theme","light"===a?"light":"dark");try{localStorage.setItem("oncTheme",e())}catch(t){}n()}function i(){for(const t of["themeToggleBtn"]){const n=document.getElementById(t);n&&("themeToggleBtn"===t&&(n.style.display="flex",n.removeAttribute("aria-hidden"),n.tabIndex=0),n.onclick=t=>{t.preventDefault(),a("dark"===e()?"light":"dark")})}new MutationObserver(n).observe(t,{attributes:!0,attributeFilter:["data-theme"]}),n();const i=document.getElementById("el-auth-overlay");let r=!1;function o(){if(r=!1,!i||i.hidden)return;const t=window.visualViewport,e=Math.round(t&&1===t.scale?t.height:window.innerHeight);i.style.setProperty("--entry-vh",e+"px"),i.dataset.entryCompact=String(e<700),i.dataset.entryTight=String(e<460),i.dataset.entryTiny=String(e<340)}function d(){r||(r=!0,requestAnimationFrame(o))}window.addEventListener("resize",d,{passive:!0}),window.visualViewport?.addEventListener("resize",d,{passive:!0}),window.OPMSessionModules.subscribe(d),o()}window.__opmTheme={apply:a,current:e},window.addEventListener("storage",(e=>{"oncTheme"!==e.key||"light"!==e.newValue&&"dark"!==e.newValue||(t.setAttribute("data-theme",e.newValue),n())})),"loading"===document.readyState?document.addEventListener("DOMContentLoaded",i,{once:!0}):i()}();
;
} catch (error) {
  console.error("OPM startup: opm-js-bundle-09-v71.js", error);
}

/* opm-js-bundle-10-v71.js */
try {
;/* opm-v52-clinical-moh-ay-v71-688cf55859b7.js */
!function(){"use strict";const e={cervix:"U",scope:"Z",lung:"AG",prostate:"AN",smoking:"AS"},t=["A","U","Z","AG","AN","AS","AY"],o=["الرقم القومى","موقف -عنق الرحم","موقف_منظار","موقف_اشعة مقطعية الرئة","موقف_تأكيد الأصابة بأورام البروستاتا","موقف_اقلاع عن التدخين","تاريخ الاستبيان"],r=e=>String(e??"").normalize("NFKC").replace(/[\u200e\u200f\ufeff\u0640\u064b-\u065f]/g,"").replace(/\s+/g," ").trim(),n=e=>r(e).replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/[-_\s]/g,""),a=e=>{const t="function"==typeof healthId?healthId(e?.nid??e?.nationalId??e?.["الرقم القومي"]??e?.["الرقم القومى"]):r(e?.nid??e?.nationalId??"").replace(/\D/g,"");return/^\d{14}$/.test(t)?t:""},s=e=>window.__opmDate.parse(e,"dmy"),i=(t,o)=>{if(!Object.hasOwn(e,o))return!1;const n=r(t?.[o]);return/^(?:جديد|جديدة)$|مطلوب/.test(n)&&!/رفض|رافض|غير مطلوب|ليس مطلوب|مش مطلوب/.test(n)&&!("scope"===o&&/تحويل/.test(n))},l=e=>{const t=r(e);return!!t&&!/^(?:—|-|–|0|null|undefined|none|n\/?a|not needed|not done|غير مطلوب|ليس مطلوب|مش مطلوب|لم يطلب|لا يحتاج|لا يوجد|غير مسجل)$/i.test(t)},c={loaded:!1,loading:!1,error:"",at:0,attempt:0,rows:0,revision:0,index:new Map},d={loaded:!1,loading:!1,settled:!1,cached:!1,error:"",at:0,attempt:0,rows:0,revision:0,hash:"",byNid:new Map};let u=null,h=null,w=null,f=null,v=!1;const p="ELARABY_CLINICAL_MOH_SURVEYS_V1",g="kv",y="clinical-surveys-v1";function m(){return"undefined"==typeof indexedDB?Promise.resolve(null):f||(f=new Promise(((e,t)=>{let o=!1;const r=setTimeout((()=>{o=!0,e(null)}),4e3);try{const t=indexedDB.open(p,1);t.onupgradeneeded=()=>{t.result.objectStoreNames.contains(g)||t.result.createObjectStore(g)},t.onsuccess=()=>{clearTimeout(r),o?t.result.close():(o=!0,e(t.result))},t.onerror=()=>{clearTimeout(r),o||(o=!0,e(null))},t.onblocked=()=>{clearTimeout(r),o||(o=!0,e(null))}}catch(t){clearTimeout(r),e(null)}})))}function A(e){const t=[];for(const[o,r]of e.entries())t.push([o,r.latestScopeDate||"",r.latestProstateDate||"",r.surveys||[]]);return t}function b(e){const t=new Map;if(!Array.isArray(e))return t;for(const o of e)!Array.isArray(o)||o.length<4||t.set(o[0],{latestScopeDate:o[1]||"",latestProstateDate:o[2]||"",surveys:Array.isArray(o[3])?o[3]:[]});return t}function D(){return w||(w=(async()=>{if(d.loaded)return d;try{const e=await m();if(!e)return d;const t=await new Promise((t=>{try{const o=e.transaction(g,"readonly").objectStore(g).get(y);o.onsuccess=()=>t(o.result||null),o.onerror=()=>t(null)}catch(e){t(null)}}));t&&1===t.schema&&Array.isArray(t.entries)&&!d.loaded&&(d.byNid=b(t.entries),d.rows=Number(t.rows||0),d.hash=t.hash||"",d.loaded=!0,d.cached=!0,d.settled=!0,d.at=Number(t.savedAt||Date.now()),d.revision++,document.dispatchEvent(new CustomEvent("clinicalMohUpdated")),M())}catch(e){}return d})())}function _(i){if("error"===i?.status||!i?.table||!Array.isArray(i.table.rows))throw Error("تعذر قراءة أعمدة الفحوصات الأصلية من MOH.");const l=i.table;if(l.cols?.length!==t.length||l.cols.some(((e,r)=>e.id!==t[r]||n(e.label)!==n(o[r]))))throw Error("أعمدة MOH لا تطابق A وU وZ وAG وAN وAS وAY؛ لم تُستبدل البيانات السابقة.");const c=new Map;let d=0,u=0;for(let o=0;o<l.rows.length;o++){const n=l.rows[o].c||[],i=a({nid:n[0]?.v});if(!i){u++;continue}const h=s(n[6]?.v)||s(n[6]?.f);for(const[a,s]of Object.entries(e)){const e=t.indexOf(s);if(!/^(جديد|جديدة)$/.test(r(n[e]?.v)))continue;d++;const l=i+"|"+a,u=c.get(l);h?u?.ambiguous?u.rows++:!u||h>=u.date?c.set(l,{date:h,column:s,rows:(u?.rows||0)+1,sourcePosition:o}):u.rows++:c.set(l,{date:"",ambiguous:!0,column:s,rows:(u?.rows||0)+1})}}return{index:c,count:d,invalidIdentity:u,rowCount:l.rows.length}}function S(e){if("error"===e?.status||!e?.table||!Array.isArray(e.table.rows))throw Error("تعذر قراءة استبيانات MOH.");const t=e.table,o=["A","I","M","O","S","Z","AN","AY"];if(!Array.isArray(t.cols)||t.cols.length!==o.length||t.cols.some(((e,t)=>e.id!==o[t])))throw Error("أعمدة استبيانات MOH غير مطابقة.");const r=new Map;for(let e=0;e<t.rows.length;e++){const o=t.rows[e]?.c||[],n=a({nid:o[0]?.v??o[0]?.f});if(!n)continue;const i=s(o[7]?.v)||s(o[7]?.f);if(!i)continue;const c=l(o[1]?.v??o[1]?.f)||l(o[2]?.v??o[2]?.f),d=l(o[3]?.v??o[3]?.f)||l(o[4]?.v??o[4]?.f),u=l(o[5]?.v??o[5]?.f),h=l(o[6]?.v??o[6]?.f);let w=r.get(n);w||(w={surveys:[],latestScopeDate:"",latestProstateDate:""},r.set(n,w)),w.surveys.push({date:i,hasFit:c,hasPsa:d,hasScope:u,hasProstate:h}),u&&(!w.latestScopeDate||i>w.latestScopeDate)&&(w.latestScopeDate=i),h&&(!w.latestProstateDate||i>w.latestProstateDate)&&(w.latestProstateDate=i)}for(const e of r.values())e.surveys.sort(((e,t)=>e.date.localeCompare(t.date)));return{byNid:r,rowCount:t.rows.length}}function M(){v||(v=!0,queueMicrotask((()=>{v=!1,"clinical"===document.body?.getAttribute("data-active-tab")&&window.__renderClinicalLocked?.()})))}function N(e=!1){return h||(!e&&(d.loaded&&!d.cached||Date.now()-d.attempt<3e4)?Promise.resolve(d):(d.loading=!0,d.error="",d.attempt=Date.now(),h=(async()=>{let e=!1;try{await D();const t=await window.__opmReadGviz("https://docs.google.com/spreadsheets/d/1OPM27_AUTHORIZED_MOH_______________________/gviz/tq?gid=129733076&headers=1&tq="+encodeURIComponent("select A,I,M,O,S,Z,AN,AY where AY is not null"),{priority:2});if(t?.gw?.hash&&t.gw.hash===d.hash&&d.loaded)d.at=Date.now(),d.cached=!1,d.error="";else{const o=S(t);d.byNid=o.byNid,d.rows=o.rowCount,d.hash=t?.gw?.hash||"",d.loaded=!0,d.cached=!1,d.at=Date.now(),d.revision++,e=!0,async function(){try{const e=await m();if(!e)return;const t={schema:1,hash:d.hash||"",rows:d.rows||0,savedAt:Date.now(),entries:A(d.byNid)};await new Promise(((o,r)=>{const n=e.transaction(g,"readwrite");n.objectStore(g).put(t,y),n.oncomplete=o,n.onerror=()=>r(n.error),n.onabort=()=>r(n.error)}))}catch(e){}}()}}catch(e){d.error=e?.message||""}finally{d.loading=!1,d.settled=!0,h=null,document.dispatchEvent(new CustomEvent("clinicalMohUpdated")),!e&&d.loaded||M()}return d})(),h))}function H(e=!1){return N(e).catch((()=>{})),u||(!e&&(c.loaded||Date.now()-c.attempt<3e4)?Promise.resolve(c):(c.loading=!0,c.error="",c.attempt=Date.now(),u=(async()=>{let e=!0;try{const t=await window.__opmReadGviz("https://docs.google.com/spreadsheets/d/1OPM27_AUTHORIZED_MOH_______________________/gviz/tq?gid=129733076&headers=1&tq="+encodeURIComponent("select A,U,Z,AG,AN,AS,AY where U contains 'جديد' or Z contains 'جديد' or AG contains 'جديد' or AN contains 'جديد' or AS contains 'جديد'"),{priority:3});if(t?.gw?.hash&&t.gw.hash===c.hash&&c.loaded)e=!1,c.at=Date.now(),c.error="";else{const e=_(t);c.index=e.index,c.rows=e.rowCount,c.hash=t?.gw?.hash,c.loaded=!0,c.at=Date.now(),c.revision++}}catch(t){e=!1,c.error=t.message||"تعذر قراءة تواريخ MOH."}finally{c.loading=!1,u=null,document.dispatchEvent(new CustomEvent("clinicalMohUpdated")),e&&M()}return c})(),u))}function P(e,t){if(!i(e,t))return null;const o=a(e);if(!o)return{date:"",reason:"الرقم القومي غير مكتمل للمطابقة مع MOH"};if(!c.loaded)return{date:"",reason:c.error||"جارٍ قراءة تاريخ فتح الخدمة من MOH"};const r=c.index.get(o+"|"+t);return r?r.ambiguous?{date:"",reason:"يوجد صف «جديد» بدون تاريخ AY صالح؛ تعذر تحديد أحدث خدمة بأمان"}:{...r,reason:"MOH: آخر خدمة «جديد» في "+r.column+"، وتاريخ AY من نفس الصف"+(c.error?" · آخر قراءة ناجحة":"")}:{date:"",reason:"لا يوجد صف «جديد» مطابق لهذا الرقم القومي وهذا الفحص في MOH"}}window.__clinicalServiceDateValue=(e,t)=>{const o=P(e,t);return o?o.date:window.__surveyDateValue(e,t)},window.__clinicalServiceDateText=(e,t)=>{const o=P(e,t);return o?o.date?window.__opmDate.format(o.date):c.loading&&!c.loaded?"جارٍ التحميل…":c.loaded?"—":"تعذر تحميل التاريخ":window.__surveyDateText(e,t)},window.__clinicalServiceDateInfo=(e,t)=>P(e,t)?.reason||window.__serviceDateInfo(e,t),window.__clinicalMOH={load:H,loadSurveys:N,restoreSurveys:D,serializeSurveys:A,deserializeSurveys:b,confirmUnchanged:()=>{c.loaded&&!c.loading&&(c.error="")},ensure:()=>H(!1),statusHTML:function(){return'<button type="button" id="clinicalDatesRefresh" class="cl180-refresh-btn" '+(c.loading?"disabled":"")+' data-loading="'+(c.loading?"1":"0")+'" aria-busy="'+(c.loading?"true":"false")+'"><span class="cl180-refresh-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"></path><path d="M21 3v6h-6"></path></svg></span><span>تحديث التواريخ</span></button>'},build:_,buildSurveys:S,newerHealthySurvey:function(e,t,o){const r=a("object"==typeof e?e:{nid:e});if(!r||!d.loaded)return null;const n=d.byNid.get(r);if(!n||!n.surveys.length)return null;const s=[c.index.get(r+"|"+t)?.date||"","scope"===t?n.latestScopeDate:"prostate"===t?n.latestProstateDate:""].filter(Boolean).sort().pop()||""||String(o||"").trim();if(!s)return null;let i=null;for(const e of n.surveys){if(e.date<=s)continue;const o="scope"===t?e.hasScope:e.hasProstate;e.hasFit||e.hasPsa||o||(i=e)}return i?{date:i.date,refDate:s,source:"MOH"}:null},surveyRevision:()=>d.revision,requested:i,info:()=>({loaded:c.loaded,loading:c.loading,error:c.error,at:c.at,rows:c.rows,revision:c.revision,surveysLoaded:d.loaded,surveysLoading:d.loading,surveysSettled:d.settled,surveyRevision:d.revision})},D(),document.addEventListener("click",(e=>{e.target.closest?.("#clinicalDatesRefresh")&&(H(!0),M())})),document.addEventListener("dashboardTabChanged",(e=>{"clinical"===e.detail?.tab&&H(!1)})),document.addEventListener("dataUpdated",(()=>{M()}))}();
;/* opm-v52-opm-clinical-places-v141-0189f7b11cb5.js */
(()=>{"use strict";const e=e=>String(e??"").replace(/[&<>"']/g,(e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[e]))),s=e=>Number(e||0).toLocaleString("en-US"),t=(e,s)=>s?(100*e/s).toFixed(1):"0.0";window.__opmClinicalPlaces=(a,l)=>{const i=l.sites||new Set(l.site?[l.site]:[]),n=l.residences||new Set(l.residence?[l.residence]:[]),c=a.reduce(((e,s)=>e+s.total),0),o=new Map;for(const e of a)if(!i.size||i.has(e.site))for(const s of e.resList||[])o.set(s.name,(o.get(s.name)||0)+s.count);const r=[...o].sort(((e,s)=>s[1]-e[1]||e[0].localeCompare(s[0],"ar"))),d=l.showAllRes?r:r.slice(0,6),p=r.reduce(((e,s)=>e+s[1]),0),h=["var(--brand)","var(--info)","var(--violet)","var(--warn)","var(--rose)"];let $=0;const v=a.map(((e,s)=>{const t=c?e.total/c*289.0265:0,a=`<circle cx="60" cy="60" r="46" fill="none" stroke="${h[s%h.length]}" stroke-width="12" stroke-dasharray="${t} ${289.0265-t}" stroke-dashoffset="${-$}"/>`;return $+=t,a})).join("");return`<section class="cl141-places" aria-label="توزيع الحالات حسب مواقع العمل ومراكز السكن">\n      <header class="cl141-heading"><div><h3>المواقع ومراكز السكن</h3><p>اختر موقعًا أو مركزًا لتصفية الحالات في الجدول.</p></div><div class="cl141-context"><span>${s(c)} حالة</span>${i.size||n.size?'<button type="button" id="cl44ClearSite">مسح اختيار الموقع والمركز</button>':""}</div></header>\n      <div class="cl141-charts opm171-charts"><section class="cl141-panel opm171-total-panel"><header><h4>إجمالي الحالات</h4><small>حسب مواقع العمل</small></header><strong class="opm171-total-number" dir="ltr">${s(c)}</strong><div class="opm171-donut-panel"><div class="cl141-donut"><svg viewBox="0 0 120 120" role="img" aria-label="توزيع ${s(c)} حالة على ${s(a.length)} موقع"><circle cx="60" cy="60" r="46" fill="none" stroke="var(--surface-3)" stroke-width="12"/><g transform="rotate(-90 60 60)">${v}</g></svg><div><b>${s(c)}</b><small>حالة</small></div></div><div class="opm171-legend">${a.slice(0,5).map(((s,a)=>`<div><span><i style="background:${h[a%h.length]}"></i>${e(s.site)}</span><b dir="ltr">${t(s.total,c)}%</b></div>`)).join("")}</div></div><p class="cl141-panel-note">النسب محسوبة من إجمالي الحالات المعروضة</p></section><section class="cl141-panel opm171-sites-panel"><header><h4>مواقع العمل</h4><small>${s(a.length)} موقع</small></header>\n        <div class="cl141-site-body">\n        <div class="cl141-site-list">${a.map(((a,l)=>`<button type="button" class="cl141-site ${i.has(a.site)?"active":""}" data-site="${e(a.site)}" data-res="" aria-pressed="${i.has(a.site)}"><span class="cl141-site-label"><i style="background:${h[l%h.length]}" aria-hidden="true"></i>${e(a.site)}</span><b>${s(a.total)}</b><small>${t(a.total,c)}%</small><span class="cl141-track" aria-hidden="true"><i style="width:${c?a.total/c*100:0}%;background:${h[l%h.length]}"></i></span></button>`)).join("")||'<p class="cl141-empty">لا توجد حالات ضمن الفلاتر الحالية.</p>'}</div></div>\n        <div class="cl141-panel-note">${i.size?"النسب ضمن الاختيار الحالي":"النسب من إجمالي الحالات"}</div></section>\n      <section class="cl141-panel"><header><h4>مراكز السكن${l.site?" · "+e(l.site):""}</h4><small>${s(r.length)} مركز</small></header>\n        <div class="cl141-centers">${d.map((([a,i])=>`<button type="button" class="cl141-center ${n.has(a)?"active":""}" data-site="${e(l.site)}" data-res="${e(a)}" aria-pressed="${n.has(a)}"><span>${e(a)}</span><b>${s(i)}</b><small>${t(i,p)}%</small><span class="cl141-track" aria-hidden="true"><i style="width:${p?i/p*100:0}%"></i></span></button>`)).join("")||'<p class="cl141-empty">لا توجد مراكز ضمن الاختيار الحالي.</p>'}</div>\n        <div class="cl141-panel-note"><span>${l.residence?"المركز المختار: "+e(l.residence):"مرتبة حسب عدد الحالات"}</span>${r.length>6?`<button type="button" id="cl90ToggleAllRes" aria-expanded="${!!l.showAllRes}">${l.showAllRes?"أهم 6 مراكز":"كل المراكز ("+s(r.length)+")"}</button>`:""}</div></section></div></section>`}})();
;/* opm-clinical-places-v174-1daf14de14.js */
(()=>{"use strict";if(window.__OPM_CLINICAL_PLACES_V174__)return;window.__OPM_CLINICAL_PLACES_V174__=!0;const e=e=>String(e??"").replace(/[&<>"']/g,(e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[e]))),t=e=>(Number(e)||0).toLocaleString("en-US"),a=(e,t)=>t>0?(100*e/t).toFixed(1):"0.0",s=e=>String(e??"").normalize("NFKC").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/[\u200b-\u200f\u2060\uFEFF]/g,"").trim().toLowerCase(),o=["#2ac6ae","#5ba6e8","#a48ce9","#e7a246","#e679a4","#6dbdb8","#798cdd","#e1b466","#7db5ba","#b88ee4","#ca9177","#8fd4a4"],n={search:"",sort:"count",hasPainted:!1},r=e=>String(e??"").trim()||"غير محدد",l=e=>String(e??"");function c(e){if(!e)return;const a=s(n.search),o=e.querySelectorAll(".opm174-center[data-center-lookup]");let r=0;o.forEach((e=>{let t=!a||e.dataset.centerLookup.includes(a);e.hidden=!t,t&&r++}));const l=e.querySelector(".opm174-no-match");l&&(l.hidden=0!==r);const c=e.querySelector("[data-opm174-count]");c&&(c.textContent=t(r)+(a?" من "+t(o.length):"")+" مركز")}function i(e,t,a){e&&e.querySelectorAll(".opm174-bar,.opm174-ring-arc").forEach((e=>{e.classList.toggle("opm174-hover",!!a&&e.dataset.site===t)}))}window.__opmClinicalPlaces=(c,i)=>{const p=i.sites||new Set(i.site?[i.site]:[]),d=i.residences||new Set(i.residence?[i.residence]:[]),m=(Array.isArray(c)?c:[]).map((e=>({site:l(e.site),total:Number(e.total)||0,resList:e.resList||[],selected:p.has(l(e.site))}))),u=m.reduce(((e,t)=>e+t.total),0),h=new Map;for(const e of m)if(!p.size||p.has(e.site))for(const t of e.resList)h.set(t.name,(h.get(t.name)||0)+(Number(t.count)||0));const b=[...h].sort(((e,t)=>t[1]-e[1]||e[0].localeCompare(t[0],"ar"))),$=b.reduce(((e,[,t])=>e+t),0),g=function(e){return[{label:"أقل من 50",labelShort:"أقل من 50",min:0,max:49,theme:"low"},{label:"50–99",labelShort:"50–99",min:50,max:99,theme:"mid"},{label:"100–199",labelShort:"100–199",min:100,max:199,theme:"high"},{label:"200 فأكثر",labelShort:"200 فأكثر",min:200,max:1/0,theme:"top"}].map((t=>({...t,count:e.filter((([,e])=>e>=t.min&&e<=t.max)).length})))}(b).map((e=>{const t=b.filter((([,t])=>t>=e.min&&t<=e.max)).map((([e])=>e));return{...e,selected:t.length>0&&t.every((e=>d.has(e)))}})),v=n.search?b.filter((([e])=>s(e).includes(s(n.search)))).length:b.length,f=p.size?` · موقع محدد: ${[...p].map(r).join("، ")}`:"",y=n.hasPainted?"opm174-repaint":"opm174-intro";return n.hasPainted=!0,`<section dir="rtl" class="cl141-places opm174-places ${y}" aria-label="المواقع ومراكز السكن">\n      <header class="opm174-header"><div class="opm174-header-copy"><h3>المواقع ومراكز السكن</h3><p>التوزيع حسب موقع العمل ومركز السكن · اختر أي عنصر لتصفية جدول الحالات${e(f)}</p></div>\n        <div class="opm174-header-tools"><span class="opm174-grand-total"><b dir="ltr">${t(u)}</b> حالة</span>${p.size||d.size?'<button type="button" id="cl44ClearSite" class="opm174-clear-site">إلغاء التحديد</button>':""}</div>\n      </header>\n      <div class="opm174-overview" role="group" aria-label="توزيع مواقع العمل وإجمالي الحالات">\n        <section class="opm174-donut-area"><div class="opm174-section-label"><span class="opm174-signal" aria-hidden="true"></span><h4>إجمالي الحالات</h4></div>${function(s,n){const l=2*Math.PI*46;let c=0;const i=s.map(((s,i)=>{const p=n?s.total/n*l:0,d=`<circle class="opm174-ring-arc ${s.selected?"active":""}" data-site="${e(s.site)}" data-res="" role="button" tabindex="0" focusable="true" aria-pressed="${s.selected?"true":"false"}" aria-label="${e(r(s.site))}، ${t(s.total)} حالة، ${a(s.total,n)} بالمائة" cx="60" cy="60" r="46" fill="none" stroke="${o[i%o.length]}" stroke-width="12" stroke-dasharray="${p.toFixed(4)} ${(l-p).toFixed(4)}" stroke-dashoffset="${(-c).toFixed(4)}"><title>${e(r(s.site))}: ${t(s.total)} حالة (${a(s.total,n)}%)</title></circle>`;return c+=p,d})).join(""),p=s.filter((e=>e.selected));return`<div class="opm174-donut-outer"><div class="opm174-donut" role="group" aria-label="الدائرة التفاعلية لمواقع العمل">\n        <svg viewBox="0 0 120 120" aria-label="اختر قطاعًا لعرض الموقع مع إبقاء بقية القطاعات ظاهرة"><circle cx="60" cy="60" r="46" fill="none" stroke="var(--surface-3,#274552)" stroke-width="12"/><g transform="rotate(-90 60 60)">${i}</g></svg>\n        <div class="opm174-donut-center" aria-live="polite"><b dir="ltr">${t(n)}</b><small>${1===p.length?e(r(p[0].site)):"حالة"}</small></div>\n      </div><span class="opm174-donut-caption">${1===p.length?"الموقع المختار":"إجمالي الحالات"}</span></div>`}(m,u)}</section>\n        <section class="opm174-sites-area"><div class="opm174-sites-head"><h4>مواقع العمل</h4><small>${t(m.length)} موقع · اضغط على عمود أو قطاع من الدائرة</small></div>${function(s,n){const l=Math.max(1,...s.map((e=>e.total)));return`<div class="opm174-bars ${s.some((e=>e.selected))?"has-selection":""}" role="group" aria-label="مواقع العمل كاملة، اضغط على العمود لتصفية الجدول">\n      ${s.map(((s,c)=>{const i=a(s.total,n),p=s.total>0?Math.max(2,Math.min(100,100*s.total/l)):0,d=r(s.site);return`<button type="button" class="opm174-bar ${s.selected?"active":""}" data-site="${e(s.site)}" data-res="" aria-pressed="${s.selected?"true":"false"}" aria-label="${e(d)}، ${t(s.total)} حالة، ${i} بالمائة" title="${e(d)}: ${t(s.total)} حالة (${i}%)" style="--opm174-color:${o[c%o.length]};--opm174-height:${p}%;--opm174-index:${Math.min(c,19)}">\n          <strong class="opm174-bar-count" dir="ltr">${t(s.total)}</strong>\n          <span class="opm174-bar-plot" aria-hidden="true"><i class="opm174-bar-shape"></i></span>\n          <span class="opm174-bar-rate" dir="ltr">${i}%</span>\n          <span class="opm174-bar-label" dir="auto">${e(d)}</span>\n        </button>`})).join("")||'<p class="opm174-empty">لا توجد مواقع ضمن البيانات الحالية.</p>'}\n    </div>`}(m,u)}</section>\n      </div>\n      <section class="opm174-level-row" aria-label="مستويات مراكز السكن حسب عدد الحالات"><div class="opm174-level-title"><h4>مراكز السكن</h4><span>${t(b.length)} مركز</span></div>\n        <div class="opm174-level-list">${g.map((a=>`<button type="button" data-res-tier="${a.theme}" class="opm174-level opm174-level-${a.theme} " aria-pressed="${a.selected}" ${a.count?"":"disabled"} title="تحديد جميع المراكز: ${e(a.label)} حالة لكل مركز"><span>${e(a.labelShort)}</span><b dir="ltr">${t(a.count)}</b><small>مركز</small></button>`)).join("")}</div>\n      </section>\n      <section class="opm174-centers-section" aria-label="جميع مراكز السكن"><header class="opm174-centers-heading"><div class="opm174-centers-title"><h4>جميع مراكز السكن</h4><span data-opm174-count>${t(v)}${n.search?" من "+t(b.length):""} مركز</span></div>\n        <div class="opm174-center-controls"><label class="opm174-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m16 16 4.5 4.5"/></svg><input type="search" id="opm172CenterSearch" placeholder="ابحث عن مركز سكن" value="${e(n.search)}" aria-label="البحث في مراكز السكن" autocomplete="off"></label><label class="opm174-sort"><span>الترتيب</span><select id="opm172CenterOrder" aria-label="ترتيب مراكز السكن"><option value="count" ${"count"===n.sort?"selected":""}>عدد الحالات</option><option value="name" ${"name"===n.sort?"selected":""}>الاسم</option></select></label></div>\n      </header>${function(o,l,c,i){const p=o.slice().sort(((e,t)=>"name"===n.sort?e[0].localeCompare(t[0],"ar",{numeric:!0}):t[1]-e[1]||e[0].localeCompare(t[0],"ar",{numeric:!0}))),d=s(n.search),m=p.filter((([e])=>!d||s(e).includes(d))).length;return`<div class="opm174-center-grid" role="group" aria-label="مراكز السكن وعددها ${o.length}">\n      ${p.map((([o,n],m)=>{const u=a(n,l),h=!!d&&!s(o).includes(d),b=c.has(o);return`<button type="button" class="opm174-center opm174-tier-${n>=200?"top":n>=100?"high":n>=50?"mid":"low"} ${b?"active":""}" ${h?"hidden":""} data-site="${e(i||"")}" data-res="${e(o)}" data-center-lookup="${e(s(o))}" data-center-count="${Number(n)||0}" aria-pressed="${b?"true":"false"}" title="${e(r(o))}: ${t(n)} حالة · ${u}%" aria-label="${e(r(o))}، ${t(n)} حالة، ${u} بالمائة">\n          <span class="opm174-center-name" dir="auto">${e(r(o))}</span><strong class="opm174-center-num" dir="ltr">${t(n)}</strong><span class="opm174-center-share" dir="ltr">${u}%</span>\n          <span class="opm174-center-track" aria-hidden="true"><i style="width:${l?Math.max(2,Math.min(100,100*n/Math.max(1,p[0]?.[1]||1))):0}%"></i></span>\n        </button>`})).join("")||'<p class="opm174-empty">لا توجد مراكز سكن.</p>'}\n    </div><p class="opm174-no-match" ${m?"hidden":""}>لا يوجد مركز مطابق للبحث.</p>`}(b,$,d,i.site)}\n        <p class="opm174-footnote">جميع المراكز المعروضة · تُحسب النسب من إجمالي الحالات ضمن نطاق المراكز الحالي</p>\n      </section>\n    </section>`},document.addEventListener("input",(e=>{"opm172CenterSearch"===e.target?.id&&(n.search=e.target.value||"",c(e.target.closest(".opm174-places")))})),document.addEventListener("change",(e=>{"opm172CenterOrder"===e.target?.id&&(n.sort="name"===e.target.value?"name":"count",function(e){const t=e?.querySelector(".opm174-center-grid");if(!t)return;const a=[...t.querySelectorAll(".opm174-center")];a.sort(((e,t)=>"name"===n.sort?e.dataset.centerLookup.localeCompare(t.dataset.centerLookup,"ar",{numeric:!0}):Number(t.dataset.centerCount)-Number(e.dataset.centerCount)||e.dataset.centerLookup.localeCompare(t.dataset.centerLookup,"ar",{numeric:!0}))),t.append(...a),c(e)}(e.target.closest(".opm174-places")))})),document.addEventListener("pointerover",(e=>{const t=e.target.closest?.(".opm174-bar,.opm174-ring-arc");t&&i(t.closest(".opm174-places"),t.dataset.site,!0)})),document.addEventListener("pointerout",(e=>{const t=e.target.closest?.(".opm174-bar,.opm174-ring-arc");if(!t)return;const a=e.relatedTarget?.closest?.(".opm174-bar,.opm174-ring-arc");a?.dataset.site!==t.dataset.site&&i(t.closest(".opm174-places"),t.dataset.site,!1)})),document.addEventListener("focusin",(e=>{const t=e.target.closest?.(".opm174-bar,.opm174-ring-arc");t&&i(t.closest(".opm174-places"),t.dataset.site,!0)})),document.addEventListener("focusout",(e=>{const t=e.target.closest?.(".opm174-bar,.opm174-ring-arc");t&&i(t.closest(".opm174-places"),t.dataset.site,!1)})),document.addEventListener("keydown",(e=>{const t=e.target.closest?.(".opm174-ring-arc");t&&" "===e.key&&(e.preventDefault(),t.dispatchEvent(new MouseEvent("click",{bubbles:!0,cancelable:!0,view:window})))})),document.addEventListener("click",(e=>{e.target.closest?.(".opm174-places [data-site]")&&(n.search="")}),!0)})();
;/* opm-clinical-residence-tree-v1-896984fe47.js */
(()=>{"use strict";if(window.__OPM_CLINICAL_RESIDENCE_TREE_V1__)return;const t=window.__opmClinicalPlaces;if("function"!=typeof t)return;window.__OPM_CLINICAL_RESIDENCE_TREE_V1__=!0;const e=t=>String(t??"").replace(/[&<>"']/g,(t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[t]))),r=t=>(Number(t)||0).toLocaleString("en-US"),n=t=>String(t??"").normalize("NFKC").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/[\u200b-\u200f\u2060\uFEFF]/g,"").trim().toLowerCase(),c={search:"",sort:"count"},a="clrt-tree";let l=0,o=null;const s="function"==typeof ResizeObserver?new ResizeObserver((()=>u())):null;function i(){return document.querySelector("#clinicalFollowup ."+a)}function u(){l||(l=requestAnimationFrame((()=>{l=0,function(){const t=i();if(!t)return;!function(){const t=i();if(!t||!s)return;o!==t&&(s.disconnect(),s.observe(t),o=t)}();const r=t.querySelector("[data-clrt-stage]"),n=t.querySelector(".clrt-connectors"),c=t.querySelector(".clrt-hub");if(!r||!n||!c)return;const a=r.getBoundingClientRect(),l=c.getBoundingClientRect(),u=[...r.querySelectorAll(".clrt-branch")];if(a.width<840||0===u.length||!l.width)return void n.replaceChildren();const d=a.width,h=a.height;if(!(d>0&&h>0))return;n.setAttribute("viewBox",`0 0 ${d} ${h}`),n.setAttribute("preserveAspectRatio","none");const m=l.top-a.top+l.height/2,p=l.left-a.left+l.width/2,g=l.width/2,f=[];u.forEach(((t,r)=>{const n=t.getBoundingClientRect();if(!n.width)return;const c=n.left-a.left+n.width/2,l=n.top-a.top+n.height/2,o=c>p?1:-1,s=p+o*g*.97,i=1===o?n.left-a.left:n.right-a.left;if(Math.abs(i-s)<6)return;const u=Math.atan2(l-m,Math.abs(i-p)),d=m+Math.max(.65*-g,Math.min(.65*g,Math.sin(u)*g*.77)),h=Math.abs(i-s),v=Math.min(62,.5*h),b=`M ${s.toFixed(2)} ${d.toFixed(2)} C ${(s+o*v).toFixed(2)} ${d.toFixed(2)}, ${(i-o*v).toFixed(2)} ${l.toFixed(2)}, ${i.toFixed(2)} ${l.toFixed(2)}`,S=t.classList.contains("active"),y=t.classList.contains("clrt-tier-top")?"#4ecbaf":t.classList.contains("clrt-tier-high")?"#55a9d0":"#3cb4ab";f.push(`<path class="clrt-link${S?" active":""}" data-clrt-res="${e(t.dataset.res)}" d="${b}" stroke="${y}" />`),f.push(`<circle class="clrt-endpoint${S?" active":""}" cx="${i.toFixed(2)}" cy="${l.toFixed(2)}" r="2.5" fill="${y}"/>`)})),n.innerHTML=f.join("")}()})))}function d(t){const e=t.dataset.res||"",r=Math.max(0,Number(t.dataset.centerCount)||0);return{name:e,site:t.dataset.site||"",count:r,ratio:t.querySelector(".opm174-center-share")?.textContent?.trim()||"0.0%",lookup:n(e),selected:"true"===t.getAttribute("aria-pressed")}}function h(t,n){const c=n>0?Math.min(100,Math.max(2,100*t.count/n)):0;return`<button type="button" class="clrt-branch clrt-tier-${a=t.count,a>=200?"top":a>=100?"high":a>=50?"mid":"low"}${t.selected?" active":""}" \n        data-site="${e(t.site)}" data-res="${e(t.name)}" data-center-count="${t.count}" data-center-lookup="${e(t.lookup)}"\n        aria-pressed="${t.selected}" aria-label="${e(t.name||"غير محدد")}، ${r(t.count)} حالة، ${e(t.ratio)}" title="${e(t.name||"غير محدد")}: ${r(t.count)} حالة (${e(t.ratio)})"\n        style="--clrt-fill:${c.toFixed(2)}%">\n        <span class="clrt-name" dir="auto">${e(t.name||"غير محدد")}</span>\n        <span class="clrt-meta" dir="ltr">${r(t.count)} <small>حالة</small></span>\n        <span class="clrt-meter" aria-hidden="true"><i></i></span>\n        <strong class="clrt-rate" dir="ltr">${e(t.ratio)}</strong>\n      </button>`;var a}function m(t){try{return JSON.parse(t?.querySelector(".clrt-data")?.textContent||"{}")}catch(t){return{all:[],max:1}}}function p(t,e,a){const l=function(t){return t.sort(((t,e)=>"name"===c.sort?t.name.localeCompare(e.name,"ar",{numeric:!0}):e.count-t.count||t.name.localeCompare(e.name,"ar",{numeric:!0})))}(e.slice()),o=n(c.search),s=l.filter((t=>!o||t.lookup.includes(o))),i=Math.ceil(s.length/2),d=t.querySelector('[data-clrt-side="right"]'),m=t.querySelector('[data-clrt-side="left"]');if(!d||!m)return;d.innerHTML=s.slice(0,i).map((t=>h(t,a))).join(""),m.innerHTML=s.slice(i).map((t=>h(t,a))).join("");t.querySelector("[data-clrt-stage]").dataset.layout=0===s.length?"empty":1===s.length?"single":2===s.length?"double":"multiple";const p=t.querySelector("[data-clrt-visible-count]");p&&(p.textContent=r(s.length));const g=t.querySelector("[data-clrt-visible-total]");g&&(g.textContent=r(s.reduce(((t,e)=>t+e.count),0)));let f=t.querySelector(".clrt-no-match");f||(f=document.createElement("p"),f.className="clrt-no-match",f.textContent="لا توجد مراكز مطابقة للبحث.",t.insertBefore(f,t.querySelector(".clrt-help"))),f.hidden=0!==s.length;const v=t.closest(".opm174-centers-section")?.querySelector("[data-opm174-count]");v&&(v.textContent=r(s.length)+(o?" من "+r(e.length):"")+" مركز"),u()}window.__opmClinicalPlaces=function(e,n){return function(t){const e=document.createElement("template");e.innerHTML=t;const n=e.content.querySelector(".opm174-centers-section"),l=n?.querySelector(".opm174-center-grid");if(!n||!l)return t;const o=Array.from(l.querySelectorAll(".opm174-center")).map(d),s=Math.max(1,...o.map((t=>t.count))),i=o.reduce(((t,e)=>t+e.count),0),u=n.querySelector(".opm174-centers-title h4");u&&(u.textContent="خريطة فروع مراكز السكن");const h=n.querySelector("#opm172CenterSearch");h&&(h.id="clrtCenterSearch",h.value=c.search,h.setAttribute("placeholder","ابحث عن مركز سكن..."));const m=n.querySelector("#opm172CenterOrder");m&&(m.id="clrtCenterSort",m.value=c.sort);const g=document.createElement("div");g.className=a,g.setAttribute("role","region"),g.setAttribute("aria-label","المخطط الشجري لمراكز السكن، اختر أي فرع لتصفية قائمة الحالات"),g.innerHTML=`<div class="clrt-stage" data-clrt-stage dir="rtl">\n      <svg class="clrt-connectors" aria-hidden="true" focusable="false"></svg>\n      <div class="clrt-side clrt-side-right" data-clrt-side="right"></div>\n      <div class="clrt-hub-wrap"><div class="clrt-hub" aria-live="polite">\n        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21V7l7-4 7 4v14M17 11h4v10M7 9h2m-2 4h2m-2 4h2m4-8h2m-2 4h2m-2 4h2M2 21h20"/></svg>\n        <span>مراكز السكن</span><strong data-clrt-visible-count>${r(o.length)}</strong>\n        <small><b data-clrt-visible-total>${r(i)}</b> حالة</small>\n      </div></div>\n      <div class="clrt-side clrt-side-left" data-clrt-side="left"></div>\n    </div><p class="clrt-help">اختر مركزًا أو أكثر لعرض حالاتهم معًا في الجدول؛ اضغط مرة أخرى لإلغاء اختياره. النسبة من إجمالي الحالات؛ طول الشريط مقارنة بأعلى مركز.</p>`,l.replaceWith(g);const f=document.createElement("script");f.type="application/json",f.className="clrt-data",f.textContent=JSON.stringify({all:o,max:s}).replace(/</g,"\\u003c"),g.append(f),p(g,o,s);const v=n.querySelector("[data-opm174-count]");return v&&(v.textContent=r(o.length)+" مركز"),e.innerHTML}(t(e,n))},document.addEventListener("input",(t=>{if("clrtCenterSearch"!==t.target?.id)return;c.search=t.target.value||"";const e=t.target.closest(".opm174-places")?.querySelector("."+a);if(!e)return;const{all:r,max:n}=m(e);p(e,r||[],n||1)})),document.addEventListener("change",(t=>{if("clrtCenterSort"!==t.target?.id)return;c.sort="name"===t.target.value?"name":"count";const e=t.target.closest(".opm174-places")?.querySelector("."+a);if(!e)return;const{all:r,max:n}=m(e);p(e,r||[],n||1)})),document.addEventListener("pointerover",(t=>{const e=t.target?.closest?.(".clrt-branch");if(!e)return;e.closest("."+a).querySelectorAll(".clrt-link").forEach((t=>t.classList.toggle("hover",t.getAttribute("data-clrt-res")===e.dataset.res)))})),document.addEventListener("pointerout",(t=>{const e=t.target?.closest?.(".clrt-branch");e&&t.relatedTarget?.closest?.(".clrt-branch")!==e&&e.closest("."+a).querySelectorAll(".clrt-link.hover").forEach((t=>t.classList.remove("hover")))})),document.addEventListener("focusin",(t=>{const e=t.target?.closest?.(".clrt-branch");e&&e.closest("."+a).querySelectorAll(".clrt-link").forEach((t=>t.classList.toggle("hover",t.getAttribute("data-clrt-res")===e.dataset.res)))})),document.addEventListener("focusout",(t=>{const e=t.target?.closest?.(".clrt-branch");e&&e.closest("."+a).querySelectorAll(".clrt-link.hover").forEach((t=>t.classList.remove("hover")))}));const g=new MutationObserver((()=>{i()&&u()}));document.addEventListener("DOMContentLoaded",(()=>{const t=document.getElementById("clinicalFollowup");t&&g.observe(t,{childList:!0}),u()}),{once:!0}),window.addEventListener("resize",u,{passive:!0})})();
;(()=>{"use strict";const t=t=>String(t??"").replace(/[&<>"']/g,(t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[t])));let e=null,n="",a=null,o=null,l=null,c=null;const i={sites:"موقع العمل",residences:"مركز السكن"},r=t=>String(t??"").normalize("NFKC").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").toLowerCase().trim();function s(){const t=new Map(e.options[n]);for(const a of e.state[n])t.has(a)||t.set(a,0);return[...t].sort(((t,e)=>e[1]-t[1]||t[0].localeCompare(e[0],"ar",{numeric:!0}))).filter((([t])=>r(t).includes(r(o.value))))}function d(){if(!a||a.hidden||!c?.isConnected)return;const t=c.getBoundingClientRect(),e=Math.min(340,innerWidth-24);a.style.width=e+"px",a.style.left=Math.max(12,Math.min(innerWidth-e-12,t.right-e))+"px",a.style.top=Math.max(8,Math.min(innerHeight-a.offsetHeight-8,t.bottom+6))+"px"}function u(){if(!n||!e)return;const o=l.scrollTop,c=l.contains(document.activeElement)?document.activeElement.value:null;a.querySelector("b").textContent=i[n],l.innerHTML=s().map((([a,o])=>`<label><input type="checkbox" value="${t(a)}" ${e.state[n].has(a)?"checked":""}><span>${t(a)}</span><small>${o.toLocaleString("en-US")}</small></label>`)).join("")||"<p>لا توجد نتائج مطابقة.</p>",l.scrollTop=o,null!==c&&[...l.querySelectorAll("input")].find((t=>t.value===c))?.focus({preventScroll:!0}),a.querySelector("[data-location-count]").textContent=e.state[n].size+" محدد",d()}function p(t=!1){a&&(a.hidden=!0,c?.setAttribute("aria-expanded","false"),t&&c?.focus({preventScroll:!0}),n="")}function h(){e.onChange(),u()}function m(){a||(a=document.createElement("section"),a.className="cl142-location-pop",a.hidden=!0,a.setAttribute("role","dialog"),a.setAttribute("aria-label","اختيار متعدد مع بحث"),a.innerHTML='<div class="cl142-pop-head"><b></b><span data-location-count></span><button type="button" data-location-close aria-label="إغلاق">×</button></div><input type="search" aria-label="بحث في الاختيارات" placeholder="ابحث هنا…"><div class="cl142-pop-actions"><button type="button" data-location-all>تحديد نتائج البحث</button><button type="button" data-location-clear>مسح الاختيار</button></div><div class="cl142-pop-list"></div>',document.body.append(a),o=a.querySelector("input[type=search]"),l=a.querySelector(".cl142-pop-list"),o.oninput=u,l.onchange=t=>{t.target.matches("input[type=checkbox]")&&(t.target.checked?e.state[n].add(t.target.value):e.state[n].delete(t.target.value),h())},a.querySelector("[data-location-close]").onclick=()=>p(!0),a.querySelector("[data-location-all]").onclick=()=>{for(const[t]of s())e.state[n].add(t);h()},a.querySelector("[data-location-clear]").onclick=()=>{e.state[n].clear(),h()},document.addEventListener("pointerdown",(t=>{a.hidden||a.contains(t.target)||t.target.closest("[data-cl142-filter]")||p()}),{passive:!0}),document.addEventListener("keydown",(t=>{"Escape"!==t.key||a.hidden||p(!0)})),window.addEventListener("resize",d,{passive:!0}),window.addEventListener("scroll",d,{passive:!0,capture:!0}))}"loading"===document.readyState?document.addEventListener("DOMContentLoaded",m,{once:!0}):m(),window.__opmLocationFilters={mount(t){m(),e=t;for(const t of e.host.querySelectorAll("[data-cl142-filter]"))t.onclick=()=>{const e=t.dataset.cl142Filter;if(n===e&&!a.hidden)return p(!0);c?.setAttribute("aria-expanded","false"),n=e,c=t,c.setAttribute("aria-expanded","true"),o.value="",a.hidden=!1,u(),o.focus({preventScroll:!0})};n&&!a.hidden&&(c=e.host.querySelector(`[data-cl142-filter="${n}"]`),c?.setAttribute("aria-expanded","true"),u())},close:p}})();
;
} catch (error) {
  console.error("OPM startup: opm-js-bundle-10-v71.js", error);
}

/* opm-clinical-followup-v20.js */
try {
!function(){"use strict";var e=[{key:"scope",label:"منظار القولون",short:"أورام القولون",kicker:"الفحص المبكر",icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4H7a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h2m6-16h2a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-2"/><path d="M9 7c4 0 6 1 6 4s-2 4-6 4M15 7c-4 0-6 1-6 4s2 4 6 4M9 19v2M15 19v2"/></svg>',tone:"cyan"},{key:"prostate",label:"أورام البروستاتا",short:"أورام البروستاتا",kicker:"متابعة المسالك",icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v4M9 6h6"/><path d="M8 10c-2.5 1-4 3.5-4 6.5C4 19.5 6 22 9 22h6c3 0 5-2.5 5-5.5 0-3-1.5-5.5-4-6.5"/><circle cx="12" cy="14" r="2.5"/></svg>',tone:"violet"},{key:"cervix",label:"عنق الرحم",short:"عنق الرحم",kicker:"صحة المرأة",icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="5"/><path d="M12 13v5M9 21h6"/><path d="M9 8h6"/></svg>',tone:"rose"},{key:"lung",label:"أشعة الرئة",short:"أشعة الرئة",kicker:"الفحص المبكر",icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8c-2.2 0-4 1.8-4 4v5c0 1.7 1.3 3 3 3h1.5c.8 0 1.5-.7 1.5-1.5V15c0-1.1.9-2 2-2h1"/><path d="M18 8c2.2 0 4 1.8 4 4v5c0 1.7-1.3 3-3 3h-1.5c-.8 0-1.5-.7-1.5-1.5V15c0-1.1-.9-2-2-2h-1"/><path d="M12 5v7"/></svg>',tone:"sky"},{key:"smoking",label:"الإقلاع عن التدخين",short:"الإقلاع عن التدخين",kicker:"الفحص الوقائي",icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 15h9l1.5-2H19"/><path d="M3 19h7"/><path d="M17 7c1.2-1.2 1.2-3.2 0-4.4"/><path d="M19.5 9c1.2-1.2 1.2-3.2 0-4.4"/><path d="M4 4l16 16"/></svg>',tone:"amber"}],t={key:"all",label:"كل الفحوصات الإكلينيكية",short:"النظرة الشاملة",kicker:"إجمالي الفحوصات",icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12l2 2 4-4"/></svg>',tone:"mint"},n={requested:"مطلوب",referral:"تحويل لعمل منظار",inprogress:"قيد التنفيذ",done:"مكتمل / سليم",flag:"يستدعي متابعة",refused:"رفض الإجراء",unfit:"غير لائق صحيًا",other:"غير مصنف"},i={origin:"",key:"all",stages:[],site:"",residence:"",q:"",page:0,showAllRes:!1,sites:new Set,residences:new Set};function o(e){return String(e??"").replace(/[&<>"']/g,(function(e){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[e]}))}function s(e){return String(e??"").trim()}function a(e,t){var n=s(e).normalize("NFKC").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/\s+/g," ").trim();return n?/رفض|رافض|refus/i.test(n)?"refused":/غير لائق/.test(n)?"unfit":"scope"===t&&/تحويل(?:\s+لعمل)?\s*(?:منظار|المنظار|لمنظار)|تحويل/.test(n)&&!/لم يتم التحويل|لا يوجد تحويل|غير محول/.test(n)?"referral":/جاري|جارٍ|قيد التنفيذ|تحت التنفيذ/.test(n)?"inprogress":/غير مطلوب|ليس مطلوب|مش مطلوب|لم يطلب|لا يحتاج/.test(n)?"other":/^(?:جديد|جديدة)$|مطلوب|جديد/.test(n)?"requested":/abnormal|غير طبيعي|غير سليم|suspicion|positive|اشتباه|إيجاب|ايجاب/i.test(n)?"flag":/negative|normal|تم التنفيذ|تم تلقي|مكتمل|تمت|done|تم عمل/i.test(n)?"done":"other":"other"}var r=null;function l(e){return!!s(e)&&!/^(?:—|-|0|null|undefined|not needed|غير مطلوب|ليس مطلوب|لا يحتاج)$/i.test(s(e))}const c={scope:["FIT","fitResult"],prostate:["PSA","psaResult"]},d=Object.entries(c),u={scope:new Set,prostate:new Set};function p(e){const t=s(e.prostate).normalize("NFKC").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/[\u064b-\u065f\u0670\u200e\u200f]/g,"").replace(/\s+/g," ").trim();return!(!l(t)||/^(?:n\/?a|none|not (?:recorded|requested)|لا يوجد|لا يحتاج|غير مطلوب|ليس مطلوب|مش مطلوب|غير مسجل|لم يسجل|لم يطلب|لم يتم تسجيل)(?:$|\s)/i.test(t))&&!/^مطلوب تقييم بعد نتيجه\s+psa/i.test(t)}function f(e){const t={scope:new Set,prostate:new Set},n=window.__opmLabOutcome?.classify;if(!n||!window.__opmPersonKey)return t;for(const i of e)for(const[e,[o,a]]of d){if(!s(i[a])||"suspect"!==n(o,i).status)continue;const r=window.__opmPersonKey(i);r&&t[e].add(r)}return t}function h(e,t){if(!e.__clinicalHigh?.[t])return null;const n=window.__opmPersonKey?.(e);return n&&u[t].has(n)?n:null}function g(e){return e?window.__opmDate?.format?window.__opmDate.format(e):String(e):""}function _(e,t,n){const i=s(t);if(!i)return!1;if(window.__opmLabOutcome?.classify){const t="FIT"===e?"fitResult":"psaResult";return"none"!==window.__opmLabOutcome.classify(e,{...n||{},[t]:i}).status}return!/^(?:—|-|–|null|undefined|none|n\/?a|not done|not needed|pending|مطلوب|قيد التنفيذ|جاري التنفيذ|لا يوجد|لم تظهر النتيجة)$/i.test(i)}function y(e,t){const n=c[t][1],i="scope"===t?e.__mohFitInfo:"prostate"===t?e.__mohPsaInfo:null,s="scope"===t?e.__fitHistory||[]:"prostate"===t&&e.__psaHistory||[],a="scope"===t?"أحدث FIT من شيت MOH":"أحدث PSA من شيت MOH",r=Math.max(s.length,Number("scope"===t?i?.fitCount:i?.psaCount)||0),l=i?a+(i.effectiveDate?" · بتاريخ "+g(i.effectiveDate):"")+(i.lab?" · "+i.lab:"")+(r>1?" · (إجمالي "+r+" نتيجة)":""):"",d=i&&i.effectiveDate?'<small style="display:block;font-size:10px;opacity:.75" dir="ltr">'+o(g(i.effectiveDate))+"</small>":"";return"<td"+(l?' title="'+o(l)+'"':"")+'><span class="opm-clinical-lab-result"><bdi>'+o(e[n]||"—")+"</bdi>"+(h(e,t)?'<span class="opm-clinical-new">جديد</span>':"")+"</span>"+d+"</td>"}function m(e,t){return"scope"===t?Array.isArray(e.__fitHistory)?e.__fitHistory:[]:"prostate"===t&&Array.isArray(e.__psaHistory)?e.__psaHistory:[]}function reqPendingLabInfo(e,t){if(!e||("scope"!==t&&"prostate"!==t))return null;const r=s(e.required||"");const needFit=/(?:^|[^a-z])FIT(?:$|[^a-z])/i.test(r)||/مطلوب|قيد التنفيذ|جاري|الكوب|العين/i.test(s(e.fitStatus||""));const needPsa=/(?:^|[^a-z])PSA(?:$|[^a-z])/i.test(r)||/مطلوب|قيد التنفيذ|جاري|تم سحب/i.test(s(e.psaStatus||""));const hasFit=(Array.isArray(e.__fitHistory)&&e.__fitHistory.length>0)||_("FIT",e.fitResult,e);const hasPsa=(Array.isArray(e.__psaHistory)&&e.__psaHistory.length>0)||_("PSA",e.psaResult,e);const pend="scope"===t?[...(needFit&&!hasFit?["FIT"]:[]),...(needPsa&&!hasPsa?["PSA"]:[])]:[...(needPsa&&!hasPsa?["PSA"]:[]),...(needFit&&!hasFit?["FIT"]:[])];if(!pend.length)return null;const stTxt=s((e.fitStatus||"")+" "+(e.psaStatus||"")+" "+(e.labStatus||""));const inProg=/قيد التنفيذ|جاري|جارٍ|سلم\s*(?:الك(?:ا|و)?ب|العين)|استلم\s*الك|تم\s*سحب/i.test(stTxt);const labs=pend.join(" + ");return{labs,inProg,text:"مطلوب "+labs+(inProg?" (قيد التنفيذ)":" (لم يُنفَّذ بعد)")};}function directReason(e,t,n){const p=reqPendingLabInfo(e,t),isS="scope"===t,lbl=isS?"منظار مباشر":"رنين مباشر",lab=isS?"FIT":"PSA";if(p)return lbl+(n?" منفذ":"")+" — "+p.text;return n?lbl+" منفذ (مكتمل / له نتيجة مسجلة)":lbl+" بدون تحاليل "+lab+" مسجلة";}function w(e,t){if("scope"!==t&&"prostate"!==t)return"—";const n=m(e,t);if(!n.length){const p=reqPendingLabInfo(e,t);return p?p.text:"بدون تحاليل"}if(1===n.length){const e=n[0];return(e.date?g(e.date)+": ":"")+e.result}return n.map(((e,t)=>t+1+") "+(e.date?g(e.date)+": ":"")+e.result)).join(" ← ")}function v(e){const t="function"==typeof healthId?healthId(e?.nid??e?.nationalId??e?.["الرقم القومي"]??e?.["الرقم القومى"]):s(e?.nid??e?.nationalId??"").replace(/\D/g,"");return/^\d{14}$/.test(t)?t:""}function k(e){return s(e?.sap??e?.SAP??"").replace(/\.0+$/,"").replace(/\D/g,"").replace(/^0+(?=\d)/,"")||""}function b(e){const t=v(e);if(t&&("2"===t[0]||"3"===t[0])){const e=("2"===t[0]?1900:2e3)+Number(t.slice(1,3)),n=Number(t.slice(3,5)),i=Number(t.slice(5,7));if(n>=1&&n<=12&&i>=1&&i<=31){const t=window.__opmDate?.today?.()||(new Date).toISOString().slice(0,10),o=Number(t.slice(0,4)),s=Number(t.slice(5,7)),a=Number(t.slice(8,10));if(e>=1915&&e<=o){let t=o-e;if((s<n||s===n&&a<i)&&t--,t>=0&&t<=120)return String(t)}}}const n=s(e?.age??e?.["العمر"]??e?.["السن"]??"").replace(/[٠-٩]/g,(e=>String("٠١٢٣٤٥٦٧٨٩".indexOf(e))));if(/^\d{1,3}$/.test(n)){const e=Number(n);if(e>0&&e<=120)return String(e)}return"—"}function S(e){const t=v(e);return t&&window.__mohLab?.latestFit?.(t)||null}function A(e){const t=v(e);return t&&window.__mohLab?.latestPsa?.(t)||null}function M(e,t,n){const i="scope"===t?"FIT":"PSA",o="scope"===t?"fitResult":"psaResult",a=v(e),r=window.__opmLabOutcome?.classify,l=a?"scope"===t?window.__mohLab?.fitHistory?.(a):window.__mohLab?.psaHistory?.(a):null,c=Array.isArray(l)&&l.length?l:n?[{result:n.result,effectiveDate:n.effectiveDate||"",execDate:n.execDate||"",lab:n.lab||"",approved:!!n.approved}]:[];if(c.length)return c.map((t=>{const n=r?r(i,{...e,[o]:t.result}).status:"review";return{date:t.effectiveDate||t.execDate||"",result:s(t.result),lab:s(t.lab),approved:!!t.approved,status:n}})).filter((e=>!!e.result));if(_(i,e[o],e)){const t=r?r(i,e).status:"review";return[{date:"",result:s(e[o]),lab:s(e.lab),approved:!1,status:t}]}return[]}window.__opmTrackClinicalHighResults=function(e,t){if(!Array.isArray(e)||!e.length||!Array.isArray(t)||document.documentElement.classList.contains("el-auth-locked"))return;const n=f(e),i=f(t);for(const e of Object.keys(c)){const t=u[e];for(const n of t)i[e].has(n)||t.delete(n);for(const o of i[e])n[e].has(o)||t.add(o)}};let x=null;function O(e,t){const n=v(e),i=window.__clinicalMOH?.info?.()||{};if(n&&"function"==typeof window.__clinicalMOH?.newerHealthySurvey&&i.surveysLoaded){const o=i.loaded&&"function"==typeof window.__clinicalServiceDateValue&&window.__clinicalServiceDateValue(e,t)||"",s=window.__clinicalMOH.newerHealthySurvey(n,t,o);if(s)return s}let o="";try{i.loaded&&"function"==typeof window.__clinicalServiceDateValue&&(o=window.__clinicalServiceDateValue(e,t)||"")}catch(e){}if(!o)try{"function"==typeof window.__surveyDateValue&&(o=window.__surveyDateValue(e,t)||"")}catch(e){}if(!o){const t=window.__opmDate?.parse?window.__opmDate.parse(e.date||e["تاريخ الاستبيان"],"dmy"):s(e.date).slice(0,10);/^\d{4}-\d{2}-\d{2}$/.test(t)&&(o=t)}const a=function(){const e=Array.isArray(window.__ALL_DATA_RAW)&&window.__ALL_DATA_RAW.length?window.__ALL_DATA_RAW:null,t=window.__dataRevision||0;if(!e)return null;if(x&&x.raw===e&&x.length===e.length&&x.rev===t)return x;const n=new Map,i=new Map;for(const t of e){if(!t)continue;const e=window.__opmDate?.parse?window.__opmDate.parse(t.date||t["تاريخ الاستبيان"]||t.surveyDate,"dmy"):s(t.date).slice(0,10);if(!e||!/^\d{4}-\d{2}-\d{2}$/.test(e))continue;const o="function"==typeof reqFit?reqFit(t):/(?:^|[^a-z])FIT(?:$|[^a-z])/i.test(s(t.required)),a="function"==typeof reqPsa?reqPsa(t):/(?:^|[^a-z])PSA(?:$|[^a-z])/i.test(s(t.required)),r=_("FIT",t.fitResult,t),c=_("PSA",t.psaResult,t),d={date:e,hasFit:o||r,hasPsa:a||c,hasScope:l(t.scope),hasProstate:p(t)},u=v(t);if(u){let e=n.get(u);e||(e=[],n.set(u,e)),e.push(d)}const f=k(t);if(f){let e=i.get(f);e||(e=[],i.set(f,e)),e.push(d)}}return x={raw:e,length:e.length,rev:t,byNid:n,bySap:i},x}();if(a){const i=k(e),s=n&&a.byNid.get(n)||i&&a.bySap.get(i)||null;if(s&&s.length){let e=o;for(const n of s){("scope"===t?n.hasScope:n.hasProstate)&&(!e||n.date>e)&&(e=n.date)}if(e){let n=null;for(const i of s){if(i.date<=e)continue;const o="scope"===t?i.hasScope:i.hasProstate;i.hasFit||i.hasPsa||o||(!n||i.date>n.date)&&(n=i)}if(n)return{date:n.date,refDate:e,source:"بيانات الاستبيانات"}}}}return null}let L=!1,R=!1;function D(){const e=window.__mohLab;if(!e)return;const t=e.info?.()||{};t.loaded||t.error?L=!0:R||t.loading||(R=!0,Promise.resolve(e.restore?.()).then((()=>{const t=e.info?.()||{};return t.loaded?(L=!0,r=null,void oe()):t.loading||"function"!=typeof e.refreshSoft?void 0:Promise.resolve(e.refreshSoft()).finally((()=>{L=!0,r=null,oe()}))})).catch((()=>{L=!0,r=null,oe()})).finally((()=>{R=!1})))}function T(){if(!("undefined"!=typeof DATA&&Array.isArray(DATA)&&DATA.length>0))return!1;const e=window.__mohLab,t=e?.info?.()||{},n=!e&&"loading"===document.readyState||!!e&&!t.loaded&&!t.error&&!L,i=window.__clinicalMOH,o=i?.info?.()||{},s=!!i&&"function"==typeof i.newerHealthySurvey&&!o.surveysLoaded&&!o.surveysSettled;return n||s}function E(e,t){return e.__clinicalOrigins?.[t]||"direct"}function F(e,t){return e.__clinicalReasons?.[t]||"مسجل ضمن بيانات الفحوصات"}function H(){const t="undefined"!=typeof DATA&&Array.isArray(DATA)?DATA:[],n=window.__dataRevision||0,i=window.__dashboardRegion||"all",o=window.__mohLab?.info?.()||{},c=window.__clinicalMOH?.info?.()||{},d=(o.loaded?"1":"0")+"|"+(o.revision||0)+"|"+(o.hash||"")+"|"+Object.keys(window.__mohLab?.latestFitByNid?.()||{}).length+"|"+Object.keys(window.__mohLab?.latestPsaByNid?.()||{}).length+"|"+Object.keys(window.__mohLab?.fitHistoryByNid?.()||{}).length+"|"+Object.keys(window.__mohLab?.psaHistoryByNid?.()||{}).length+"|"+(c.revision||0)+"|"+(c.surveyRevision||0);if(!r||r.source!==t||r.master!==window.__ALL_DATA_MASTER||r.length!==t.length||r.revision!==n||r.region!==i||r.mohSig!==d||r.first!==t[0]||r.last!==t[t.length-1]){const o=Object.create(null);o.all=[],e.forEach((e=>o[e.key]=[]));const c={scope:[],prostate:[]};for(const n of t){const t=new Set(e.filter((e=>"prostate"===e.key?p(n):l(n[e.key]))).map((e=>e.key))),i={},r=S(n),d=M(n,"scope",r),u=r?r.result:d.length?d[d.length-1].result:s(n.fitResult);u&&(i.scope=window.__opmLabOutcome?.classify("FIT",r?{...n,fitResult:r.result}:{...n,fitResult:u}));const f=A(n),h=M(n,"prostate",f),_=f?f.result:h.length?h[h.length-1].result:s(n.psaResult);if(_&&(i.prostate=window.__opmLabOutcome?.classify("PSA",f?{...n,psaResult:f.result}:{...n,psaResult:_})),!t.size&&"suspect"!==i.scope?.status&&"suspect"!==i.prostate?.status)continue;const y=new Set(t),m={...n,fitResult:u||n.fitResult,psaResult:_||n.psaResult,__mohFitInfo:r||null,__mohPsaInfo:f||null,__fitHistory:d,__psaHistory:h,__clinicalOrigins:{},__clinicalReasons:{},__clinicalHigh:{scope:"suspect"===i.scope?.status,prostate:"suspect"===i.prostate?.status}};t.has("prostate")||(m.prostate="");{const e=t.has("scope"),o=d.length>0,s=i.scope,l="suspect"===s?.status,u=r?"MOH"+(r.effectiveDate?" · "+g(r.effectiveDate):""):"بيانات المصفوفة";if(e&&l)m.__clinicalOrigins.scope="scope_high_fit",m.__clinicalReasons.scope="منظار مسجل + أحدث FIT مرتفع ≥ 117 ("+u+") · "+s.reason;else if(e&&o&&!l)y.delete("scope"),m.scope="";else if(e&&!o){const e=a(n.scope,"scope"),t="done"===e||"flag"===e;(t?null:O(n,"scope"))?(y.delete("scope"),m.scope=""):(m.__clinicalOrigins.scope="direct",m.__clinicalReasons.scope=directReason(m,"scope",t))}else if(!e&&l){const e={...m,scope:"اشتباه — لم يُسجَّل منظار بعد",__clinicalOrigins:{...m.__clinicalOrigins,scope:"suspect"},__clinicalReasons:{...m.__clinicalReasons,scope:"اشتباه (خارج العدد): أحدث FIT مرتفع ≥ 117 بدون منظار مسجل ("+u+") · "+s.reason}};c.scope.push(e)}}{const e=t.has("prostate"),o=h.length>0,s=i.prostate,r="suspect"===s?.status,l=f?"MOH"+(f.effectiveDate?" · "+g(f.effectiveDate):""):"بيانات المصفوفة";if(e&&r)m.__clinicalOrigins.prostate="prostate_high_psa",m.__clinicalReasons.prostate="رنين/تأكيد بروستاتا مسجل + أحدث PSA مرتفع ≥ 4 ("+l+") · "+s.reason;else if(e&&o&&!r)y.delete("prostate"),m.prostate="";else if(e&&!o){const e=a(n.prostate,"prostate"),t="done"===e||"flag"===e;(t?null:O(n,"prostate"))?(y.delete("prostate"),m.prostate=""):(m.__clinicalOrigins.prostate="direct",m.__clinicalReasons.prostate=directReason(m,"prostate",t))}else if(!e&&r){const e={...m,prostate:"اشتباه — لم يُسجَّل رنين بعد",__clinicalOrigins:{...m.__clinicalOrigins,prostate:"suspect"},__clinicalReasons:{...m.__clinicalReasons,scope:m.__clinicalReasons.scope,prostate:"اشتباه (خارج العدد): أحدث PSA مرتفع ≥ 4 بدون رنين/تأكيد بروستاتا مسجل ("+l+") · "+s.reason}};c.prostate.push(e)}}let w=!1;for(const t of e)y.has(t.key)&&(o[t.key].push(m),w=!0);w&&o.all.push(m)}r={source:t,master:window.__ALL_DATA_MASTER,length:t.length,revision:n,region:i,mohSig:d,first:t[0],last:t[t.length-1],buckets:o,suspectBuckets:c}}return r}function P(e){return H().buckets[e]||[]}function I(e){return H().suspectBuckets[e]||[]}const q={all:'<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.45" stroke-linecap="round" stroke-linejoin="round"><rect x="12" y="8" width="25" height="34" rx="4"/><path d="M19 7h11v6H19z"/><path d="m18 23 2 2 4-4m4 3h4m-14 8 2 2 4-4m4 3h4"/><path class="opm175-icon-detail" d="M34 5v6M31 8h6"/></svg>',scope:'<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 44v-5c0-5 3-8 7-9l5-1c1 0 2-1 2-3V16c0-2-1-3-3-3H16c-2 0-3 1-3 3v16c0 3-1 6-4 6s-4-3-4-6V16C5 9 9 5 16 5h16c7 0 11 4 11 11v10c0 6-3 10-9 11l-4 1c-1 0-2 1-2 3v3"/><path d="m8 38 3 5M5 20h4m-4 8h4m4-20 1 4m9-7v4m9-4-1 4m11 10h-4m4 8h-4m-4 10-1-4"/></svg>',prostate:'<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 7c-5 1-6 6-4 11 2 6 6 10 14 10s12-4 14-10c2-5 1-10-4-11-4-1-6 2-10 2s-6-3-10-2Z"/><path d="M14 5v3m20-3v3"/><path fill="currentColor" fill-opacity=".10" d="M24 29c-5-4-11-1-10 4 1 5 6 7 10 5 4 2 9 0 10-5 1-5-5-8-10-4Z"/><path d="M24 26v18M19 32c1-1 3-1 5 1 2-2 4-2 5-1"/></svg>',cervix:'<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="5" cy="15" rx="3" ry="4"/><ellipse cx="43" cy="15" rx="3" ry="4"/><path d="M8 14c2-6 6-7 10-3m22 3c-2-6-6-7-10-3M8 18c3 0 5-1 7-3m25 3c-3 0-5-1-7-3"/><path d="M15 14c3 3 6 2 9 2s6 1 9-2c1 6-1 12-5 16v4h-8v-4c-4-4-6-10-5-16Z"/><path d="M19 22c3 1 7 1 10 0m-5 0v12"/><rect class="opm188-cervix-detail" x="20" y="33" width="8" height="6" rx="2" fill="currentColor" fill-opacity=".15"/><path d="M20 39v5m8-5v5"/></svg>',lung:'<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M22 7v16l-4 4M26 7v16l4 4M22 16l-7-5c-3-1-5 1-7 6-3 7-5 19-1 23 3 3 11 2 15-2V25m4-9 7-5c3-1 5 1 7 6 3 7 5 19 1 23-3 3-11 2-15-2V25"/><path class="opm175-icon-detail" d="M10 31c1-4 4-6 8-7m20 7c-1-4-4-6-8-7"/></svg>',smoking:'<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="24" r="19"/><path d="M10 38 38 10M11 28h17m4 0h5M15 24h12m5 0h4"/><path class="opm175-icon-detail" d="M28 15c0-2 3-3 3-6m4 10c0-2 3-3 3-6"/></svg>'};function B(e){return q[e]||q.all}function j(){return H(),r.cards||(r.cards=e.map((e=>{const t=P(e.key),n={};let i=0,o=0;for(const s of t){const t=a(s[e.key],e.key);n[t]=(n[t]||0)+1;"direct"===E(s,e.key)?i++:o++}const s=t.length,r=n.done||0,l="scope"===e.key||"prostate"===e.key?I(e.key).length:0;return{key:e.key,label:e.label,st:n,count:s,done:r,lab:o,direct:i,suspect:l,pct:s?Math.round(r/s*100):0}}))),r.cards}function C(e){return s(e.workplace)||"غير محدد"}function N(e){try{if("function"==typeof geoValue){var t=geoValue(e,0);if(t&&"—"!==t&&"0"!==t)return String(t).trim()||"غير محدد"}}catch(e){}return"غير محدد"}function $(e){var t=null;try{"function"==typeof window.__referencePersonByIds&&(t=window.__referencePersonByIds(s(e&&e.sap),s(e&&e.nid),s(e&&e.workplace)))}catch(e){}function n(){for(var e=0;e<arguments.length;e++){var t=s(arguments[e]);if(t&&"—"!==t)return t}return"—"}var i="";try{i="function"==typeof __activityOf?__activityOf(e):""}catch(e){}return{activity:n(t&&t.activity,i,e&&e.activity),department:n(t&&t.department,e&&e.department,e&&e["الإدارة"],e&&e["الادارة"]),building:n(t&&t.building,e&&e.building,e&&e["المبنى"],e&&e["المبني"]),group:n(t&&t.group,e&&e.group,e&&e["المجموعة"]),job:n(e&&e.jobAr,e&&e.job,t&&t.job),org:n(e&&e.org,e&&e.org_depth,e&&e.orgDepth,t&&t.org),workplace:n(e&&e.workplace,t&&t.workplace),empStatus:n(e&&e.empStatus,t&&t.status)}}function z(t){return"all"===i.key?e.filter((e=>s(t[e.key]))).map((e=>e.key)):[i.key]}function V(e){return[...new Set(z(e).map((t=>a(e[t],t))))]}function U(t){const n=z(t);return n.find((e=>i.stages.includes(a(t[e],e))))||n[0]||e[0].key}function K(e){var t={};return e.forEach((function(e){var n=C(e),i=N(e);t[n]||(t[n]={site:n,total:0,residences:{}}),t[n].total++,t[n].residences[i]=(t[n].residences[i]||0)+1})),Object.keys(t).map((function(e){var n=t[e];return n.resList=Object.keys(n.residences).map((function(e){return{name:e,count:n.residences[e]}})).sort((function(e,t){return t.count-e.count})),n})).sort((function(e,t){return t.total-e.total}))}function W(){var t="all"===i.key?"كل المتابعات":(e.find((function(e){return e.key===i.key}))||{}).label||"فحص",o=Array.isArray(i.stages)?i.stages:[],s=o.length?o.map((function(e){return n[e]||e})).join(" + "):"كل المواقف",a="";return i.sites.size&&(a+=" · مواقع: "+[...i.sites].join("، ")),i.residences.size&&(a+=" · مراكز السكن: "+[...i.residences].join("، ")),t+" — "+s+(i.origin?" · "+("scope_high_fit"===i.origin?"منظار + أحدث FIT ≥ 117 (MOH)":"prostate_high_psa"===i.origin?"رنين + أحدث PSA ≥ 4 (MOH)":"suspect"===i.origin?"scope"===i.key?"اشتباه FIT ≥ 117 (خارج العدد)":"اشتباه PSA ≥ 4 (خارج العدد)":"direct_req"===i.origin?"مباشر · مطلوب تحليل":"direct_nolab"===i.origin?"مباشر · بدون تحاليل":"مباشر (بدون تحاليل)"):"")+a}function Z(){if("clinical"!==document.body.dataset.activeTab||"chronic"===document.body.dataset.activeInitiative||"1"===document.body.dataset.checkupsOpen)return void(window.__clinicalNeedsRefresh=!0);window.__clinicalMOH?.restoreSurveys?.(),window.__clinicalMOH?.ensure?.(),D();const r=T();var l=document.getElementById("clinicalFollowup");if(!l)return;const c=JSON.stringify([r,i.key,i.origin,i.stages,[...i.sites],[...i.residences],i.q,i.page,window.__orgFilters?.revision?.("clinical-report")||0]),d=l.querySelector(".cl44-scroll"),p=l.__clinicalViewKey===c&&d?[d.scrollTop,d.scrollLeft]:null;l.__clinicalViewKey=c;const f=l.querySelector("#cl44stageMulti"),_=!!f?.open,v=f?.querySelector(".cl44-stage-options")?.scrollTop||0,k=document.activeElement,S="cl44q"===k?.id,A=S?k.selectionStart:null;var M=P("all"),x=j(),O=x.reduce((function(e,t){return e+t.done}),0),L=x.reduce((function(e,t){return e+t.count}),0),R=L?Math.round(O/L*100):0,H=M.length,q="suspect"!==i.origin||"scope"!==i.key&&"prostate"!==i.key?("all"===i.key?M:P(i.key)).filter((e=>!i.origin||("direct_req"===i.origin?"direct"===E(e,i.key)&&!!reqPendingLabInfo(e,i.key):"direct_nolab"===i.origin?"direct"===E(e,i.key)&&!reqPendingLabInfo(e,i.key):E(e,i.key)===i.origin))):I(i.key),z=function(e){var t={};return e.forEach((e=>V(e).forEach((e=>t[e]=(t[e]||0)+1)))),["requested","referral","inprogress","done","flag","refused","unfit","other"].filter((e=>t[e]>0)).map((e=>({key:e,label:n[e]||e,count:t[e]})))}(q),Z=z.map((function(e){return e.key}));i.stages=(Array.isArray(i.stages)?i.stages:[]).filter((function(e){return-1!==Z.indexOf(e)}));var J=i.stages.slice(),Q=q.filter((e=>!J.length||function(e,t){return!t.length||V(e).some((e=>t.includes(e)))}(e,J)));if(i.q){const t=i.q.toLowerCase();Q=Q.filter((n=>[n.name,n.sap,n.nid,b(n),n.workplace,n.empStatus,n.fitResult,n.psaResult,w(n,U(n)),geoValue(n,1),geoValue(n,0),window.__clinicalServiceDateText(n,U(n)),...e.map((e=>n[e.key]))].join(" ").toLowerCase().includes(t)))}const Y=window.__orgFilters.apply("clinical-report",Q),G=new Map,X=new Map;for(const e of Y)i.residences.size&&!i.residences.has(N(e))||G.set(C(e),(G.get(C(e))||0)+1),i.sites.size&&!i.sites.has(C(e))||X.set(N(e),(X.get(N(e))||0)+1);Q=Q.filter((e=>(!i.sites.size||i.sites.has(C(e)))&&(!i.residences.size||i.residences.has(N(e)))));var ee=Q.slice();Q=window.__orgFilters.apply("clinical-report",Q),"suspect"!==i.origin&&"scope_high_fit"!==i.origin&&"prostate_high_psa"!==i.origin||!u[i.key]?.size||(Q=Q.slice().sort(((e,t)=>Number(!!h(t,i.key))-Number(!!h(e,i.key))))),i.page=Math.max(0,Math.min(i.page||0,Math.max(0,Math.ceil(Q.length/150)-1)));var te=K(Y),ne='<div class="cl44 cl44-simple cl90-executive">',ie={};function se(e,t){return i.origin===e&&i.key===t}function ae(e,t,n,i,s,a){var l=Math.max(0,Math.min(100,Number(n)||0)),c=2*Math.PI*44,d=(l/100*c).toFixed(2)+" "+c.toFixed(2);const u=["scope","prostate"].includes(e.key)?P(e.key):null,p='<svg class="opm175-medical-wave" viewBox="0 0 220 34" preserveAspectRatio="none" aria-hidden="true"><path d="M0 27h55l8-5 5 9 8-21 9 25 8-8h42l9-5 7 6 8-12 7 12h54"/></svg>',f=r&&("all"===e.key||"scope"===e.key||"prostate"===e.key),g=f?"…":Number(t).toLocaleString("en-US"),_=f?"…":l+"%",y='<div role="button" tabindex="0" aria-label="'+o(e.short||e.label)+(f?"، جارٍ مطابقة بيانات MOH":"، إجمالي "+Number(t).toLocaleString("en-US")+"، نسبة الإنجاز "+l+"%")+'" class="fx-card cl90-fx-card opm166-clinical-card opm175-clinical-card fx-'+o(e.tone)+(s?" active":"")+'" aria-pressed="'+(s?"true":"false")+'" data-key="'+o(e.key)+'"><div class="opm166-clinical-heading"><span class="opm166-clinical-icon" aria-hidden="true">'+B(e.key)+'</span><span class="opm166-clinical-title">'+o(e.short||e.label)+'</span></div><div class="opm166-clinical-data"><strong class="opm166-clinical-total" dir="ltr">'+g+'</strong><div class="opm166-clinical-progress" title="'+(f?"جارٍ مطابقة بيانات MOH…":"نسبة الإنجاز: "+l+"%")+'" aria-label="'+(f?"جارٍ مطابقة بيانات MOH":"نسبة الإنجاز "+l+"%")+'"><svg viewBox="0 0 108 108" aria-hidden="true"><circle class="opm166-ring-track" cx="54" cy="54" r="44"/><circle class="opm166-ring-fill" cx="54" cy="54" r="44" stroke-dasharray="'+(f?"0 "+c.toFixed(2):d)+'" transform="rotate(-90 54 54)"/></svg><b dir="ltr">'+_+"</b></div></div>"+(u?"":p)+"</div>";if(!u)return ["scope","prostate"].includes(e.key)?`<div class="opm189-clinical-unit" data-clinical-unit="${e.key}">${y}</div>`:y;const m=u.filter((t=>"direct"===E(t,e.key))),mReq=m.filter((t=>!!reqPendingLabInfo(t,e.key))),mNo=m.filter((t=>!reqPendingLabInfo(t,e.key))),w="scope"===e.key?u.filter((e=>"scope_high_fit"===E(e,"scope"))):[],v="prostate"===e.key?u.filter((e=>"prostate_high_psa"===E(e,"prostate"))):[],k=I(e.key),b=new Set(k.map((t=>h(t,e.key))).filter(Boolean)).size,S="scope"===e.key?new Set(w.map((e=>h(e,"scope"))).filter(Boolean)).size:0,A="prostate"===e.key?new Set(v.map((e=>h(e,"prostate"))).filter(Boolean)).size:0,dLbl="scope"===e.key?"منظار مباشر":"رنين مباشر",mkBtn=([t,n,i,o,s,a])=>`<button type="button" class="${a}" data-clinical-origin="${t}" data-clinical-service="${e.key}" aria-pressed="${se(t,e.key)}" title="${o}"><span>${n}${"suspect"===t?' <small class="opm-outside-tag">خارج العدد</small>':""}</span><span class="opm-clinical-route-count"><b dir="ltr">${f?"…":i.toLocaleString("en-US")}</b>${s?`<span class="opm-clinical-new" aria-label="${s} حالة جديدة"><bdi>${s.toLocaleString("en-US")}</bdi> جديد</span>`:""}</span></button>`,row1="scope"===e.key?`<div class="opm-routes-trio" role="group" aria-label="توزيع حالات منظار القولون">`+`<button type="button" class="opm-trio-cell" data-clinical-origin="scope_high_fit" data-clinical-service="scope" aria-pressed="${se("scope_high_fit","scope")}" title="منظار مسجل + أحدث نتيجة FIT ≥ 117"><span>+ FIT ≥ 117</span><span class="opm-clinical-route-count"><b dir="ltr">${f?"…":w.length.toLocaleString("en-US")}</b>${S?`<span class="opm-clinical-new"><bdi>${S.toLocaleString("en-US")}</bdi></span>`:""}</span></button>`+`<button type="button" class="opm-trio-cell is-req" data-clinical-origin="direct_req" data-clinical-service="scope" aria-pressed="${se("direct_req","scope")}" title="منظار مباشر — مطلوب تحليل لم يُنفَّذ بعد"><span>مباشر · مطلوب</span><b dir="ltr">${f?"…":mReq.length.toLocaleString("en-US")}</b></button>`+`<button type="button" class="opm-trio-cell" data-clinical-origin="direct_nolab" data-clinical-service="scope" aria-pressed="${se("direct_nolab","scope")}" title="منظار مباشر — بدون تحاليل مطلوبة"><span>مباشر · بدون</span><b dir="ltr">${f?"…":mNo.length.toLocaleString("en-US")}</b></button>`+`</div>`:`<div class="opm-routes-trio" role="group" aria-label="توزيع حالات أورام البروستاتا">`+`<button type="button" class="opm-trio-cell" data-clinical-origin="prostate_high_psa" data-clinical-service="prostate" aria-pressed="${se("prostate_high_psa","prostate")}" title="رنين/تأكيد بروستاتا مسجل + أحدث نتيجة PSA ≥ 4"><span>+ PSA ≥ 4</span><span class="opm-clinical-route-count"><b dir="ltr">${f?"…":v.length.toLocaleString("en-US")}</b>${A?`<span class="opm-clinical-new"><bdi>${A.toLocaleString("en-US")}</bdi></span>`:""}</span></button>`+`<button type="button" class="opm-trio-cell is-req" data-clinical-origin="direct_req" data-clinical-service="prostate" aria-pressed="${se("direct_req","prostate")}" title="رنين مباشر — مطلوب تحليل لم يُنفَّذ بعد"><span>مباشر · مطلوب</span><b dir="ltr">${f?"…":mReq.length.toLocaleString("en-US")}</b></button>`+`<button type="button" class="opm-trio-cell" data-clinical-origin="direct_nolab" data-clinical-service="prostate" aria-pressed="${se("direct_nolab","prostate")}" title="رنين مباشر — بدون تحاليل مطلوبة"><span>مباشر · بدون</span><b dir="ltr">${f?"…":mNo.length.toLocaleString("en-US")}</b></button>`+`</div>`,M="scope"===e.key?row1+mkBtn(["suspect","اشتباه · FIT ≥ 117",k.length,"أحدث نتيجة FIT ≥ 117 بدون منظار مسجل — زر مستقل خارج إجمالي العدد",b,"opm-clinical-suspect-btn"]):row1+mkBtn(["suspect","اشتباه · PSA ≥ 4",k.length,"أحدث نتيجة PSA ≥ 4 بدون رنين/تأكيد بروستاتا مسجل — زر مستقل خارج إجمالي العدد",b,"opm-clinical-suspect-btn"]);return`<div class="opm189-clinical-unit" data-clinical-unit="${e.key}">${y}<div class="opm189-clinical-routes" role="group" aria-label="مصدر متابعة ${o(e.short||e.label)}">${M}</div>${p}</div>`}x.forEach((function(e){Object.keys(e.st).forEach((function(t){ie[t]=(ie[t]||0)+e.st[t]}))})),ne+='<div class="fx-grid cl90-fx-grid">',ne+=ae(t,H,R,0,"all"===i.key),x.forEach((function(t){var n=e.find((function(e){return e.key===t.key}))||{key:t.key,label:t.label,short:t.label,kicker:"فحص إكلينيكي",icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/></svg>',tone:"mint"};ne+=["cervix","lung","smoking"].includes(n.key)?`<div class="opm189-clinical-unit" data-clinical-unit="${n.key}">${ae(n,t.count,t.pct,t.done,i.key===t.key,t.st)}</div>`:ae(n,t.count,t.pct,t.done,i.key===t.key,t.st)})),ne+="</div>";const re=r&&("all"===i.key||"scope"===i.key||"prostate"===i.key);var le=re?0:q.length;ne+='<div class="cl90-stage-ribbon opm175-status-ribbon" role="group" aria-label="شريط تصفية المواقف الإكلينيكية">'+(re?'<span class="muted" style="font-size:12px;padding:4px 8px">جارٍ مطابقة أحدث نتائج واستبيانات MOH…</span>':""),(re?[]:z).forEach((function(e){var t=-1!==J.indexOf(e.key),n=le?Math.round(e.count/le*100):0;ne+='<button type="button" class="cl90-stage-pill stage-'+o(e.key)+(t?" active":"")+'" data-ribbon-stage="'+o(e.key)+'"><span>'+o(e.label)+"</span><b>"+e.count.toLocaleString("en-US")+"</b><small>"+n+"%</small></button>"})),ne+="</div>",ne+=window.__opmClinicalPlaces(te,i),ne+='<div class="cl44-table-wrap"><div class="cl142-sticky">',ne+='<div class="cl44-tools fx-tools">',ne+='<div class="cl44-tools-title"><b>قائمة الحالات</b><span>'+(re?"جارٍ المطابقة…":Q.length.toLocaleString("en-US")+" شخص")+"</span></div>",ne+='<div class="cl44-tools-row cl44-tools-row--focused">',ne+='<label class="cl44-field cl139-search cl139-search--wide"><span>بحث</span><input id="cl44q" type="search" aria-label="البحث في الفحوصات" placeholder="اسم / SAP / رقم قومي / موقع" value="'+o(i.q)+'"/></label>',ne+='<div class="cl44-actions">',ne+='<button type="button" id="cl44reset" class="cl44-reset">مسح</button>',ne+='<button type="button" id="clinicalReportExport" class="ref-clinical-export">تصدير Excel</button>',ne+="</div></div></div>";l.querySelector("#cl142Org")?.open,Object.values(window.__orgFilters.state("clinical-report")).reduce(((e,t)=>e+(t?.size||0)),0);const ce=window.__clinicalMOH.info();if(ne+=`<div class="cl142-filter-row cl142-filter-row--compact cl180-org-panel"><div class="cl180-org-controls"><div class="cl180-org-label">فلترة تنظيمية</div><div id="cl142Org" class="opm171-org-permanent" aria-label="الفلاتر التنظيمية"><div id="cl139Filters"></div></div><div class="cl180-date-action" title="${o(ce.error||"تحديث تواريخ الفحوصات من MOH")}" data-moh-state="${ce.error?"error":ce.loading?"loading":"ready"}">${window.__clinicalMOH.statusHTML()}</div></div></div>`,ne+='<div class="cl44-scroll"><table><thead><tr><th>SAP</th><th>الاسم</th><th>الرقم القومي</th><th>العمر</th><th>الوظيفة</th><th>المجموعة</th><th>المبنى</th><th>الإدارة</th><th>النشاط</th><th>الدرجة الوظيفية</th><th>Work place</th><th>موقف التشغيل</th><th>رقم التليفون</th><th>مركز السكن</th><th>قرية السكن</th><th title="للمطلوب: أحدث تاريخ AY من صف جديد لنفس الرقم القومي ونفس الفحص في MOH">تاريخ فتح الخدمة</th><th>الإجراء</th><th>الحالة</th><th>FIT</th><th>PSA</th><th title="تسلسل نتائج FIT لمنظار القولون أو PSA لرنين البروستاتا من الأقدم للأحدث (MOH)">تسلسل النتائج بالتاريخ</th><th>مصدر المتابعة</th></tr></thead><tbody>',!re&&Q.length){var de=Q.length;i.page=Math.max(0,Math.min(i.page||0,Math.max(0,Math.ceil(de/150)-1))),Q.slice(150*i.page,150*(i.page+1)).forEach((function(e){var t=U(e),i=s(e[t]),r=a(i,t),l=$(e);ne+="<tr><td>"+o(e.sap||"—")+"</td><td>"+o(e.name||"—")+"</td><td>"+o(e.nid||"—")+'</td><td dir="ltr">'+o(b(e))+"</td><td>"+o(l.job)+"</td><td>"+o(l.group)+"</td><td>"+o(l.building)+"</td><td>"+o(l.department)+"</td><td>"+o(l.activity)+"</td><td>"+o(l.org)+"</td><td>"+o(l.workplace)+"</td><td>"+o(l.empStatus)+"</td><td>"+o(e.phone||"—")+"</td><td>"+o(N(e))+"</td><td>"+o("function"==typeof geoValue&&geoValue(e,1)||"غير محدد")+' </td><td title="'+o(window.__clinicalServiceDateInfo(e,t))+'">'+o(window.__clinicalServiceDateText(e,t))+"</td><td>"+o(i||"—")+'</td><td><span class="cl44-stage '+o(r)+'">'+o(n[r]||r)+"</span></td>"+y(e,"scope")+y(e,"prostate")+function(e,t){if("scope"!==t&&"prostate"!==t)return"<td>—</td>";const n=m(e,t);if(!n.length){const p=reqPendingLabInfo(e,t);return p?'<td><span class="opm-lab-timeline-pending'+(p.inProg?' is-inprog':'')+'" title="'+o("تحليل مطلوب من الموظف ولم تُسجَّل نتيجته بعد: "+p.labs)+'">'+o(p.text)+'</span></td>':'<td><span class="opm-lab-timeline-empty">بدون تحاليل</span></td>';}const i="scope"===t?"FIT":"PSA",s=n.map(((e,t)=>{const s=t===n.length-1,a="suspect"===e.status?"is-high":"normal"===e.status?"is-normal":"is-review",r=e.date?g(e.date):"بدون تاريخ",l=i+" #"+(t+1)+(e.date?" · "+r:"")+" · النتيجة: "+e.result+(e.lab?" · "+e.lab:"")+(s&&n.length>1?" (الأحدث)":"");return'<span class="opm-lab-step '+a+(s&&n.length>1?" is-latest":"")+'" title="'+o(l)+'"><small dir="ltr">'+o(r)+'</small><b dir="ltr">'+o(e.result)+"</b></span>"})).join('<span class="opm-lab-arrow" aria-hidden="true">←</span>');return'<td class="opm-lab-timeline-cell" title="'+o("تسلسل نتائج "+i+" من الأقدم للأحدث ("+n.length+"): "+w(e,t))+'"><div class="opm-lab-timeline">'+s+"</div></td>"}(e,t)+"<td>"+o(F(e,t))+"</td></tr>"}))}else ne+='<tr><td colspan="22" style="text-align:center;padding:25px!important;color:#718b9c">'+(re?"جارٍ مطابقة أحدث بيانات MOH لعرض الأرقام النهائية الدقيقة…":"لا توجد حالات مطابقة.")+"</td></tr>";if(ne+="</tbody></table></div>",ne+='<div class="cl44-pager"><span>'+Q.length.toLocaleString("en-US")+" شخص · صفحة "+((i.page||0)+1)+" من "+Math.max(1,Math.ceil(Q.length/150))+'</span><div><button type="button" id="cl44Prev" '+(i.page?"":"disabled")+'>السابق</button><button type="button" id="cl44Next" '+(150*((i.page||0)+1)>=Q.length?"disabled":"")+">التالي</button></div></div></div></div>",window.__opmStableView.paint(l,ne,".cl44",{viewKey:c}),p){const e=l.querySelector(".cl44-scroll");e&&(e.scrollTop=p[0],e.scrollLeft=p[1])}const ue=l.querySelector("#cl44stageMulti");if(ue&&(ue.open=_,ue.querySelector(".cl44-stage-options").scrollTop=v),S){const e=l.querySelector("#cl44q");e.focus({preventScroll:!0}),null!==A&&e.setSelectionRange(A,A)}document.getElementById("cl44Prev").onclick=()=>{i.page=Math.max(0,(i.page||0)-1),oe()},document.getElementById("cl44Next").onclick=()=>{i.page=(i.page||0)+1,oe()};var pe=l.querySelector(".cl44-scroll table");if(pe){window.__orgFilters.bind("clinical-report",pe,(()=>ee),oe,(()=>window.exportClinicalReport(pe)));var fe=W(),he=i.q,ge="بيان المواقع ومراكز السكن — "+W().split(" · ")[0];pe.setAttribute("data-export-title","متابعة الفحوصات والإحصائية"),pe.__clinicalReport=function(){var e=[["SAP","الاسم","الرقم القومي","العمر","الوظيفة","المجموعة","المبنى","الإدارة","النشاط","الدرجة الوظيفية","Work place","موقف التشغيل","رقم التليفون","مركز السكن","قرية السكن","تاريخ فتح الخدمة","الإجراء","الحالة","FIT","PSA","تسلسل النتائج بالتاريخ","مصدر المتابعة"]].concat(Q.map((function(e){var t=s(e[U(e)]),i=window.__clinicalServiceDateText(e,U(e)),o=$(e);return[e.sap||"—",e.name||"—",e.nid||"—",b(e),o.job,o.group,o.building,o.department,o.activity,o.org,o.workplace,o.empStatus,e.phone||"—",N(e),"function"==typeof geoValue&&geoValue(e,1)||"غير محدد",i,t||"—",n[a(t,U(e))]||a(t,U(e)),e.fitResult||"—",e.psaResult||"—",w(e,U(e)),F(e,U(e))]})));return{title:fe,search:he,chartTitle:ge,people:e,selectedStats:K(Q),chartStats:te}},pe.__exportData=function(){return pe.__clinicalReport().people}}l.querySelectorAll("[data-clinical-origin]").forEach((e=>e.onclick=t=>{t.stopPropagation(),i.key=e.dataset.clinicalService,i.origin=i.origin===e.dataset.clinicalOrigin?"":e.dataset.clinicalOrigin,i.stages=[],i.page=0,oe()})),l.querySelectorAll("[data-chip-stage]").forEach((function(e){e.onclick=function(t){t.stopPropagation(),i.page=0,i.key=e.getAttribute("data-chip-key")||"all";var n=e.getAttribute("data-chip-stage")||"";i.stages=n?[n]:[],oe()}})),l.querySelectorAll(".fx-card,[data-key].cl44-item").forEach((function(e){e.onclick=function(t){t.target.closest("[data-chip-stage]")||(i.page=0,i.key=e.getAttribute("data-key")||"all",i.origin="",i.stages=[],i.site="",i.residence="",i.sites.clear(),i.residences.clear(),oe())}})),l.querySelectorAll(".opm175-clinical-card").forEach((function(e){e.onkeydown=function(t){"Enter"!==t.key&&" "!==t.key||(t.preventDefault(),e.click())}})),l.querySelectorAll("[data-ribbon-stage]").forEach((function(e){e.onclick=function(){i.page=0;var t=e.getAttribute("data-ribbon-stage");"all"===t||1===i.stages.length&&i.stages[0]===t?i.stages=[]:i.stages=[t],oe()}})),l.onclick=e=>{const t=e.target.closest?.("[data-site],[data-res-tier]");if(t&&l.contains(t)){if(e.preventDefault(),i.page=0,t.hasAttribute("data-res-tier")){const e=t.dataset.resTier,n=[...X].filter((([,t])=>(t>=200?"top":t>=100?"high":t>=50?"mid":"low")===e)).map((([e])=>e));if(!n.length)return;const o=n.every((e=>i.residences.has(e)));for(const e of n)o?i.residences.delete(e):i.residences.add(e)}else{const e=t.dataset.site||"",n=t.dataset.res||"";n?i.residences.has(n)?i.residences.delete(n):i.residences.add(n):(i.sites.has(e)?i.sites.delete(e):i.sites.add(e),i.residences.clear())}i.site=1===i.sites.size?[...i.sites][0]:"",i.residence=1===i.residences.size?[...i.residences][0]:"",oe()}};var _e=document.getElementById("cl90ToggleAllRes");_e&&(_e.onclick=function(){i.showAllRes=!i.showAllRes,oe()});var ye=document.getElementById("cl44ClearSite");ye&&(ye.onclick=function(){i.site="",i.residence="",i.sites.clear(),i.residences.clear(),oe()});var me=document.getElementById("cl44q");me&&(me.oninput=function(){i.q=this.value,i.page=0,oe()});var we=document.getElementById("cl44stageMulti");we&&we.querySelectorAll("input[data-stage-value]").forEach((function(e){e.onchange=function(){i.page=0;var e=this.getAttribute("data-stage-value");if("all"===e)i.stages=[];else{var t=(Array.isArray(i.stages)?i.stages:[]).slice();this.checked?-1===t.indexOf(e)&&t.push(e):t=t.filter((function(t){return t!==e})),i.stages=t}i.site="",i.residence="",i.sites.clear(),i.residences.clear(),oe();var n=document.getElementById("cl44stageMulti");n&&(n.open=!0)}})),window.__opmLocationFilters.mount({host:l,state:i,options:{sites:G,residences:X},onChange:()=>{i.site=1===i.sites.size?[...i.sites][0]:"",i.residence=1===i.residences.size?[...i.residences][0]:"",i.page=0,oe()}}),window.__clinicalLocationFilters=()=>({sites:[...i.sites],residences:[...i.residences]});var ve=document.getElementById("cl44reset");ve&&(ve.onclick=function(){i={key:"all",origin:"",stages:[],site:"",residence:"",q:"",page:0,showAllRes:!1,sites:new Set,residences:new Set},window.__orgFilters.clear("clinical-report"),window.__opmLocationFilters.close(),oe()})}window.__opmClinicalFollowup=Object.freeze({_rows:P,_suspectRows:I,_origin:E,_reason:F,_labHistoryText:w,_age:b,_pending:T,icon:B,summary(){const e=document.documentElement;if("admin"!==e.dataset.elAuthRole||e.classList.contains("el-auth-locked"))return null;return window.__ALL_DATA_MASTER?.length||"undefined"!=typeof DATA&&DATA.length?j():null}});var J=0,Q=0,Y="",G=null,X=-1,ee=0,te=0;function ne(){return!document.documentElement.classList.contains("el-auth-locked")&&"clinical"===document.body.dataset.activeTab&&"chronic"!==document.body.dataset.activeInitiative&&"1"!==document.body.dataset.checkupsOpen}function ie(){const e=window.__clinicalMOH?.info?.()||{};return JSON.stringify([i.key,i.origin,i.stages,[...i.sites],[...i.residences],i.q,i.page,window.__dataRevision||0,window.__opmReferenceRevision||0,window.__dashboardRegion||"all",window.__banhaQalyoubSubFilter||"all",window.__orgFilters?.revision?.("clinical-report")||0,e.revision||0,e.loaded,!!e.error,window.__mohLab?.info?.().revision||0,!!window.__mohLab?.info?.().loaded,Object.keys(window.__mohLab?.latestFitByNid?.()||{}).length,Object.keys(window.__mohLab?.fitHistoryByNid?.()||{}).length,e.surveyRevision||0,!!e.surveysLoaded,!!e.surveysSettled,T()])}function oe(){if(window.__clinicalNeedsRefresh=!0,!ne()||J)return;const e=Q;J=requestAnimationFrame((function(){if(J=0,e!==Q||!ne())return;const t="undefined"!=typeof DATA?DATA:[],n=ie(),i=document.getElementById("clinicalFollowup");if(!i)return;if(Y===n&&G===t&&X===t.length&&i.querySelector(".cl44"))return void(window.__clinicalNeedsRefresh=!1);const o=performance.now();try{Z(),Y=ie(),G=t,X=t.length,ee++,window.__clinicalNeedsRefresh=!1,i.querySelector("[data-clinical-error]")?.remove()}catch(e){te++,window.__clinicalNeedsRefresh=!0;let t=i.querySelector("[data-clinical-error]");t||(t=document.createElement("div"),t.dataset.clinicalError="",t.setAttribute("role","alert"),i.prepend(t)),t.textContent="تعذر تحديث عرض الفحوصات؛ آخر عرض متاح محفوظ. أعد التحديث من زر تحديث البيانات.",console.warn("Clinical render failed",{name:e.name||"Error"})}finally{window.__clinicalPerformance={paints:ee,failures:te,lastRenderMs:Math.round(performance.now()-o)}}}))}function se(){D(),window.__clinicalMOH?.restoreSurveys?.();var e=document.getElementById("clinicalPanel");if(e){var t=e.querySelector(":scope > h2");t&&(t.textContent="متابعة الفحوصات"),oe()}}function ae(){try{var e=document.querySelector('[data-dashboard-pane="clinical"]');e&&(e.classList.contains("active")||"block"===e.style.display)?oe():window.__clinicalNeedsRefresh=!0}catch(e){}}document.addEventListener("dashboardTabChanged",(function(){ne()?oe():(Q++,J&&cancelAnimationFrame(J),J=0,window.__clinicalNeedsRefresh=!0)})),document.addEventListener("dashboardRegionChanged",oe),document.addEventListener("clinicalMohUpdated",(function(){r=null,oe()})),document.addEventListener("mohLabUpdated",(function(){window.__mohLab?.info?.().loaded&&(L=!0),r=null,oe()})),document.addEventListener("mohLabSettled",(function(){L=!0,r=null,oe()})),window.OPMSessionModules.subscribe((function(e){if(e.detail?.locked){Q++,J&&cancelAnimationFrame(J),J=0,Y="",G=null,X=-1;for(const e of Object.values(u))e.clear();const e=document.getElementById("clinicalFollowup");e?.replaceChildren()}else oe()})),document.addEventListener("dataUpdated",(function(){r=null,"followup"===document.body?.dataset?.activeTab&&oe()})),window.renderClinical=oe,window.__renderClinicalLocked=oe,window.__clinicalFilter=function(e,t){i.page=0,i.key=e||"all",i.stages=t&&"all"!==t?[t]:[],i.site="",i.residence="",oe()},document.addEventListener("click",(e=>{const t=document.getElementById("cl44stageMulti");t?.open&&!e.composedPath().includes(t)&&(t.open=!1)})),document.addEventListener("keydown",(e=>{if("Escape"===e.key){const e=document.getElementById("cl44stageMulti");e?.open&&(e.open=!1,e.querySelector("summary").focus())}})),document.addEventListener("referenceWorkforceUpdated",ae),document.addEventListener("lookupUpdated",(function(e){e.detail&&!1===e.detail.loaded||ae()})),"loading"===document.readyState?document.addEventListener("DOMContentLoaded",se):se(),setTimeout(se,100)}();
;!function(){"use strict";function t(t){if(null==t)return!0;var n=String(t).trim();return!(n&&!/^(?:—|-|–|n\/?a|null|undefined|none|nil|empty|not\s*(?:needed|done|available|applicable|tested|performed)|pending|no\s*result|without\s*result|غير\s*(?:مسجل|متاح|مطلوب)|لا\s*يوجد|لم\s*(?:يتم|ينفذ|تظهر)|لسه\s*منفذش|مطلوب|قيد\s*التنفيذ)$/i.test(n)&&(/^\d{4}-\d{2}-\d{2}(?:[T\s].*)?$/.test(n)?(parseInt(n.slice(0,4),10),0):!/^\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:?\d{2})?$/i.test(n)))}function n(n){return t(n)?"":String(n).trim()}function e(e){if(!e||"object"!=typeof e)return e;try{"fitResult"in e&&(e.fitResult=n(e.fitResult)),"psaResult"in e&&(e.psaResult=n(e.psaResult)),"fitStatus"in e&&t(e.fitStatus)&&/not\s*needed|^\d{4}-\d{2}-\d{2}/i.test(String(e.fitStatus||""))&&(e.fitStatus=""),"psaStatus"in e&&t(e.psaStatus)&&/not\s*needed|^\d{4}-\d{2}-\d{2}/i.test(String(e.psaStatus||""))&&(e.psaStatus="")}catch(e){}return e}function i(){try{var t=new Set;if("undefined"!=typeof DATA&&Array.isArray(DATA))for(var n=0;n<DATA.length;n++)e(DATA[n]),t.add(DATA[n]);if(Array.isArray(window.__ALL_DATA_MASTER))for(var i=0;i<window.__ALL_DATA_MASTER.length;i++)t.has(window.__ALL_DATA_MASTER[i])||e(window.__ALL_DATA_MASTER[i])}catch(t){console.warn("sanitize lab",t)}}window.sanitizeLabResults=i,window.sanitizeLabRow=e,window.sanitizeLabResultValue=n,window.isBadLabResult=t;var a=null,s=null,d=-1,r=-1,o=-1;function u(){var t=window.__ALL_DATA_MASTER,n="undefined"!=typeof DATA?DATA:null,e=window.__dataRevision||0;t===a&&n===s&&(n||[]).length===d&&(t||[]).length===r&&e===o||(i(),a=t,s=n,d=(n||[]).length,r=(t||[]).length,o=e)}function l(){u(),function(t){var n=window[t];"function"!=typeof n||n.__labSanitize||(window[t]=function(){u();var t=n.apply(this,arguments);return u(),t},window[t].__labSanitize=!0)}("render")}"loading"===document.readyState?document.addEventListener("DOMContentLoaded",l,{once:!0}):l()}();
;document.addEventListener("DOMContentLoaded",(()=>{const e=document.querySelector('.initiative-choice[data-initiative="chronic"]');e&&(e.hidden=!1,e.disabled=!1,e.removeAttribute("aria-disabled"),e.removeAttribute("aria-hidden"))}));
;
} catch (error) {
  console.error("OPM startup: opm-clinical-followup-v20.js", error);
}

/* opm-v52-radical-navigation-performance-core-20260914-78d8a727e212.js */
try {
!function(){"use strict";let lastNavigationTab;let e=null,t=-1,n=null,a=null,i=null,o="",r="",d=!1,c=null;function l(){return !document.documentElement.classList.contains("opm-opening")&&!document.hidden&&!document.documentElement.classList.contains("el-auth-locked")&&"1"!==document.body?.dataset.checkupsOpen;}if(!window.__RADICAL_NAV_V1__){window.__RADICAL_NAV_V1__=!0;var s=["all","قويسنا","بنها_قليوب","باقي_المواقع"],u={all:"كل المواقع","قويسنا":"قويسنا","بنها_قليوب":"بنها + قليوب","باقي_المواقع":"باقي المواقع"},w=null,y=-1;window.__dataRevision=window.__dataRevision||0,document.addEventListener("oncologyReferenceUpdated",()=>{window.__dataRevision++,d=!0,l()&&"oncology"===g&&P();}),document.addEventListener("visibilitychange",()=>{l()&&(d&&"oncology"===g?P():C());});var b=Object.create(null),v=0,f=!1,h="overview",g="oncology",A=!1;window.setDashboardRegion=q,window.applyDashboardRegion=P,window.openDashboardTab=function(tab){if(I(tab))C();},window.showTab=window.openDashboardTab,window.setDashboardInitiative=k,document.addEventListener("dataUpdated",function(){window.__clinicalDatesNormalized=!1,window.__dataRevision++,w=null,b=Object.create(null),A=!1,null,P();}),"loading"===document.readyState?document.addEventListener("DOMContentLoaded",O,{once:!0}):O();}function _(e){"function"==typeof requestIdleCallback?requestIdleCallback(e,{timeout:220}):setTimeout(e,0);}function m(e){return"function"==typeof window[e]?window[e]:null;}function p(e){return function(e){return String(e??"").trim();}(e).replace(/[\u200f\u200e\uFEFF]/g,"").toLowerCase();}function S(e){return"araby menofya"===e||-1!==e.indexOf("araby menofya")||"قويسنا"===e;}function L(e){return"araby qalyoubia"===e||-1!==e.indexOf("araby qalyoubia")||"بنها"===e||"قليوب"===e;}function R(l){const s=Array.isArray(window.__ALL_DATA_MASTER)&&window.__ALL_DATA_MASTER.length?window.__ALL_DATA_MASTER:"undefined"!=typeof ALL_DATA&&Array.isArray(ALL_DATA)?ALL_DATA:[],u=window.__opmReferenceRevision||0;if(e!==s||t!==u||n!==window.ACTIVITY_BY_SAP){try{window.__ensureActivityRows?.(s);}catch(e){}e=s,t=u,n=window.ACTIVITY_BY_SAP;}!function(e){const t=[window.__dataRevision,window.__opmReferenceRevision||0,window.__regionBasis||"workplace",e.length].join("|");if(w!==e||y!==t||!b.all){w=e,y=t,b={all:e,"قويسنا":[],"بنها_قليوب":[],"باقي_المواقع":[]},c=null;for(const t of e){const e=window.__regionOf(t),n=e?"":p(t&&t.workplace),a="قويسنا"===e||S(n)?"قويسنا":"بنها_قليوب"===e||L(n)?"بنها_قليوب":"باقي_المواقع";b[a].push(t);}}}(s===window.__ALL_DATA_MASTER&&window.__opmOncologyReference?.rows()||s);const v=b[l]||b.all,f="بنها_قليوب"===l&&window.__singleTown?.()?window.__banhaQalyoubSubFilter:"",h="باقي_المواقع"===l&&"all"!==window.__otherRegionSiteFilter?window.__otherRegionSiteFilter:"",g=l+"|"+(f||"")+"|"+(h||""),A=a===v&&o===g&&r===y;A||(a=v,o=g,r=y,i=f||h?v.filter(window.__townMatches):v,window.__opmScopedRevision=(window.__opmScopedRevision||0)+1);const _="undefined"!=typeof DATA&&Array.isArray(DATA)?DATA:null;if(_&&_!==i&&(!A||_.length!==i.length||_[0]!==i[0]||_[_.length-1]!==i[i.length-1])){_.length=0;for(const e of i)_.push(e);}return window.DATA=_||i,d=!1,i.length;}function T(e){const t=document.getElementById("regionalSwitcher");if(!t)return;for(const n of t.querySelectorAll("[data-region]")){const t=n.getAttribute("data-region")===e;n.classList.toggle("active",t);const a=String(t);n.getAttribute("aria-selected")!==a&&n.setAttribute("aria-selected",a),n.getAttribute("aria-pressed")!==a&&n.setAttribute("aria-pressed",a);}const n=document.getElementById("regionalSwitcherMeta");if(n){let t="";"بنها_قليوب"===e&&window.__singleTown?.()&&(null===c&&(c=(b[e]||[]).filter(e=>!window.__townOf(e)).length),c&&(t=" · "+c.toLocaleString("en-US")+" سجل بالمنطقة بدون فرع مؤكد")),"باقي_المواقع"===e&&b.all?.length&&!b[e]?.length&&(t=" · لا توجد مواقع أخرى في مصدر Work Place الحالي");const a="undefined"!=typeof DATA&&Array.isArray(DATA)?DATA.length:0,i="all"===e?"يعرض الداشبورد الأساسي كاملًا":"نطاق "+(u[e]||e)+" — "+a.toLocaleString("en-US")+" موظف";n.textContent!==i+t&&(n.textContent=i+t);}document.documentElement.getAttribute("data-dashboard-region")!==e&&document.documentElement.setAttribute("data-dashboard-region",e),document.body.getAttribute("data-active-region")!==e&&document.body.setAttribute("data-active-region",e);const a=document.querySelector('[data-dashboard-tab="regionalDaily"]');a&&(a.hidden&&(a.hidden=!1),"false"!==a.getAttribute("aria-hidden")&&a.setAttribute("aria-hidden","false"),a.style.display&&a.style.removeProperty("display"));}function E(){if(!A){var e={overview:["overviewPanel"],survey:["surveyProductionPanel"],tests:[],clinical:["clinicalPanel"],performance:["orgPanel"],labs:["labPanel"],dailyLab:["dailyLabPanel"],regionalDaily:["dailyRegionalOperationsPanel"],details:["opsPanel"]};Object.keys(e).forEach(function(t){(e[t]||[]).forEach(function(e){var n=document.getElementById(e);n&&(n.setAttribute("data-dashboard-pane",t),n.classList.add("tab-pane"));});});var t={survey:["1) العمالة والاستبيانات","📊 إحصائيات إنتاج الاستبيانات","الإجمالي العام","الأداء حسب موقع العمل"],tests:["إجمالي التحاليل","التحاليل","FIT","FIT ≥ 117 + المنظار","FIT ≥ 250 + المنظار","PSA"],performance:["5) التوقع لنهاية 2026","6) التحليل الشهري","التوزيع حسب المستوى الوظيفي"],clinical:["متابعة الفحوصات"],labs:["الأداء حسب جهة التحليل"],dailyLab:["موقف المعمل اليومي"],details:["لوحة المتابعة التفاعلية للحالات","الحالات والأسماء"]};const panels=Array.from(document.querySelectorAll("main.wrap > .panel"));const titles=new Map();for(const panel of panels){const title=panel.querySelector(":scope > h2")?.textContent.trim();if(title&&!titles.has(title))titles.set(title,panel);}Object.keys(t).forEach(function(e){for(const title of t[e]){const panel=titles.get(title);if(panel){panel.setAttribute("data-dashboard-pane",e);panel.classList.add("tab-pane");}}}),document.querySelectorAll('main.wrap > [data-dashboard-pane="tests"], main.wrap > .tests-fit-psa-row, main.wrap > .combined-tests-panel').forEach(function(e){e.getAttribute("data-dashboard-pane")||e.setAttribute("data-dashboard-pane","tests"),e.classList.add("tab-pane");});var n=panels.find(function(e){return e.querySelector("#highfit");});n&&(n.setAttribute("data-dashboard-pane","tests"),n.classList.add("tab-pane")),A=!0;}}function D(){return E(),Array.from(document.querySelectorAll("main.wrap>[data-dashboard-pane]"));}function I(e){const t=document.documentElement;if(t.classList.contains("el-auth-locked")||!window.__opmAuthSid?.())return false;"journey"!==e||"admin"===t.dataset.elAuthRole&&!t.classList.contains("el-auth-locked")||(e="overview"),"qc"===t.dataset.elAuthRole&&(e="tests");const n="1"===document.body.dataset.checkupsOpen,a="chronic"===document.body.dataset.activeInitiative;if("1"===document.body.dataset.checkupsOpen&&window.closeCheckupOperations?.(),"chronic"===document.body.dataset.activeInitiative){g="oncology",document.body.dataset.activeInitiative="oncology",document.documentElement.dataset.dashboardInitiative="oncology";const e=document.getElementById("chronicPanel");e&&(e.hidden=!0,e.classList.remove("active"),e.style.display="none");}"regionalDaily"===e&&"all"!==(window.__dashboardRegion||"all")&&(e="overview"),E(),["overview","journey","survey","tests","clinical","dailyLab","medicalFiles","regionalDaily"].includes(e)||(e="overview");if(!a&&!n&&!d&&lastNavigationTab===e&&document.body.dataset.activeTab===e)return false;(h!==e||a||n)&&window.__resetPrimaryWorkspace?.(e),h=e||"overview",lastNavigationTab=h,d&&R(window.__dashboardRegion||"all"),document.body.dataset.activeTab!==h&&document.body.setAttribute("data-active-tab",h);for(const e of D()){const t=e.getAttribute("data-dashboard-pane")===h,n=String(!t);e.classList.contains("active")!==t&&e.classList.toggle("active",t),e.getAttribute("aria-hidden")!==n&&e.setAttribute("aria-hidden",n),e.hidden===t&&(e.hidden=!t);const a=t?"block":"none";e.style.display!==a&&(e.style.display=a),t&&("visible"!==e.style.visibility&&(e.style.visibility="visible"),"1"!==e.style.opacity&&(e.style.opacity="1"),"auto"!==e.style.pointerEvents&&(e.style.pointerEvents="auto"));}for(const e of document.querySelectorAll("[data-dashboard-tab]")){const t=e.getAttribute("data-dashboard-tab")===h;e.classList.contains("active")!==t&&e.classList.toggle("active",t),e.getAttribute("aria-selected")!==String(t)&&e.setAttribute("aria-selected",String(t));const n=t?"page":"false";e.getAttribute("aria-current")!==n&&e.setAttribute("aria-current",n);}document.dispatchEvent(new CustomEvent("dashboardTabChanged",{detail:{tab:h}})),"overview"!==h&&window.scrollTo(0,0);return true;}function k(e){window.closeCheckupOperations?.();var t="oncology"==(g="chronic"===e?"chronic":"oncology");document.body.setAttribute("data-active-initiative",g),document.documentElement.setAttribute("data-dashboard-initiative",g);try{localStorage.setItem("activeInitiative",g);}catch(e){}for(var n=document.querySelectorAll("#initiativeSwitcher .initiative-choice"),a=0;a<n.length;a++){var i=n[a].getAttribute("data-initiative")===g;n[a].classList.toggle("active",i),n[a].setAttribute("aria-pressed",i?"true":"false");}var o=document.getElementById("dashTabs");o&&(o.style.display=t?"":"none");for(var r=D(),d=0;d<r.length;d++){var c=t&&r[d].getAttribute("data-dashboard-pane")===h;r[d].style.display=c?"block":"none",r[d].hidden=!c,r[d].classList.toggle("active",c);}var l=document.getElementById("chronicPanel");if(l&&(l.hidden=t,l.style.display=t?"none":"block",l.classList.toggle("active",!t),l.style.visibility="visible",l.style.opacity="1",l.style.pointerEvents="auto",l.setAttribute("aria-hidden",String(t))),t){lastNavigationTab=null;if(I("overview"))C();}else try{"function"==typeof window.chronicApplyRegionalScope&&window.chronicApplyRegionalScope(),"function"==typeof window.loadChronic&&window.__chronicLoadedFlag;}catch(e){}window.scrollTo(0,0);}function C(){!l()||(++v,f||(f=!0,function(e){"function"==typeof requestAnimationFrame?requestAnimationFrame(e):setTimeout(e,0);}(function(){f=!1,function(e){if(e===v&&l())if("oncology"===g){var t=h;if(t==="survey"&&window.__OPM_SURVEY_TREE_V2__){window.renderSurveyProduction?.();return;}_(function(){if(e===v&&l()&&document.body.dataset.activeTab===t&&"chronic"!==document.body.dataset.activeInitiative)try{if("overview"===t)return void window.__opmRenderOverview?.();if("survey"===t){window.renderSurveyProduction?.();if(!window.__OPM_SURVEY_TREE_V2__&&!window.__opmSurveyUsesDetailedView?.())window.__opmRenderSiteControls?.();return;}if("tests"===t){if("function"==typeof window.__scheduleTestsRender)window.__scheduleTestsRender();else{var o=m("renderAnalysisPage");o&&(o("FIT"),_(function(){e===v&&o("PSA");}));}return;}if("clinical"===t){var r=window.__renderClinicalLocked||m("renderClinical");return void(r&&r());}if("dailyLab"===t){try{if("function"==typeof window.renderDailyLab)window.renderDailyLab();else{var d=m("render");d&&d();}}catch(e){console.warn(e);}return;}if("details"===t){var c=m("renderOps");c&&c();}}catch(e){console.warn("Navigation render",e);}});}else try{"function"==typeof window.chronicApplyRegionalScope?window.chronicApplyRegionalScope():"function"==typeof window.renderChronic&&window.renderChronic();}catch(e){console.warn("chronic region render",e);}}(v);})));}function q(e){s.indexOf(e)<0&&(e="all");const t=window.__dashboardRegion||"all",n=window.__opmScopedRevision;window.__dashboardRegion=e;try{localStorage.setItem("dashboardRegion",e);}catch(e){}const a=R(e);if(T(e),t!==e||n!==window.__opmScopedRevision)return C(),a;}function P(){var e=window.__dashboardRegion||"all";R(e),T(e),C();}function O(){try{!function(){var e=document.getElementById("initiativeSwitcher"),t=document.getElementById("dashTabs");if(e&&t){document.getElementById("regionalSwitcher").addEventListener("click",function(e){var t=e.target.closest&&e.target.closest("[data-region]");t&&"1"!==this.dataset.r73Bound&&q(t.getAttribute("data-region"));}),e.addEventListener("click",function(e){var t=e.target.closest&&e.target.closest(".initiative-choice");t&&"ckuBtn"!==t.id&&t.hasAttribute("data-initiative")&&k(t.getAttribute("data-initiative"));}),t.addEventListener("click",function(e){var t=e.target.closest&&e.target.closest("[data-dashboard-tab]");if(t){e.preventDefault();var n=t.getAttribute("data-dashboard-tab")||"overview";I(n)&&C();}});var n=document.querySelector("[data-dashboard-tab].active");h=n?n.getAttribute("data-dashboard-tab"):"overview",g="chronic"===document.body.getAttribute("data-active-initiative")?"chronic":"oncology";}}();var e=window.__dashboardRegion||"all";if(l()) { R(e),T(e),"oncology"===g?I(h):k("chronic"),C(); }
  // DOM is parsed when the deferred primary router runs. Publish only after
  // the real handlers are installed. The router, including I(), owns access.
  if(document.getElementById("dashTabs") && document.getElementById("initiativeSwitcher")){
    window.__opmPrimaryReady27=true;
    document.dispatchEvent(new Event("opmPrimaryReady27"));
  }
}catch(e){console.warn("Radical navigation boot",e);}}document.addEventListener("elAuthStateChanged",function(e){e.detail&&!e.detail.locked&&window.opmClinicalScope27()&&(d&&"oncology"===g?P():C());});}();;!function(){"use strict";if(!window.__PERF_GUARD_V2__){if(window.__PERF_GUARD_V2__=!0,"function"==typeof window.renderDailyLab&&!window.renderDailyLab.__lazyGuard){var e=window.renderDailyLab;window.renderDailyLab=function(){if(function(e){try{var n=document.querySelector('[data-dashboard-pane="'+e+'"]');if(!n)return!1;if(n.classList.contains("active"))return!0;var i=window.getComputedStyle?getComputedStyle(n):null;return i&&"none"!==i.display&&"hidden"!==i.visibility;}catch(e){return!1;}}("dailyLab")||window.__forceDailyLab)return window.__dailyLabNeedsRefresh=!1,e.apply(this,arguments);window.__dailyLabNeedsRefresh=!0;},window.renderDailyLab.__lazyGuard=!0;}var n=window.render;if("function"==typeof n&&!n.__perfRaf){var i=null,a=null,d=null;window.render=function(){document.documentElement.classList.contains("el-auth-locked")||(a=arguments,d=this,i||(i=requestAnimationFrame(function(){i=null;try{n.apply(d,a);}catch(e){console.warn(e);}})));},window.render.__perfRaf=!0;}document.addEventListener("dataUpdated",function(){try{window.__analysisStatsCache=null;}catch(e){}try{window.__dlRowsCache=null,window.__dlSitesCache=null;}catch(e){}window.__dailyLabNeedsRefresh=!0,window.__clinicalNeedsRefresh=!0;}),console.info("[perf-guard v2] lazy tabs + single-file logos");}}();
;
} catch (error) {
  console.error("OPM startup: opm-v52-radical-navigation-performance-core-20260914-78d8a727e212.js", error);
}
