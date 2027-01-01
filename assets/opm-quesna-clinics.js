!(function (e, n) {
  const i = (function () {
    "use strict";
    const e = [
        {
          id: "admin",
          name: "عيادة الإدارة",
          emoji: "🏢",
          buildings: [
            "ورشة صيانة السيارات",
            "مركز خدمة الـ 14",
            "مبنى اللمبات",
            "الأمن",
            "مبنى المكونات",
            "مبنى الزجاج",
            "شئون إدارية",
            "سلامة وصحة مهنية",
            "مبنى الفوم",
            "مبنى الحركة",
            "مبنى التكييف",
            "مبنى بلاستيك التكييف",
          ],
        },
        { id: "vision", name: "عيادة المرأية", emoji: "👁️", buildings: ["مبنى مخازن الإنتاج التام", "TEVP", "مبنى الـ 50"] },
        {
          id: "panels",
          name: "عيادة اللوحات",
          emoji: "⚡",
          buildings: [
            "مبنى بلاستيك الهندسية",
            "مبنى تجميع اللوحات",
            "مبنى تجاميع اللوحات",
            "مبنى الغسالة",
            "مبنى الغسالة - الفندق",
            "مبنى الغسالة B",
          ],
        },
        {
          id: "laundry",
          name: "عيادة الغسالة",
          emoji: "🧺",
          buildings: [
            "مبنى الغسالة",
            "مبنى الغسالة - الفندق",
            "مبنى الغسالة B",
            "مبنى بلاستيك الهندسية",
            "مبنى تجميع اللوحات",
            "مبنى تجاميع اللوحات",
          ],
        },
        { id: "ac", name: "عيادة التكييف", emoji: "❄️", buildings: ["مبنى التكييف", "مبنى بلاستيك التكييف"] },
        {
          id: "fridge",
          name: "عيادة الثلاجة",
          emoji: "🧊",
          buildings: ["مبنى الثلاجة الجديدة", "مبنى الثلاجة القديمة", "مبنى الموارد البشرية", "المدرسة", "مبنى السخان"],
        },
        { id: "heater", name: "عيادة السخان", emoji: "🔥", buildings: ["مبنى السخان", "المؤسسة"] },
      ],
      n = new Map(e.map((e) => [e.id, e]));
    function i(e) {
      return String(e ?? "")
        .normalize("NFKC")
        .toLowerCase()
        .replace(/[\u064b-\u065f\u0670\u0640\u200e\u200f\ufeff]/g, "")
        .replace(/[إأآ]/g, "ا")
        .replace(/ى/g, "ي")
        .replace(/ة/g, "ه")
        .replace(/\s+/g, " ")
        .trim();
    }
    const t = new Map();
    for (const n of e)
      for (const e of n.buildings) {
        const a = i(e);
        (t.has(a) || t.set(a, { name: e, eligible: [] }), t.get(a).eligible.includes(n.id) || t.get(a).eligible.push(n.id));
      }
    const a = [...t.values()].map((e) => Object.freeze({ name: e.name, eligible: Object.freeze([...e.eligible]) }));
    function o(e, n = 1e6) {
      if (null == e || "" === e) return null;
      if ("string" == typeof e && !/^\s*[0-9]+\s*$/.test(e)) return null;
      const i = Number(e);
      return Number.isSafeInteger(i) && i >= 0 && i <= n ? i : null;
    }
    function l() {
      return {
        capacities: Object.fromEntries(e.map((e) => [e.id, null])),
        primary: {},
        neighbors: Object.fromEntries(e.map((e) => [e.id, []])),
      };
    }
    function r(i) {
      const t = i || {},
        r = l();
      for (const i of e) {
        r.capacities[i.id] = o(t.capacities?.[i.id], 1e5);
        const e = t.neighbors?.[i.id];
        r.neighbors[i.id] = Array.isArray(e) ? [...new Set(e.filter((e) => n.has(e) && e !== i.id))] : [];
      }
      for (const e of a) {
        const n = t.primary?.[e.name];
        e.eligible.includes(n) && (r.primary[e.name] = n);
      }
      return r;
    }
    function s(e) {
      if (!Array.isArray(e)) throw new Error("مصدر التوزيع لا يحتوي على قائمة مبانٍ صالحة");
      const n = new Map(),
        a = [];
      for (const l of e) {
        const e = String(l?.name ?? l?.building ?? l?.["المبنى"] ?? "").trim(),
          r = t.get(i(e));
        if (!r) {
          a.push("مبنى غير مطابق للتقسيمة: " + e);
          continue;
        }
        const s = i(r.name);
        if (n.has(s)) {
          a.push("تكرار مبنى في المصدر: " + r.name);
          continue;
        }
        const u = l?.attendance ?? l?.["الحضور الفعلي"],
          c = l?.target ?? l?.["المستهدف"],
          d = o(u),
          m = o(c);
        (null != u && "" !== u && null === d && a.push("حضور غير صالح: " + r.name),
          null != c && "" !== c && null === m && a.push("مستهدف غير صالح: " + r.name),
          n.set(s, { name: r.name, attendance: d, target: m }));
      }
      return { data: n, errors: a };
    }
    function u(n, t) {
      const o = r(t),
        { data: l, errors: u } = s(n),
        c = Object.fromEntries(e.map((e) => [e.id, o.capacities[e.id]])),
        d = Object.fromEntries(e.map((e) => [e.id, 0])),
        m = { demand: 0, allocated: 0, unallocated: 0, actual: 0, fallback: 0, missing: 0, ambiguous: 0, unmapped: u.length },
        f = [];
      for (const e of a) {
        const n = l.get(i(e.name));
        let t = "غير متوفر",
          a = null;
        n &&
          (null !== n.attendance && n.attendance > 0
            ? ((a = n.attendance), (t = "الحضور الفعلي"))
            : null !== n.target &&
              ((a = n.target), (t = 0 === n.attendance ? "المستهدف (الحضور = 0)" : "المستهدف (لم يسجل حضور)")));
        const r = OPM27Rules.primary(e.name) || e.eligible[0],
          s = {
            building: e.name,
            qty: a,
            source: t,
            primary: r,
            eligible: [...e.eligible],
            routes: [],
            unallocated: 0,
            reason: "",
          };
        if (null === a) {
          (m.missing++, (s.reason = "لم تتوفر بيانات المستهدف أو الحضور"), f.push(s));
          continue;
        }
        if (((m.demand += a), "الحضور الفعلي" === t ? (m.actual += a) : (m.fallback += a), 0 === a)) {
          ((s.reason = "لا يوجد عدد للتوجيه"), f.push(s));
          continue;
        }
        if (!r) {
          (m.ambiguous++,
            (s.reason = "مبنى مشترك يحتاج اعتماد العيادة الأساسية"),
            (s.unallocated = a),
            (m.unallocated += a),
            f.push(s));
          continue;
        }
        let u = a,
          g = 1;
        if (c[r] !== null) {
          const count = Math.min(c[r], u);
          if (count > 0) {
            s.routes.push({ clinic: r, qty: count, from: 1, to: count, overflow: false });
            c[r] -= count;
            d[r] += count;
            u -= count;
          }
        }
        s.unallocated = u;
        f.push(s);
      }
      for (const row of f) {
        if (!row.primary || !row.qty) continue;
        const alts = row.eligible.filter((id) => id !== row.primary && c[id] > 0);
        for (const id of alts.sort((x, y) => d[x] - d[y])) {
          const count = Math.min(c[id], row.unallocated);
          if (!count) break;
          const from = row.qty - row.unallocated + 1;
          row.routes.push({ clinic: id, qty: count, from, to: from + count - 1, overflow: true });
          c[id] -= count;
          d[id] += count;
          row.unallocated -= count;
        }
        m.allocated += row.qty - row.unallocated;
        m.unallocated += row.unallocated;
        row.reason = row.unallocated
          ? "لا توجد سعة في العيادات المسموح بها"
          : row.routes.some((route) => route.overflow)
            ? "استخدام بديل معتمد"
            : "العيادة الأساسية";
      }
      const g = m.unallocated > 0 || m.missing > 0 || m.unmapped > 0;
      return {
        rows: f,
        config: o,
        clinicsTotal: d,
        left: c,
        report: m,
        errors: u,
        blocked: g,
        buildingsCount: a.length,
        clinicsCount: e.length,
      };
    }
    return {
      clinics: e,
      buildings: a,
      norm: i,
      nonnegative: o,
      defaultConfig: l,
      sanitizeConfig: r,
      sanitizeData: s,
      calculate: u,
    };
  })();
  ("object" == typeof module && module.exports && (module.exports = i), e && (e.OPM_QNS_CORE = i));
})("undefined" != typeof window ? window : void 0);
!(function (t, e) {
  const n = (function () {
    "use strict";
    const t = () => ({ total: 0, fit: 0, psa: 0, both: 0, unknown: 0 });
    function e(t, e) {
      return (t.total++, e?.fit && e?.psa ? t.both++ : e?.fit ? t.fit++ : e?.psa ? t.psa++ : t.unknown++, t);
    }
    function n(t, e) {
      for (const n of ["total", "fit", "psa", "both", "unknown"]) t[n] += e?.[n] || 0;
      return t;
    }
    function a(n) {
      return (n || []).reduce((t, n) => e(t, n), t());
    }
    function o(t, e) {
      return t.reduce((t, n) => {
        if (!t) return n;
        const a = e.get(n),
          o = e.get(t);
        return (null == a.capacity ? a.total : a.total / Math.max(1, a.capacity)) <
          (null == o.capacity ? o.total : o.total / Math.max(1, o.capacity)) - 1e-9
          ? n
          : t;
      }, null);
    }
    function l(l, c, s = {}) {
      if (!Array.isArray(l) || !Array.isArray(c)) throw Error("Invalid plan input");
      const i = s.capacity || {},
        u = s.primary || {},
        r = s.unmatchedAssign && "object" == typeof s.unmatchedAssign ? s.unmatchedAssign : {},
        p = "string" == typeof s.unmatchedDefault ? s.unmatchedDefault : "",
        d = new Set(c.map((t) => t.id)),
        h = Array.isArray(s.activeClinics) ? s.activeClinics.filter((t) => d.has(t)) : null,
        g = new Set(null === h ? c.map((t) => t.id) : h),
        m = new Map(
          c.map((e) => [
            e.id,
            {
              ...e,
              total: 0,
              stats: t(),
              buildings: [],
              active: g.has(e.id),
              capacity: "number" == typeof i[e.id] && Number.isSafeInteger(i[e.id]) && i[e.id] >= 0 ? i[e.id] : null,
            },
          ]),
        ),
        f = new Map(),
        b = new Map(),
        y = [],
        _ = [],
        w = new Map(c.map((t) => [t.id, 0])),
        C = [],
        v = [],
        A = l.filter((t) => t?.match && Array.isArray(t.people) && t.people.length),
        S = l.filter((t) => !t?.match && Array.isArray(t?.people) && t.people.length),
        M = A.filter((t) => 1 === t.match.eligible.length),
        x = A.filter((t) => t.match.eligible.length > 1),
        O = [...M, ...x];
      let j = 0;
      const _seenEmp = new Set(),
        _empKey = (x) => {
          const id = String(x?.sap || x?.nid || "").replace(/\D/g, "");
          return id || "";
        };
      const all = [],
        U = [],
        k = 0;
      for (const group of [...O, ...S]) {
        const building = group.match?.name || group.building || "بدون مبنى",
          matched = group.match?.eligible || [];
        const primary = OPM27Rules.primary(building) || matched[0];
        for (const person of group.people) {
          const key = _empKey(person);
          if (key && _seenEmp.has(key)) continue;
          if (key) _seenEmp.add(key);
          U.push(person);
          if (w.has(primary)) w.set(primary, w.get(primary) + 1);
          all.push({
            person,
            buildingName: building,
            matchedClinics: matched,
            primary,
            isMatched: !!matched.length,
            routeType: "primary",
          });
        }
      }
      const P = U.length;
      for (const slot of m.values()) slot.people = [];
      const pending = OPM27Rules.allocate(all, m, true, []);
      for (const row of pending) {
        const list = row.isMatched ? y : C;
        let item = list.find((t) => t.building === row.buildingName);
        if (!item) {
          item = { building: row.buildingName, count: 0, stats: t(), reason: row.routeReason };
          list.push(item);
          if (!row.isMatched) v.push(item);
        }
        item.count++;
        e(item.stats, row.person);
      }
      for (const slot of m.values()) {
        for (const row of slot.people) {
          const used = slot.id !== row.primary,
            id = JSON.stringify([row.buildingName, slot.id]);
          let group = f.get(id);
          if (!group) {
            group = {
              building: row.buildingName,
              clinic: slot.id,
              from: row.primary,
              count: 0,
              stats: t(),
              people: [],
              split: row.matchedClinics.length > 1,
              overflow: used,
              reason: used ? row.routeReason : "اختيار العيادة الأساسية",
            };
            f.set(id, group);
            if (used)
              b.set(id, {
                building: row.buildingName,
                from: row.primary,
                to: slot.id,
                stats: group.stats,
                count: 0,
                reason: group.reason,
              });
          }
          group.people.push(row.person);
          group.count++;
          e(group.stats, row.person);
          if (used) b.get(id).count++;
          slot.total++;
          e(slot.stats, row.person);
          j++;
        }
        delete slot.people;
      }
      v.sort((t, e) => e.count - t.count || t.building.localeCompare(e.building, "ar"));
      const E = [...f.values()].sort(
        (t, e) => t.building.localeCompare(e.building, "ar") || t.clinic.localeCompare(e.clinic, "ar"),
      );
      for (const t of E)
        m.get(t.clinic).buildings.push({
          building: t.building,
          count: t.count,
          stats: t.stats,
          transferred: t.overflow,
          manualUnmatched: !!t.manualUnmatched,
          from: t.from,
          reason: t.reason,
        });
      const N = [...m.values()],
        D = P - j,
        I = [...b.values()].sort((t, e) => e.count - t.count || t.building.localeCompare(e.building, "ar")),
        z = a(U),
        B = E.reduce((t, e) => n(t, e.stats), t()),
        F = C.reduce((t, e) => t + e.count, 0),
        G = v.reduce((t, e) => t + e.count, 0);
      return {
        allocated: N,
        records: E,
        transfers: I,
        baseline: Object.fromEntries(w),
        missing: C,
        unallocated: y,
        ambiguous: _,
        unmatchedGroups: v,
        unmatchedTotal: G,
        manualUnmatchedCount: k,
        demand: P,
        assigned: j,
        pending: D,
        matched: P - G,
        other: F,
        unallocatedCount: y.reduce((t, e) => t + e.count, 0),
        buildingsWithPeople: A.length,
        totals: z,
        assignedStats: B,
        transferCount: I.reduce((t, e) => t + e.count, 0),
        fixedOnlyCount: M.reduce((t, e) => t + e.people.length, 0),
        sharedCount: x.reduce((t, e) => t + e.people.length, 0),
        activeClinics: [...g],
        activeCount: g.size,
        capacityComplete: N.filter((t) => t.active).every((t) => null != t.capacity),
        limits: x.length
          ? "التوازن محصور في عيادات المباني المسموح بها؛ لا يشمل نقلًا لعيادات أخرى بدون اعتماد."
          : "لا توجد مبانٍ مشتركة لإعادة توزيعها.",
      };
    }
    return { calculate: l, emptyStats: t, addStats: n, statsFromPeople: a };
  })();
  ("object" == typeof module && module.exports && (module.exports = n), t && (t.OPM_QNS_BALANCE = n));
})("undefined" != typeof window ? window : void 0);
(() => {
  "use strict";
  if (window.__OPM_QNS_V9__) return;
  const t = window.OPM_QNS_CORE;
  if (!t) return;
  window.__OPM_QNS_V9__ = !0;
  const QNS_CUSTOM_KEY = "opm:quesna:custom_clinics:v1",
    QNS_NURSE_KEY = "opm:quesna:nurses:v1",
    QNS_NURSES_LIST = ["فتوح", "هشام", "رامي", "سمر", "نيفين", "اسراء", "احمد", "وليد", "رحاب"];
  function _qnsNurseOpts(sel) {
    return (
      '<option value="">— اختر التمريض —</option>' +
      QNS_NURSES_LIST.map((n) => `<option value="${n}"${sel === n ? " selected" : ""}>${n}</option>`).join("")
    );
  }
  function _qnsLoadCustom() {
    try {
      const a = JSON.parse(localStorage.getItem(QNS_CUSTOM_KEY) || "[]");
      return Array.isArray(a) ? a.filter((x) => x && x.id && x.name) : [];
    } catch (e) {
      return [];
    }
  }
  function _qnsSaveCustom(a) {
    try {
      localStorage.setItem(QNS_CUSTOM_KEY, JSON.stringify(a));
    } catch (e) {}
  }
  function _qnsLoadNurses() {
    try {
      const o = JSON.parse(localStorage.getItem(QNS_NURSE_KEY) || "{}");
      return o && "object" == typeof o ? o : {};
    } catch (e) {
      return {};
    }
  }
  function _qnsSaveNurses(o) {
    try {
      localStorage.setItem(QNS_NURSE_KEY, JSON.stringify(o));
    } catch (e) {}
  }
  const _qnsNurses = _qnsLoadNurses();
  _qnsLoadCustom().forEach((c) => {
    if (!t.clinics.some((x) => x.id === c.id))
      t.clinics.push({ id: c.id, name: c.name, emoji: "🏥", buildings: [], isCustom: !0 });
  });
  function _qnsAsciiDigits(v) {
    return String(v == null ? "" : v)
      .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 1632))
      .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 1776))
      .replace(/[\u200e\u200f\ufeff]/g, "")
      .trim();
  }
  function _qnsCleanId(v) {
    let r = _qnsAsciiDigits(v);
    if (!r) return "";
    if (/^\d+(?:\.\d+)?[eE]\+?\d+$/.test(r)) {
      try {
        r = BigInt(Math.round(Number(r))).toString();
      } catch (e) {}
    }
    return r.replace(/\.0+$/, "").replace(/\s+/g, "");
  }
  function _qnsCleanPhone(v) {
    let r = _qnsCleanId(v).replace(/[^\d]/g, "");
    if (!r) return "";
    if (r.length === 12 && r.startsWith("201")) r = "0" + r.slice(2);
    else if (r.length === 10 && /^(10|11|12|15)/.test(r)) r = "0" + r;
    return r;
  }
  const n = 50,
    e = {
      clinic:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M12 9v6M9 12h6"/></svg>',
      back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>',
      download:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>',
      reset:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
      swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/></svg>',
      close:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
      phone:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92Z"/></svg>',
      admin:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16"/><path d="M6 20V8l6-4 6 4v12"/><path d="M9 12h.01M15 12h.01M9 16h.01M15 16h.01"/></svg>',
      vision:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/></svg>',
      panels:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m13 2-7 12h5l-1 8 8-13h-5l0-7Z"/></svg>',
      laundry:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="13" r="4"/><path d="M8 7h.01M12 7h.01"/></svg>',
      ac: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M4 12h16M6 6l12 12M18 6 6 18"/></svg>',
      fridge:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M7 11h10M10 6v2M10 14v2"/></svg>',
      heater:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c2.8 3.2 5 5.8 5 9a5 5 0 1 1-10 0c0-2 1-4.1 2.7-6.2.2 1.7 1.1 2.7 2.3 2.7.2-1.8.1-3.5 0-5.5Z"/></svg>',
    },
    s = {
      ready: !1,
      open: !1,
      priorityMode: "wp_att",
      userPickedPriority: !1,
      autoBalance: !0,
      activeClinics: new Set(t.clinics.map((t) => t.id)),
      capacities: {},
      manualTransfers: [],
      selectedClinicId: "",
      serviceFilter: "all",
      search: "",
      page: 1,
      scheduled: !1,
    },
    o = (t) => document.getElementById(t),
    a = (t) =>
      String(t ?? "").replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]),
    i = (t) => Number(t || 0).toLocaleString("en-US");
  function l(n) {
    return t
      .norm(n)
      .replace(/^مبن[ىي]\s+/, "")
      .replace(/^ال(?:مبني|مبنى)\s+/, "")
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim();
  }
  const r = new Map((t.buildings || []).map((t) => [l(t.name), t]));
  function c() {
    const t = (function () {
      try {
        const t = JSON.parse(
          sessionStorage.getItem("elAuthDemoSessionV1") || localStorage.getItem("elAuthDemoSessionV1") || "null",
        );
        return t?.role || "admin";
      } catch (t) {
        return "admin";
      }
    })();
    return !t || ["admin", "quesna", "qc", "manager", "doctor", "allocator"].includes(t);
  }
  function d() {
    return (
      "قويسنا" ===
        (("undefined" != typeof window && window.__dashboardRegion) ||
          document.documentElement?.getAttribute("data-dashboard-region") ||
          document.body?.getAttribute("data-active-region") ||
          "all") && c()
    );
  }
  function p(t) {
    if ("function" == typeof window.__normalizePhoneForExport) return window.__normalizePhoneForExport(t);
    let n = String(t ?? "").trim();
    return n && "—" !== n && "-" !== n
      ? ((n = n.replace(/[٠-٩]/g, (t) => String("٠١٢٣٤٥٦٧٨٩".indexOf(t))).replace(/[^0-9]/g, "")),
        n ? (n.startsWith("20") && 12 === n.length ? (n = "0" + n.slice(2)) : n.startsWith("0") || (n = "0" + n), n) : "")
      : "";
  }
  function u(t) {
    let n = String(t ?? "").trim();
    return n && "—" !== n && "-" !== n
      ? ((n = n.replace(/[٠-٩]/g, (t) => String("٠١٢٣٤٥٦٧٨٩".indexOf(t))).replace(/\.0+$/, "")), n)
      : "";
  }
  function h(t) {
    let n = t?.building || t?.["المبنى"] || t?.["المبني"] || "";
    if (!n && "function" == typeof window.__referencePersonByIds && t?.sap)
      try {
        const e = window.__referencePersonByIds(t.sap, t.nid, t.workplace);
        e && u(e.sap) === u(t.sap) && (n = e.building || e["المبنى"] || "");
      } catch (t) {}
    const e = String(n || "").trim();
    return { raw: e, match: (e && r.get(l(e))) || null };
  }
  function m(t) {
    const n = !!t?.fit,
      e = !!t?.psa;
    return n && e ? "both" : n ? "fit" : e ? "psa" : "other";
  }
  function g(t) {
    return "both" === t ? "FIT + PSA" : "fit" === t ? "FIT فقط" : "psa" === t ? "PSA فقط" : "—";
  }
  function f() {
    const t = window.__V50_TEST__;
    if (!t || "function" != typeof t.population)
      return { ready: !1, message: "جارٍ تجهيز بيانات مستهدف التحاليل…", counts: { att: null, wp_att: null, wp: null } };
    const n = window.__ATTENDANCE_STATE__ || {},
      e = !!n.loaded && !1 !== n.dayVerified && !n.loading,
      o = e ? t.population("att") : null,
      a = e ? t.population("wp_att") : null,
      i = t.population("wp"),
      l = (t) =>
        t?.ready?.ok
          ? (t.targets || []).filter(
              (t) =>
                !(function (t) {
                  const n = String(t?.org || t?.org_depth || t?.orgDepth || "")
                    .normalize("NFKC")
                    .replace(/[\s_\-\u200b-\u200f\uFEFF]/g, "")
                    .toUpperCase();
                  return (!OPM27Rules.except(t) && /^(?:N|N1|N2|N3|BOD|ADVISORS|SHAREHOLDERS?)$/.test(n)) || /قياد|مساهم/.test(n);
                })(t),
            )
          : null,
      r = l(o),
      c = l(a),
      d = l(i),
      p = { att: r ? r.length : null, wp_att: c ? c.length : null, wp: d ? d.length : null };
    s.userPickedPriority
      ? (("att" === s.priorityMode && null === r) || ("wp_att" === s.priorityMode && null === c)) &&
        null !== d &&
        (s.priorityMode = "wp")
      : (s.priorityMode = null !== c ? "wp_att" : null !== r ? "att" : "wp");
    let u = null,
      h = "",
      m = "";
    return (
      "att" === s.priorityMode
        ? ((u = r), (h = "الأولوية الأولى · الحضور الفعلي بقويسنا"))
        : "wp_att" === s.priorityMode
          ? ((u = c), (h = "الأولوية الثانية · العمل والحضور بنفس الموقع"))
          : ((u = d),
            (h = "الأولوية الثالثة · مستهدف موقع العمل (بدون شرط الحضور)"),
            e || (m = "تم عرض الأولوية الثالثة · إجمالي المتبقي لعدم تحقق حضور اليوم بعد.")),
      u
        ? { ready: !0, people: u, priorityMode: s.priorityMode, priorityLabel: h, counts: p, freshAtt: e, warning: m }
        : { ready: !1, message: "بيانات الأولوية المختارة غير متاحة حالياً.", counts: p, freshAtt: e }
    );
  }
  function v(n, e = {}) {
    const o = e.activeClinics ? Array.from(e.activeClinics) : t.clinics.map((t) => t.id).filter((t) => s.activeClinics.has(t)),
      a = o,
      i = new Set(a),
      l = void 0 !== e.autoBalance ? !!e.autoBalance : !!s.autoBalance,
      r = e.capacities || s.capacities || {},
      c = e.manualTransfers || s.manualTransfers || [],
      d = [],
      g = new Map();
    for (let t = 0; t < (n || []).length; t++) {
      const e = n[t];
      if (!e) continue;
      const s = u(e.sap || e.SAP),
        o = u(e.nid || e.nationalId),
        a = s || o || String(e.key || `row_${t}`);
      const seen = g.get("s:" + a) || (o && g.get("n:" + o));
      if (seen) {
        if ((!s || !seen.sap || s === seen.sap) && (!o || !seen.nid || o === seen.nid)) {
          seen.fit ||= !!e.fit;
          seen.psa ||= !!e.psa;
        }
        continue;
      }
      const i = h(e);
      d.push({
        uid: a,
        sap: s,
        name: String(e.name || e.fullname || "").trim(),
        nid: o,
        phone: p(e.phone || e.work_mob || e.mobile),
        workplace: String(e.workplace || "").trim(),
        job: String(e.jobAr || e.job || "").trim(),
        org: String(e.org || e.org_depth || "").trim(),
        fit: !!e.fit,
        psa: !!e.psa,
        buildingRaw: i.raw || "غير محدد",
        buildingName: i.match ? i.match.name : i.raw || "غير محدد",
        matchedClinics: (i.match && i.match.eligible) || [],
        isMatched: !!i.match,
        isSharedBuilding: !!(i.match && i.match.eligible && i.match.eligible.length > 1),
        routeType: "primary",
        routeReason: "مبنى أساسي",
      });
      const saved = d[d.length - 1];
      g.set("s:" + a, saved);
      if (o) g.set("n:" + o, saved);
    }
    const f = new Map();
    for (const n of t.clinics) {
      const t = void 0 !== r[n.id] && "" !== r[n.id] && null !== r[n.id] ? Number(r[n.id]) : NaN;
      f.set(n.id, {
        clinic: n,
        active: i.has(n.id),
        capacity: Number.isFinite(t) && t >= 0 ? Math.floor(t) : null,
        people: [],
        baseCount: 0,
        unmatchedAdded: 0,
        movedIn: 0,
        movedOut: 0,
      });
    }
    const b = OPM27Rules.allocate(d, f, l, c);
    const w = new Set();
    let $ = 0,
      q = 0;
    const x = t.clinics.map((t) => {
        const n = f.get(t.id);
        for (const t of n.people) (w.has(t.uid) && q++, w.add(t.uid));
        $ += n.people.length;
        const e = (function (t) {
          const n = { total: 0, fit: 0, psa: 0, both: 0 };
          for (const e of t) {
            n.total++;
            const t = m(e);
            "both" === t ? n.both++ : "fit" === t ? n.fit++ : "psa" === t && n.psa++;
          }
          return n;
        })(n.people);
        return {
          id: t.id,
          name: t.name,
          isCustom: !!t.isCustom,
          active: n.active,
          capacity: n.capacity,
          baseCount: n.baseCount,
          unmatchedAdded: n.unmatchedAdded,
          movedIn: n.movedIn,
          movedOut: n.movedOut,
          delta: n.people.length - n.baseCount,
          stats: e,
          people: n.people,
        };
      }),
      k = x.filter((t) => t.active),
      C = k.map((t) => t.stats.total),
      F = C.length ? Math.min(...C) : 0,
      I = C.length ? Math.max(...C) : 0,
      T = k.length ? Math.round($ / k.length) : 0;
    return {
      totalTarget: d.length,
      totalAssigned: $,
      unmatchedTotal: b.length,
      remaining: b,
      activeCount: k.length,
      totalClinics: t.clinics.length,
      minCount: F,
      maxCount: I,
      avgCount: T,
      duplicateCount: q,
      isExactMatch: 0 === q && $ === d.length,
      clinics: x,
    };
  }
  const b = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let e = n;
      for (let t = 0; t < 8; t++) e = 1 & e ? 3988292384 ^ (e >>> 1) : e >>> 1;
      t[n] = e >>> 0;
    }
    return t;
  })();
  function y(t) {
    let n = 4294967295;
    for (let e = 0; e < t.length; e++) n = b[255 & (n ^ t[e])] ^ (n >>> 8);
    return (4294967295 ^ n) >>> 0;
  }
  function w(t) {
    const n = new TextEncoder(),
      e = [],
      s = [];
    let o = 0;
    for (const a of t) {
      const t = n.encode(a.name),
        i = "string" == typeof a.content ? n.encode(a.content) : a.content,
        l = y(i),
        r = new Uint8Array(30 + t.length),
        c = new DataView(r.buffer);
      (c.setUint32(0, 67324752, !0),
        c.setUint16(4, 20, !0),
        c.setUint16(6, 2048, !0),
        c.setUint16(8, 0, !0),
        c.setUint16(10, 0, !0),
        c.setUint16(12, 21537, !0),
        c.setUint32(14, l, !0),
        c.setUint32(18, i.length, !0),
        c.setUint32(22, i.length, !0),
        c.setUint16(26, t.length, !0),
        c.setUint16(28, 0, !0),
        r.set(t, 30),
        e.push(r, i));
      const d = new Uint8Array(46 + t.length),
        p = new DataView(d.buffer);
      (p.setUint32(0, 33639248, !0),
        p.setUint16(4, 20, !0),
        p.setUint16(6, 20, !0),
        p.setUint16(8, 2048, !0),
        p.setUint16(10, 0, !0),
        p.setUint16(12, 0, !0),
        p.setUint16(14, 21537, !0),
        p.setUint32(16, l, !0),
        p.setUint32(20, i.length, !0),
        p.setUint32(24, i.length, !0),
        p.setUint16(28, t.length, !0),
        p.setUint16(30, 0, !0),
        p.setUint16(32, 0, !0),
        p.setUint16(34, 0, !0),
        p.setUint16(36, 0, !0),
        p.setUint32(38, 0, !0),
        p.setUint32(42, o, !0),
        d.set(t, 46),
        s.push(d),
        (o += r.length + i.length));
    }
    const a = s.reduce((t, n) => t + n.length, 0),
      i = new Uint8Array(22),
      l = new DataView(i.buffer);
    (l.setUint32(0, 101010256, !0),
      l.setUint16(4, 0, !0),
      l.setUint16(6, 0, !0),
      l.setUint16(8, t.length, !0),
      l.setUint16(10, t.length, !0),
      l.setUint32(12, a, !0),
      l.setUint32(16, o, !0),
      l.setUint16(20, 0, !0));
    const r = new Uint8Array(o + a + i.length);
    let c = 0;
    for (const t of e) (r.set(t, c), (c += t.length));
    for (const t of s) (r.set(t, c), (c += t.length));
    return (r.set(i, c), r);
  }
  function $(t) {
    return String(t ?? "")
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }
  function q(t) {
    let n = "",
      e = t + 1;
    for (; e > 0; ) {
      const t = (e - 1) % 26;
      ((n = String.fromCharCode(65 + t) + n), (e = Math.floor((e - 1) / 26)));
    }
    return n;
  }
  function x(t, n) {
    let e =
        String(t || "عيادة")
          .replace(/[\\/*?:[\]]/g, " ")
          .trim()
          .slice(0, 31) || "عيادة",
      s = e,
      o = 2;
    for (; n.has(s.toLowerCase()); ) {
      const t = ` (${o++})`;
      s = e.slice(0, 31 - t.length) + t;
    }
    return (n.add(s.toLowerCase()), s);
  }
  function k(t, n, e) {
    return `<c r="${t}" t="inlineStr" s="${e}"><is><t xml:space="preserve">${$(n)}</t></is></c>`;
  }
  function C(t, n, e) {
    return `<c r="${t}" s="${e}"><v>${Number(n || 0)}</v></c>`;
  }
  function F(t, n, e, s, o) {
    const a = o ? ' t="str"' : "",
      i = null != e ? `<v>${$(e)}</v>` : "";
    return `<c r="${t}"${a} s="${s}"><f>${$(n)}</f>${i}</c>`;
  }
  function I(t, n, e) {
    const s = [22, 22, 12, 14, 14, 12, 12, 13, 14]
        .map((t, n) => `<col min="${n + 1}" max="${n + 1}" width="${t}" customWidth="1"/>`)
        .join(""),
      o = [],
      a = [
        k("A1", `توزيع عيادات قويسنا — ${n} (${e})`, 1),
        ...["B1", "C1", "D1", "E1", "F1", "G1", "H1", "I1"].map((t) => k(t, "", 1)),
      ];
    o.push(`<row r="1" ht="30" customHeight="1">${a.join("")}</row>`);
    o.push(
      `<row r="2" ht="26" customHeight="1">${["العيادة", "التمريض", "الحالة", "قبل المساواة", "بعد المساواة", "FIT فقط", "PSA فقط", "FIT + PSA", "نسبة التوزيع"].map((t, n) => k(`${q(n)}2`, t, 1)).join("")}</row>`,
    );
    const i = 3 + t.clinics.length;
    t.clinics.forEach((n, e) => {
      const s = 3 + e,
        a = t.totalAssigned > 0 ? n.stats.total / t.totalAssigned : 0,
        nu = _qnsNurses[n.id] || "",
        l = [
          k(`A${s}`, n.name, 2),
          k(`B${s}`, nu, 2),
          k(`C${s}`, n.active ? "نشطة" : "مغلقة", 2),
          C(`D${s}`, n.baseCount, 3),
          C(`E${s}`, n.stats.total, 3),
          C(`F${s}`, n.stats.fit, 3),
          C(`G${s}`, n.stats.psa, 3),
          C(`H${s}`, n.stats.both, 3),
          F(`I${s}`, `IF($E$${i}>0,E${s}/$E$${i},0)`, a, 4, !1),
        ];
      o.push(`<row r="${s}" ht="22" customHeight="1">${l.join("")}</row>`);
    });
    const l = i - 1,
      r = [
        k(`A${i}`, "الإجمالي (صفر تكرار)", 6),
        k(`B${i}`, "", 6),
        k(`C${i}`, `${t.activeCount} / ${t.totalClinics}`, 6),
        F(
          `D${i}`,
          `SUM(D3:D${l})`,
          t.clinics.reduce((t, n) => t + n.baseCount, 0),
          6,
          !1,
        ),
        F(`E${i}`, `SUM(E3:E${l})`, t.totalAssigned, 6, !1),
        F(
          `F${i}`,
          `SUM(F3:F${l})`,
          t.clinics.reduce((t, n) => t + n.stats.fit, 0),
          6,
          !1,
        ),
        F(
          `G${i}`,
          `SUM(G3:G${l})`,
          t.clinics.reduce((t, n) => t + n.stats.psa, 0),
          6,
          !1,
        ),
        F(
          `H${i}`,
          `SUM(H3:H${l})`,
          t.clinics.reduce((t, n) => t + n.stats.both, 0),
          6,
          !1,
        ),
        F(`I${i}`, `SUM(I3:I${l})`, t.totalAssigned > 0 ? 1 : 0, 7, !1),
      ];
    return (
      o.push(`<row r="${i}" ht="26" customHeight="1">${r.join("")}</row>`),
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">\n  <dimension ref="A1:I${i}"/>\n  <sheetViews><sheetView tabSelected="1" rightToLeft="1" workbookViewId="0"/></sheetViews>\n  <sheetFormatPr defaultRowHeight="22"/>\n  <cols>${s}</cols>\n  <sheetData>${o.join("")}</sheetData>\n  <mergeCells count="1"><mergeCell ref="A1:I1"/></mergeCells>\n</worksheet>`
    );
  }
  function T(t, n, e, isFirst) {
    const s = [7, 14, 26, 20, 16, 12, 22, 16, 13, 22, 3, 22, 11, 11]
        .map((t, n) => `<col min="${n + 1}" max="${n + 1}" width="${t}" customWidth="1"/>`)
        .join(""),
      nu = _qnsNurses[t.id] ? ` — المسؤول: ${_qnsNurses[t.id]}` : "",
      lastR = Math.max(3, 2 + t.people.length),
      tot = t.people.length,
      stRows = [
        ["تم التبليغ", `COUNTIF(J3:J${lastR},"تم التبليغ")`, 0],
        ["تم التوجيه للمعامل", `COUNTIF(J3:J${lastR},"تم التوجيه للمعامل")`, 0],
        ["لم يرد", `COUNTIF(J3:J${lastR},"لم يرد")`, 0],
        ["مغلق", `COUNTIF(J3:J${lastR},"مغلق")`, 0],
        ["رفض", `COUNTIF(J3:J${lastR},"رفض")`, 0],
        ["لم يتم المتابعة بعد", `COUNTBLANK(J3:J${lastR})`, tot],
      ],
      o = [];
    const r1 = [
      k(
        "A1",
        `${t.name}${nu} — الإجمالي: ${t.stats.total} (FIT: ${t.stats.fit} | PSA: ${t.stats.psa} | الاثنين: ${t.stats.both}) — ${e}`,
        1,
      ),
      ...["B1", "C1", "D1", "E1", "F1", "G1", "H1", "I1", "J1"].map((x) => k(x, "", 1)),
      k("L1", "ملخص حالة المتابعة (تلقائي)", 1),
      k("M1", "", 1),
      k("N1", "", 1),
    ];
    o.push(`<row r="1" ht="30" customHeight="1">${r1.join("")}</row>`);
    const r2 = [
      ...[
        "#",
        "SAP",
        "الاسم",
        "الرقم القومي",
        "التليفون",
        "اتصال",
        "المبنى الأصلي",
        "التحليل المطلوب",
        "التاريخ",
        "حالة المتابعة",
      ].map((t, n) => k(`${q(n)}2`, t, 1)),
      k("L2", "حالة المتابعة", 1),
      k("M2", "العدد", 1),
      k("N2", "النسبة", 1),
    ];
    o.push(`<row r="2" ht="26" customHeight="1">${r2.join("")}</row>`);
    const maxDataRows = Math.max(t.people.length, stRows.length + 1);
    for (let idx = 0; idx < maxDataRows; idx++) {
      const r = 3 + idx,
        cells = [];
      if (idx < t.people.length) {
        const p = t.people[idx],
          sap = _qnsCleanId(p.sap),
          nid = _qnsCleanId(p.nid),
          ph = _qnsCleanPhone(p.phone);
        cells.push(
          C(`A${r}`, idx + 1, 3),
          k(`B${r}`, sap, 2),
          k(`C${r}`, p.name, 2),
          k(`D${r}`, nid, 2),
          k(`E${r}`, ph, 2),
          ph ? F(`F${r}`, `IF(E${r}="","",HYPERLINK("tel:"&E${r},"اتصال"))`, "اتصال", 5, !0) : k(`F${r}`, "", 2),
          k(`G${r}`, p.buildingName, 2),
          k(`H${r}`, g(m(p)), 2),
          k(`I${r}`, e, 2),
          k(`J${r}`, "", 2),
        );
      }
      if (idx < stRows.length) {
        const sr = stRows[idx],
          val = sr[2],
          pctV = tot > 0 ? val / tot : 0;
        cells.push(k(`L${r}`, sr[0], 2), F(`M${r}`, sr[1], val, 3, !1), F(`N${r}`, `IF(${tot}>0,M${r}/${tot},0)`, pctV, 4, !1));
      } else if (idx === stRows.length) {
        cells.push(
          k(`L${r}`, "الإجمالي", 6),
          F(`M${r}`, "SUM(M3:M8)", tot, 6, !1),
          F(`N${r}`, "SUM(N3:N8)", tot > 0 ? 1 : 0, 7, !1),
        );
      }
      o.push(`<row r="${r}" ht="22" customHeight="1">${cells.join("")}</row>`);
    }
    const dimR = Math.max(9, 2 + maxDataRows),
      tv = isFirst ? ' tabSelected="1"' : "";
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">\n  <dimension ref="A1:N${dimR}"/>\n  <sheetViews><sheetView${tv} rightToLeft="1" workbookViewId="0"/></sheetViews>\n  <sheetFormatPr defaultRowHeight="22"/>\n  <cols>${s}</cols>\n  <sheetData>${o.join("")}</sheetData>\n  <mergeCells count="2"><mergeCell ref="A1:J1"/><mergeCell ref="L1:N1"/></mergeCells>\n  <dataValidations count="1"><dataValidation type="list" allowBlank="1" showInputMessage="1" showErrorMessage="1" sqref="J3:J${lastR}"><formula1>&quot;تم التبليغ,لم يرد,مغلق,تم التوجيه للمعامل,رفض&quot;</formula1></dataValidation></dataValidations>\n  <ignoredErrors><ignoredError sqref="B3:B${lastR} D3:E${lastR}" numberStoredAsText="1"/></ignoredErrors>\n</worksheet>`;
  }
  function M(t, n) {
    if(B())return null;
    if (!t || 0 === t.totalAssigned) return null;
    if (t.duplicateCount || t.totalAssigned + (t.remaining || []).length !== t.totalTarget)
      throw new Error(`Integrity violation: duplicates=${t.duplicateCount}`);
    const e = (function () {
        try {
          const t = new Intl.DateTimeFormat("en-CA", {
              timeZone: "Africa/Cairo",
              year: "numeric",
              month: "2-digit",
              day: "2-digit",
            }).formatToParts(new Date()),
            n = Object.fromEntries(t.map((t) => [t.type, t.value]));
          return `${n.year}-${n.month}-${n.day}`;
        } catch (t) {
          const n = new Date();
          return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
        }
      })(),
      s = new Set(),
      o = [];
    t.clinics
      .filter((t) => t.people.length > 0)
      .forEach((c, idx) => {
        const sid = o.length + 1,
          nu = _qnsNurses[c.id] ? ` - ${_qnsNurses[c.id]}` : "",
          tabNm = x(`${c.name}${nu}`, s);
        o.push({
          name: tabNm,
          sheetId: sid,
          rId: `rId${sid}`,
          path: `xl/worksheets/sheet${sid}.xml`,
          xml: T(c, 0, e, 0 === idx),
        });
      });
    const a = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n  <Default Extension="xml" ContentType="application/xml"/>\n  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>\n  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>\n  ${o.map((t) => `<Override PartName="/${t.path}" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}\n</Types>`,
      i = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\n  <workbookPr defaultThemeVersion="166925"/>\n  <sheets>\n    ${o.map((t) => `<sheet name="${$(t.name)}" sheetId="${t.sheetId}" r:id="${t.rId}"/>`).join("")}\n  </sheets>\n</workbook>`,
      l = `rId${o.length + 1}`;
    return {
      bytes: w([
        { name: "[Content_Types].xml", content: a },
        {
          name: "_rels/.rels",
          content:
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>\n</Relationships>',
        },
        { name: "xl/workbook.xml", content: i },
        {
          name: "xl/_rels/workbook.xml.rels",
          content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n  ${o.map((t) => `<Relationship Id="${t.rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${t.sheetId}.xml"/>`).join("")}\n  <Relationship Id="${l}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>\n</Relationships>`,
        },
        {
          name: "xl/styles.xml",
          content:
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">\n  <fonts count="4">\n    <font><b/><sz val="11"/><color rgb="FF14211E"/><name val="Sakkal Majalla"/></font>\n    <font><b/><sz val="12"/><color rgb="FFFFFFFF"/><name val="Sakkal Majalla"/></font>\n    <font><b/><u/><sz val="11"/><color rgb="FF0F6B60"/><name val="Sakkal Majalla"/></font>\n    <font><b/><sz val="12"/><color rgb="FF0C564D"/><name val="Sakkal Majalla"/></font>\n  </fonts>\n  <fills count="4">\n    <fill><patternFill patternType="none"/></fill>\n    <fill><patternFill patternType="gray125"/></fill>\n    <fill><patternFill patternType="solid"><fgColor rgb="FF0F6B60"/><bgColor indexed="64"/></patternFill></fill>\n    <fill><patternFill patternType="solid"><fgColor rgb="FFEEF7F5"/><bgColor indexed="64"/></patternFill></fill>\n  </fills>\n  <borders count="3">\n    <border><left/><right/><top/><bottom/><diagonal/></border>\n    <border>\n      <left style="thin"><color rgb="FF0C564D"/></left>\n      <right style="thin"><color rgb="FF0C564D"/></right>\n      <top style="thin"><color rgb="FF0C564D"/></top>\n      <bottom style="thin"><color rgb="FF0C564D"/></bottom>\n    </border>\n    <border>\n      <left style="thin"><color rgb="FFD9E2DF"/></left>\n      <right style="thin"><color rgb="FFD9E2DF"/></right>\n      <top style="thin"><color rgb="FFD9E2DF"/></top>\n      <bottom style="thin"><color rgb="FFD9E2DF"/></bottom>\n    </border>\n  </borders>\n  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>\n  <cellXfs count="8">\n    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>\n    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>\n    <xf numFmtId="49" fontId="0" fillId="0" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>\n    <xf numFmtId="0" fontId="0" fillId="0" borderId="2" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>\n    <xf numFmtId="10" fontId="0" fillId="0" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>\n    <xf numFmtId="0" fontId="2" fillId="0" borderId="2" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>\n    <xf numFmtId="0" fontId="3" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>\n    <xf numFmtId="10" fontId="3" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>\n  </cellXfs>\n</styleSheet>',
        },
        ...o.map((t) => ({ name: t.path, content: t.xml })),
      ]),
      filename: `توزيع_عيادات_قويسنا_${e}.xlsx`,
      sheetCount: o.length,
    };
  }
  let S = null;
  function A(t) {
    let n = o("qns9Toast");
    (n || ((n = document.createElement("div")), (n.id = "qns9Toast"), (n.className = "svd-toast"), document.body.appendChild(n)),
      (n.textContent = t),
      n.classList.add("is-show"),
      clearTimeout(S),
      (S = setTimeout(() => n.classList.remove("is-show"), 3200)));
  }
  function E() {
    if(B()){o("qns9OpenTrigger")?.remove();return false;}
    const t = o("analysisWorkspaceNav");
    if (!t) return !1;
    let n = o("qns9OpenTrigger");
    if (!n) {
      ((n = document.createElement("button")),
        (n.type = "button"),
        (n.id = "qns9OpenTrigger"),
        (n.className = "qns9-nav-trigger"),
        (n.innerHTML = `${e.clinic}<span>عيادات قويسنا</span><span class="qns9-nav-badge" id="qns9NavBadge">—</span>`),
        n.addEventListener("click", _));
      const s = t.querySelector(".v98-workspace-buttons");
      s ? t.insertBefore(n, s) : t.appendChild(n);
    }
    return !0;
  }
  function B() {
    return "qc" === (document.documentElement?.dataset?.elAuthRole || document.body?.dataset?.elAuthRole || "");
  }
  function _() {
    if (B() || !d() || !signedIn()) return;
    o("opmQnsV9") || R();
    const t = o("opmQnsV9");
    if ("function" == typeof window.openDashboardTab)
      try {
        window.openDashboardTab("tests");
      } catch (t) {}
    ((s.open = !0), document.body?.classList.add("qns-page"));
    const n = o("qns9BackBtn");
    n && (n.hidden = B());
    const sd = o("qns9SurveyDistBtn");
    sd && (sd.hidden = !B());
    const lsB = o("qns9LabSheetsBtn");
    (lsB && (lsB.hidden = !B()), P());
  }
  function D() {
    if (!s.open) return;
    s.open = false;
    s.selectedClinicId = "";
    document.body?.classList.remove("qns-page");
    // Closing changes visibility only. Keep the distribution controls for reopening.
    P(false);
  }
  const omitExport = new Set();
  function selectedExport(data) {
    const clinics = data.clinics.filter((row) => row.active && !omitExport.has(row.id));
    const count = clinics.reduce((sum, row) => sum + row.people.length, 0);
    return { ...data, clinics, totalTarget: count, totalAssigned: count, remaining: [] };
  }
  let U = null,
    L = null;
  const signedIn = () => !document.documentElement.classList.contains("el-auth-locked") && !!window.__opmAuthSid?.();
  function activeTests() {
    const view = document.body.dataset;
    return signedIn() && !document.hidden && view.activeTab === "tests" &&
      view.activeInitiative !== "chronic" && view.checkupsOpen !== "1" && !view.occupational;
  }
  // Only materialize the visible page. Allocation and export always use the full model.
  let remainingPage = 1;
  function paintRemaining() {
    const details = o("qns27Remaining");
    const view = o("qns27Page");
    if (!view) return;
    const rows = L?.remaining;
    if (!details.open || !rows?.length || !s.open || !activeTests()) {
      view.replaceChildren();
      return;
    }
    const pages = Math.ceil(rows.length / n);
    remainingPage = Math.min(pages, Math.max(1, remainingPage));
    const start = (remainingPage - 1) * n;
    const pager = pages > 1 ? '<div class="qns9-flex-group">' +
      '<button type="button" class="qns9-btn" data-rem-page="-1" ' + (remainingPage === 1 ? "disabled" : "") + '>السابق</button>' +
      '<span aria-live="polite">صفحة ' + i(remainingPage) + ' من ' + i(pages) + '</span>' +
      '<button type="button" class="qns9-btn" data-rem-page="1" ' + (remainingPage === pages ? "disabled" : "") + '>التالي</button></div>' : "";
    view.innerHTML = pager + rows.slice(start, start + n)
      .map((row) => "<p>" + [row.sap, row.name, row.buildingName, row.routeReason].map(a).join(" · ") + "</p>")
      .join("");
    details.scrollTop = 0;
  }
  function paintExportCount() {
    const button = o("qns9ExportBtn");
    if (!button || !L) return;
    const count = selectedExport(L).totalAssigned;
    button.disabled = !count;
    button.innerHTML = e.download + "<span>تصدير العيادات المحددة (" + i(count) + ")</span>";
  }
  function selectClinic(id) {
    if (!L || !s.open || !activeTests()) return;
    s.selectedClinicId = id;
    s.page = 1;
    for (const card of o("qns9Grid").querySelectorAll("[data-qns-card]")) {
      const selected = card.dataset.qnsCard === id;
      if (card.classList.contains("is-selected") === selected) continue;
      card.classList.toggle("is-selected", selected);
      card.querySelector(".qns9-view-hint").textContent = selected ? "الجدول مفتوح" : "عرض الأسماء";
    }
    N(L);
  }
  function forgetRows() {
    U = L = null;
    remainingPage = 1;
    o("qns27Page")?.replaceChildren();
    o("qns9DetailBody")?.replaceChildren();
    o("qns9DetailPager")?.replaceChildren();
    o("qns9ExportBtn")?.setAttribute("disabled", "");
  }
  let badgeWork=null;
  function P(refresh = true, prepared=false) {
    if (s.scheduled) cancelAnimationFrame(s.scheduled);
    s.scheduled = 0;
    const t = o("opmQnsV9"),
      n = o("analysisWorkspaceShell") || t?.parentElement;
    if (B() || !signedIn()) {
      if (t) t.hidden = true;
      o("qns9OpenTrigger")?.remove();
      return;
    }
    if (!t) return;
    E();
    const l = d(),
      r = o("qns9OpenTrigger");
    (r && (r.hidden = !l), !l && s.open && ((s.open = !1), (s.selectedClinicId = "")));
    n?.classList.toggle("qns9-open", s.open && l);
    document.body?.classList.toggle("qns9-page-open", s.open && l);
    t.hidden = !(s.open && l);
    if (!s.open && L) forgetRows();
    if (!l || !refresh || !activeTests()) return;
    // The clinic shortcut used to synchronously build the entire attendance
    // index even when its panel was hidden. Join the current calculation.
    if (!prepared && (!s.open || !L) && window.__V50_TEST__?.prepareGroups &&
        (window.__ALL_DATA_RAW?.length || window.__ALL_DATA_MASTER?.length)>1500) {
      const owner=window.__opmAuthSid?.();
      const active=()=>activeTests()&&d()&&!B()&&owner===window.__opmAuthSid?.();
      if(s.open) {
        o("qns9ExportBtn").disabled=true;
        const notice=o("qns9Notice");
        if (notice) {notice.hidden=false;notice.textContent="جارٍ تجهيز مستهدف العيادات…";}
      }
      if(badgeWork?.owner===owner)return;
      const job=badgeWork={owner};
      window.__V50_TEST__.prepareGroups(active).then(ok=>{
        if (badgeWork!==job)return;
        badgeWork=null;
        if(active()) { if(ok) P(true,true); else j(); }
      }).catch(()=>{
        if(badgeWork!==job)return;
        badgeWork=null;
        if(active()){
          const notice=o("qns9Notice");
          if(notice){notice.hidden=false;notice.textContent="تعذّر تأكيد المستهدف. أعد فتح العيادات.";}
        }
      });
      return;
    }
    const c = f();
    U = s.open ? c : null;
    const p = o("qns9NavBadge");
    if (p && c) {
      const t = c.ready ? c.people.length : (c.counts?.wp ?? null);
      p.textContent = null !== t ? i(t) : "—";
    }
    if (!s.open) return;
    const u = c?.counts || { att: null, wp_att: null, wp: null },
      h = o("qns9PrioAtt"),
      m = o("qns9PrioWpAtt"),
      g = o("qns9PrioWp");
    (h &&
      ((h.disabled = null === u.att),
      h.classList.toggle("is-active", "att" === s.priorityMode),
      (o("qns9CntAtt").textContent = null !== u.att ? i(u.att) : "—")),
      m &&
        ((m.disabled = null === u.wp_att),
        m.classList.toggle("is-active", "wp_att" === s.priorityMode),
        (o("qns9CntWpAtt").textContent = null !== u.wp_att ? i(u.wp_att) : "—")),
      g &&
        ((g.disabled = null === u.wp),
        g.classList.toggle("is-active", "wp" === s.priorityMode),
        (o("qns9CntWp").textContent = null !== u.wp ? i(u.wp) : "—")));
    const b = o("qns9Notice");
    if (!c || !c.ready)
      return (
        forgetRows(),
        (o("qns27Remaining").hidden = true),
        b && ((b.hidden = !1), (b.textContent = c?.message || "جارٍ تحميل البيانات…")),
        (o("qns9Grid").innerHTML = ""),
        (o("qns9Detail").hidden = !0),
        void (o("qns9ExportBtn").disabled = !0)
      );
    b && ((b.hidden = !c.warning), (b.textContent = c.warning || ""));
    const y = v(c.people);
    ((L = y),
      (o("qns9KpiTotal").textContent = i(y.totalAssigned)),
      (o("qns9KpiIntegrity").textContent = y.duplicateCount
        ? "تحقق من التكرار"
        : "بدون تكرار · المتبقي " + i(y.remaining.length)),
      (o("qns9KpiClinics").textContent = `${y.activeCount} / ${y.totalClinics}`),
      (o("qns9KpiUnmatched").textContent = i(y.unmatchedTotal)),
      (o("qns9KpiAvg").textContent = i(y.avgCount)),
      (o("qns9KpiRange").textContent = `أقل ${i(y.minCount)} — أعلى ${i(y.maxCount)}`));
    const w = o("qns9AutoBalBtn");
    w &&
      (w.classList.toggle("is-on", s.autoBalance),
      (w.innerHTML = `<span class="qns9-dot"></span><span>موازنة المتساوين في الأولوية: ${s.autoBalance ? "مفعّلة" : "متوقفة"}</span>`));
    const rem = o("qns27Remaining");
    rem.hidden = !y.remaining.length;
    rem.querySelector("summary").textContent = "عرض المتبقي (" + i(y.remaining.length) + ")";
    paintRemaining();
    paintExportCount();
    const q = o("qns9TransferFrom"),
      x = o("qns9TransferTo");
    if (q && x) {
      const t = q.value,
        n = x.value,
        e = y.clinics
          .filter((t) => t.active)
          .map((t) => `<option value="${a(t.id)}">${a(t.name)} (${i(t.stats.total)})</option>`)
          .join("");
      ((q.innerHTML = e),
        (x.innerHTML = e),
        t && y.clinics.some((n) => n.id === t && n.active) && (q.value = t),
        n && y.clinics.some((t) => t.id === n && t.active) ? (x.value = n) : x.options.length > 1 && (x.selectedIndex = 1));
    }
    ((o("qns9Grid").innerHTML = y.clinics
      .map((t) => {
        const n = s.selectedClinicId === t.id,
          o = t.delta > 0 ? "is-up" : t.delta < 0 ? "is-down" : "",
          l =
            0 === t.delta ? `الأساسي: ${i(t.baseCount)}` : `الأساسي: ${i(t.baseCount)} (${t.delta > 0 ? "+" : ""}${i(t.delta)})`,
          r = void 0 !== s.capacities[t.id] ? s.capacities[t.id] : "";
        return `<div class="qns9-card${n ? " is-selected" : ""}${t.active ? "" : " is-inactive"}" data-qns-card="${a(t.id)}">\n        <div class="qns9-card-head">\n          <div class="qns9-card-title">\n            <span class="qns9-card-icon">${e[t.id] || e.clinic}</span>\n            <h3>${a(t.name)}</h3>${t.isCustom ? `<button type="button" class="qns9-del-clinic" data-qns-stop="1" data-qns-del="${a(t.id)}" title="حذف العيادة المضافة">حذف ×</button>` : ""}\n          </div>\n          <label class="qns9-switch" data-qns-stop="1" title="تفعيل أو إغلاق العيادة">\n            <input type="checkbox" data-qns-active="${a(t.id)}" ${t.active ? "checked" : ""}>\n            <span>${t.active ? "نشطة" : "مغلقة"}</span>\n          </label>\n        </div>\n\n        <div class="qns9-card-metric">\n          <span class="qns9-card-count">${i(t.stats.total)}</span>\n          <span class="qns9-delta ${o}">${a(l)}</span>\n        </div>\n\n        <div class="qns9-chips">\n          <span class="qns9-chip">FIT: ${i(t.stats.fit)}</span>\n          <span class="qns9-chip">PSA: ${i(t.stats.psa)}</span>\n          <span class="qns9-chip">الاتنين: ${i(t.stats.both)}</span>\n        </div>\n\n        <label class="qns9-nurse-row" data-qns-stop="1" title="اكتب اسم التمريض المسؤول عن العيادة — يُحفظ تلقائياً ويظهر في الإكسيل"><span>التمريض:</span><select class="qns9-nurse-input" data-qns-nurse="${a(t.id)}">${_qnsNurseOpts(_qnsNurses[t.id] || "")}</select></label><label class="qnsExportChoice" data-qns-stop="1"><input type="checkbox" data-export-clinic="${a(t.id)}" ${t.active && !omitExport.has(t.id) ? "checked" : ""} ${t.active ? "" : "disabled"}> ضمن ملف Excel</label><div class="qns9-card-foot">\n          <label class="qns9-cap-label" data-qns-stop="1">\n            <span>العدد:</span>\n            <input type="number" class="qns9-cap-input" data-qns-cap="${a(t.id)}" min="0" step="1" value="${a(r)}" placeholder="تلقائي" title="اكتب رقماً محدداً لهذه العيادة أو اتركه فارغاً للتوزيع التلقائي">\n          </label>\n          <span class="qns9-view-hint">${n ? "الجدول مفتوح" : "عرض الأسماء"}</span>\n        </div>\n      </div>`;
      })
      .join("")),
      N(y));
  }
  function N(t) {
    const l = o("qns9Detail");
    if (!l) return;
    if (!s.selectedClinicId) return void (l.hidden = !0);
    const r = t.clinics.find((t) => t.id === s.selectedClinicId);
    if (!r) return void (l.hidden = !0);
    ((l.hidden = !1),
      (o("qns9DetailTitle").textContent = `${r.name} (${i(r.stats.total)} حالة)`),
      (o("qns9DetailSub").textContent = `FIT فقط: ${i(r.stats.fit)} · PSA فقط: ${i(r.stats.psa)} · الاثنين: ${i(r.stats.both)}`));
    let c = r.people;
    "all" !== s.serviceFilter && (c = c.filter((t) => m(t) === s.serviceFilter));
    const d = s.search.trim().toLowerCase();
    d &&
      (c = c.filter((t) =>
        [t.sap, t.name, t.nid, t.phone, t.buildingName, t.routeReason].some((t) =>
          String(t || "")
            .toLowerCase()
            .includes(d),
        ),
      ));
    const p = Math.max(1, Math.ceil(c.length / n));
    s.page = Math.min(Math.max(1, s.page), p);
    const u = (s.page - 1) * n,
      h = c.slice(u, u + n);
    ((o("qns9DetailBody").innerHTML = h.length
      ? h
          .map((t, n) => {
            const s =
              "weakest" === t.routeType
                ? "is-weakest"
                : "balanced" === t.routeType || "manual" === t.routeType
                  ? "is-balanced"
                  : "";
            return `<tr>\n            <td>${u + n + 1}</td>\n            <td>${a(t.sap || "—")}</td>\n            <td><strong>${a(t.name || "—")}</strong></td>\n            <td>${a(t.nid || "—")}</td>\n            <td>${t.phone ? `<a class="svd-tel-link" href="tel:${a(t.phone)}">${e.phone}<span>${a(t.phone)}</span></a>` : "—"}</td>\n            <td>${a(t.buildingName)}</td>\n            <td>${a(g(m(t)))}</td>\n            <td><span class="qns9-reason ${s}">${a(t.routeReason)}</span></td>\n          </tr>`;
          })
          .join("")
      : '<tr><td colspan="8" style="padding:24px;color:var(--muted);">لا توجد حالات مطابقة للبحث.</td></tr>'),
      (o("qns9DetailPager").innerHTML = c.length
        ? `<span>إجمالي المعروض: <strong>${i(c.length)}</strong> حالة (صفحة ${s.page} من ${p})</span>\n         <div class="qns9-flex-group">\n           <button type="button" class="qns9-btn" data-qns-page="${s.page - 1}" ${s.page <= 1 ? "disabled" : ""}>السابق</button>\n           <button type="button" class="qns9-btn" data-qns-page="${s.page + 1}" ${s.page >= p ? "disabled" : ""}>التالي</button>\n         </div>`
        : ""));
  }
  function j() {
    if (!s.ready || s.scheduled) return;
    s.scheduled = requestAnimationFrame(() => {
      s.scheduled = 0;
      P();
    });
  }
  function R() {
    if(B()){o("qns9OpenTrigger")?.remove();return true;}
    const n = o("analysisWorkspaceNav"),
      a = o("analysisWorkspaceShell") || n?.parentElement;
    if (!n || !a) return !1;
    if (o("opmQnsV9")) return (E(), !0);
    const l = document.createElement("section");
    ((l.id = "opmQnsV9"),
      (l.className = "qns9-root"),
      (l.hidden = !0),
      (l.innerHTML = `\n      <div class="qns9-topbar">\n        <button type="button" id="qns9BackBtn" class="qns9-back-btn">\n          ${e.back}\n          <span>العودة لصفحة التحاليل</span>\n        </button>\n\n        <div class="qns9-priorities" role="tablist" aria-label="أولويات توزيع عيادات قويسنا">\n          <button type="button" id="qns9PrioAtt" class="qns9-prio-btn" data-qns-prio="att">\n            <span>الأولوية 1 · الحضور الفعلي</span>\n            <span class="qns9-prio-cnt" id="qns9CntAtt">—</span>\n          </button>\n          <button type="button" id="qns9PrioWpAtt" class="qns9-prio-btn is-active" data-qns-prio="wp_att">\n            <span>الأولوية 2 · العمل والحضور</span>\n            <span class="qns9-prio-cnt" id="qns9CntWpAtt">—</span>\n          </button>\n          <button type="button" id="qns9PrioWp" class="qns9-prio-btn" data-qns-prio="wp">\n            <span>الأولوية 3 · إجمالي المتبقي</span>\n            <span class="qns9-prio-cnt" id="qns9CntWp">—</span>\n          </button>\n        </div>\n\n        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">\n          <button type="button" id="qns9SurveyDistBtn" class="qns9-btn" hidden style="background:#0f766e;color:#fff;border-color:#0f766e">\n            <span>توزيع الاستبيان</span>\n          </button><button type="button" id="qns9LabSheetsBtn" class="qns9-btn" hidden style="background:linear-gradient(135deg,#0f766e,#0284c7);color:#fff;border-color:#0284c7" onclick="window.OPM_LAB_SHEETS?.open?.()"><span>شيتات المعامل</span></button>\n          <button type="button" id="qns9AddClinicToggle" class="qns9-btn" style="background:#0052b4;color:#fff;border-color:#0052b4"><span>+ إضافة عيادة</span></button><button type="button" id="qns9ExportBtn" class="qns9-btn qns9-btn-primary" disabled>\n            ${e.download}\n            <span>تصدير العيادات المحددة</span>\n          </button>\n        </div>\n      </div>\n\n      <div class="qns9-add-bar" id="qns9AddBar" hidden><input type="text" id="qns9NewName" class="qns9-add-in" placeholder="اسم العيادة الجديدة (مثلاً: عيادة البلاستيك)"><select id="qns9NewNurse" class="qns9-add-in">${_qnsNurseOpts("")}</select><button type="button" id="qns9AddSave" class="qns9-btn qns9-btn-primary">حفظ وإضافة</button><button type="button" id="qns9AddCancel" class="qns9-btn">إلغاء</button></div><div class="qns9-notice" id="qns9Notice" hidden></div>\n\n      <div class="qns9-kpis">\n        <div class="qns9-kpi is-brand">\n          <small>إجمالي المستهدف الموزّع</small>\n          <strong id="qns9KpiTotal">0</strong>\n          <span class="qns9-integrity-pill" id="qns9KpiIntegrity">صفر تكرار · مطابقة 100%</span>\n        </div>\n        <div class="qns9-kpi">\n          <small>العيادات النشطة</small>\n          <strong id="qns9KpiClinics">7 / 7</strong>\n          <span>يمكن إغلاق أي عيادة من بطاقتها</span>\n        </div>\n        <div class="qns9-kpi is-amber">\n          <small>المتبقي</small>\n          <strong id="qns9KpiUnmatched">0</strong>\n          <span>لا توجد سعة أو عيادة مطابقة</span>\n        </div>\n        <div class="qns9-kpi">\n          <small>متوسط العيادة</small>\n          <strong id="qns9KpiAvg">0</strong>\n          <span id="qns9KpiRange">أقل 0 — أعلى 0</span>\n        </div>\n        <div class="qns9-kpi">\n          <small>الموازنة</small>\n          <strong style="font-size:16px;color:var(--brand);">تلقائية مرنة</strong>\n          <span>تتفعّل تلقائياً مع إمكانية التعديل</span>\n        </div>\n      </div>\n\n      <div class="qns9-flexbar">\n        <div class="qns9-flex-group">\n          <button type="button" id="qns9AutoBalBtn" class="qns9-toggle-pill is-on">\n            <span class="qns9-dot"></span>\n            <span>موازنة المتساوين في الأولوية: مفعّلة</span>\n          </button>\n          <button type="button" id="qns9ResetBtn" class="qns9-btn">\n            ${e.reset}\n            <span>إعادة ضبط</span>\n          </button>\n        </div>\n\n        <div class="qns9-transfer-box">\n          <span>نقل مرن:</span>\n          <input type="number" id="qns9TransferCount" min="1" step="1" value="10" aria-label="عدد الحالات للنقل">\n          <span>من</span>\n          <select id="qns9TransferFrom" aria-label="من عيادة"></select>\n          <span>إلى</span>\n          <select id="qns9TransferTo" aria-label="إلى عيادة"></select>\n          <button type="button" id="qns9TransferBtn" class="qns9-btn">\n            ${e.swap}\n            <span>نقل</span>\n          </button>\n        </div>\n      </div>\n\n      <div class="qns9-grid" id="qns9Grid"></div>\n\n      <div class="qns9-detail" id="qns9Detail" hidden>\n        <div class="qns9-detail-head">\n          <div class="qns9-detail-title">\n            <h3 id="qns9DetailTitle">العيادة</h3>\n            <small id="qns9DetailSub"></small>\n          </div>\n          <div class="qns9-flex-group">\n            <select id="qns9ServiceFilter" class="svd-select" style="min-width:120px;height:32px;">\n              <option value="all">كل التحاليل</option>\n              <option value="fit">FIT فقط</option>\n              <option value="psa">PSA فقط</option>\n              <option value="both">FIT + PSA</option>\n            </select>\n            <input type="search" id="qns9Search" class="svd-search-input" style="min-width:210px;height:32px;padding-inline:12px;" placeholder="بحث بالاسم أو SAP أو المبنى...">\n            <button type="button" id="qns9DetailClose" class="qns9-btn" style="height:32px;">${e.close}<span>إغلاق</span></button>\n          </div>\n        </div>\n        <div class="qns9-table-wrap">\n          <table class="qns9-table">\n            <thead>\n              <tr>\n                <th>#</th>\n                <th>SAP</th>\n                <th>الاسم</th>\n                <th>الرقم القومي</th>\n                <th>التليفون</th>\n                <th>المبنى الأصلي</th>\n                <th>التحليل المطلوب</th>\n                <th>طريقة التوجيه</th>\n              </tr>\n            </thead>\n            <tbody id="qns9DetailBody"></tbody>\n          </table>\n        </div>\n        <div class="qns9-pager" id="qns9DetailPager"></div>\n      </div>\n    `),
      a.prepend(l),
      o("qns9Grid").after(o("qns9ExportBtn")),
      o("qns9ExportBtn").insertAdjacentHTML("afterend", '<details id="qns27Remaining" hidden><summary></summary><div id="qns27Page"></div></details>'),
      o("qns27Remaining").addEventListener("toggle", paintRemaining),
      o("qns27Page").addEventListener("click", event => {
        const button = event.target.closest("[data-rem-page]");
        if (!button || button.disabled) return;
        remainingPage += Number(button.dataset.remPage);
        paintRemaining();
        o("qns27Page").querySelector("button:enabled")?.focus({preventScroll:true});
      }),
      E(),
      o("qns9BackBtn").addEventListener("click", D),
      o("qns9SurveyDistBtn")?.addEventListener("click", () => {
        window.OPM_SURVEY_DIST?.openFromQc && window.OPM_SURVEY_DIST.openFromQc();
      }),
      l.querySelectorAll("[data-qns-prio]").forEach((t) => {
        t.addEventListener("click", () => {
          t.disabled ||
            ((s.userPickedPriority = !0), (s.priorityMode = t.dataset.qnsPrio), (s.manualTransfers = []), (s.page = 1), P());
        });
      }),
      o("qns9AutoBalBtn").addEventListener("click", () => {
        ((s.autoBalance = !s.autoBalance),
          P(),
          A(
            s.autoBalance
              ? "تم تفعيل موازنة المتساوين في الأولوية بين العيادات"
              : "تم إيقاف المساواة — عرض التوزيع الأساسي للمباني",
          ));
      }),
      o("qns9ResetBtn").addEventListener("click", () => {
        omitExport.clear();
        ((s.activeClinics = new Set(t.clinics.map((t) => t.id))),
          (s.capacities = {}),
          (s.manualTransfers = []),
          (s.autoBalance = !0),
          P(),
          A("تمت إعادة ضبط التوزيع وموازنة المتساوين في الأولوية"));
      }),
      o("qns9TransferBtn").addEventListener("click", () => {
        const t = o("qns9TransferFrom").value,
          n = o("qns9TransferTo").value,
          e = parseInt(o("qns9TransferCount").value, 10) || 0;
        !t || !n || t === n || e <= 0
          ? A("اختر عيادتين مختلفتين وعدداً صحيحاً للنقل")
          : (s.manualTransfers.push({ from: t, to: n, count: e }), P(), A("النقل مقيّد بأولوية المبنى والسعة المتاحة"));
      }),
      o("qns9ExportBtn").addEventListener("click", () => {
        if (s.open && !B() && d() && activeTests() && L && 0 !== L.totalAssigned)
          try {
            const t = M(selectedExport(L), U?.priorityLabel || "");
            if (!t) return;
            const n = new Blob([t.bytes], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
              e = URL.createObjectURL(n),
              s = document.createElement("a");
            ((s.href = e),
              (s.download = t.filename),
              document.body.appendChild(s),
              s.click(),
              s.remove(),
              setTimeout(() => URL.revokeObjectURL(e), 4e3),
              A(`تم تنزيل الإكسيل (${t.sheetCount} شيت — صفر تكرار)`));
          } catch (t) {
            (console.error("Quesna Clinics V9 Excel export failed:", t), A("حدث خطأ أثناء تصدير الإكسيل"));
          }
      }),
      o("qns9AddClinicToggle")?.addEventListener("click", () => {
        const b = o("qns9AddBar");
        if (!b) return;
        b.hidden = !b.hidden;
        if (!b.hidden) o("qns9NewName")?.focus();
      }));
    o("qns9AddCancel")?.addEventListener("click", () => {
      const b = o("qns9AddBar");
      if (b) b.hidden = !0;
    });
    o("qns9AddSave")?.addEventListener("click", () => {
      const nm = (o("qns9NewName")?.value || "").trim(),
        nu = (o("qns9NewNurse")?.value || "").trim();
      if (!nm) {
        A("اكتب اسم العيادة أولاً");
        o("qns9NewName")?.focus();
        return;
      }
      const cid = "custom_" + Date.now().toString(36);
      const item = { id: cid, name: nm, emoji: "🏥", buildings: [], isCustom: !0 };
      t.clinics.push(item);
      s.activeClinics.add(cid);
      const cur = _qnsLoadCustom();
      cur.push({ id: cid, name: nm });
      _qnsSaveCustom(cur);
      if (nu) {
        _qnsNurses[cid] = nu;
        _qnsSaveNurses(_qnsNurses);
      }
      if (o("qns9NewName")) o("qns9NewName").value = "";
      if (o("qns9NewNurse")) o("qns9NewNurse").value = "";
      if (o("qns9AddBar")) o("qns9AddBar").hidden = !0;
      P();
      A(`تمت إضافة "${nm}" وتحديث التوزيع ✓`);
    });
    o("qns9Grid").addEventListener("change", (ev) => {
      const ni = ev.target.closest("[data-qns-nurse]");
      if (!ni) return;
      const cid = ni.getAttribute("data-qns-nurse");
      if (!cid) return;
      _qnsNurses[cid] = ni.value.trim();
      _qnsSaveNurses(_qnsNurses);
    });
    o("qns9Grid").addEventListener("click", (ev) => {
      const dl = ev.target.closest("[data-qns-del]");
      if (!dl) return;
      ev.stopPropagation();
      const cid = dl.getAttribute("data-qns-del");
      const ix = t.clinics.findIndex((x) => x.id === cid && x.isCustom);
      if (ix < 0) return;
      const nm = t.clinics[ix].name;
      t.clinics.splice(ix, 1);
      s.activeClinics.delete(cid);
      delete s.capacities[cid];
      delete _qnsNurses[cid];
      _qnsSaveCustom(_qnsLoadCustom().filter((x) => x.id !== cid));
      _qnsSaveNurses(_qnsNurses);
      if (s.selectedClinicId === cid) s.selectedClinicId = null;
      P();
      A(`تم حذف "${nm}" وإعادة توزيع الحالات ✓`);
    });
    (o("qns9Grid").addEventListener("click", (t) => {
      if (t.target.closest("[data-qns-stop]")) return;
      const n = t.target.closest("[data-qns-card]");
      if (!n) return;
      const e = n.dataset.qnsCard;
      selectClinic(s.selectedClinicId === e ? "" : e);
    }),
      o("qns9Grid").addEventListener("change", (t) => {
        const check = t.target.closest("[data-export-clinic]");
        if (check) {
          const id = check.dataset.exportClinic;
          if (check.checked) omitExport.delete(id);
          else omitExport.add(id);
          return void paintExportCount();
        }
        const n = t.target.closest("[data-qns-active]");
        if (n) {
          const t = n.dataset.qnsActive;
          if (n.checked) s.activeClinics.add(t);
          else {
            s.activeClinics.delete(t);
          }
          return void P();
        }
        const e = t.target.closest("[data-qns-cap]");
        if (e) {
          const t = e.dataset.qnsCap,
            n = String(e.value || "").trim();
          if ("" === n) delete s.capacities[t];
          else {
            const e = parseInt(n, 10);
            Number.isFinite(e) && e >= 0 ? (s.capacities[t] = e) : delete s.capacities[t];
          }
          P();
        }
      }),
      o("qns9ServiceFilter").addEventListener("change", (t) => {
        ((s.serviceFilter = t.target.value || "all"), (s.page = 1), L && N(L));
      }),
      o("qns9Search").addEventListener("input", (t) => {
        ((s.search = t.target.value || ""), (s.page = 1), L && N(L));
      }),
      o("qns9DetailClose").addEventListener("click", () => {
        selectClinic("");
      }),
      o("qns9DetailPager").addEventListener("click", (t) => {
        const n = t.target.closest("[data-qns-page]");
        n && !n.disabled && ((s.page = Number(n.dataset.qnsPage) || 1), L && N(L));
      }),
      document.addEventListener("dashboardTabChanged", () => {
        D();
        if (activeTests()) j();
      }),
      document.addEventListener("visibilitychange", () => {
        if (activeTests()) j();
      }),
      document.addEventListener("click", (t) => {
        t.target.closest("[data-dashboard-tab], [data-nav-tab], .dash-tab") && D();
      }));
    for (const t of [
      "dataUpdated",
      "dashboardRegionChanged",
      "attendanceUpdated",
      "referenceWorkforceUpdated",
      "oncologyReferenceUpdated",
      "elAuthStateChanged",
    ])
      document.addEventListener(t, j);
    return ((s.ready = !0), j(), !0);
  }
  window.__OPM_QNS_V9_API__ = Object.freeze({
    version: "9.2.0",
    computeDistribution: (...args)=>B()?null:v(...args),
    buildAllClinicsXlsx: M,
    open: _,
    close: D,
    refresh: j,
  });
  const H = () => {
    if (R()) return;
    const t = new MutationObserver(() => {
        R() && t.disconnect();
      }),
      n = document.querySelector("main.wrap") || document.body;
    (t.observe(n, { childList: !0, subtree: !0 }), window.addEventListener("pagehide", () => t.disconnect(), { once: !0 }));
  };
  ("loading" === document.readyState ? document.addEventListener("DOMContentLoaded", H, { once: !0 }) : H(),
    (window.OPM_QNS_UI = { open: _, close: D }),
    window.OPMSessionModules.subscribe((event) => {
      if (event.detail?.locked || B()) {
        if (s.scheduled) cancelAnimationFrame(s.scheduled);
        s.scheduled = 0;
        forgetRows();
        s.search = s.selectedClinicId = "";
        s.serviceFilter = "all";
        if (o("qns9Search")) o("qns9Search").value = "";
        if (o("qns9ServiceFilter")) o("qns9ServiceFilter").value = "all";
        o("qns9Grid")?.replaceChildren();
        o("qns27Remaining")?.removeAttribute("open");
        o("analysisWorkspaceShell")?.classList.remove("qns9-open");
        document.body.classList.remove("qns9-page-open");
        s.open=false;
        o("opmQnsV9")?.setAttribute("hidden","");
        o("qns9OpenTrigger")?.remove();
        document.body.classList.remove("qns-page");
      } else {
        H();
        j();
      }
    }));
})();
