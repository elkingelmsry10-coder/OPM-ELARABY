// The same deterministic engine runs in the import worker and private Apps Script.
var OPMTargetEngine = (function () {
  "use strict";
  const columns = [
    "workDay",
    "region",
    "service",
    "target",
    "targetAt",
    "attendance",
    "attendanceAt",
    "attendanceStatus",
    "targetStatus",
    "sourceStatus",
    "lastCheckedAt",
    "sourceVersion",
  ];
  const sites = ["QUSN", "BNHA", "QLUP"],
    services = ["survey", "lab", "fit", "psa", "periodic"];
  const headings = {
    OPM_المستهدفات_اليومية: columns,
    OPM_التغطية: ["fromDay", "toDay", "service", "attendanceComplete"],
    OPM_الاستحقاق: ["fromDay", "toDay", "sap", "region", "service"],
    SAP_حضور_2026_أرشيف: [
      "Personnel Number",
      "Log.date",
      "Time",
      "TET",
      "Origin Indicator of PDC Messag",
      "TID",
    ],
    OPM_أجهزة_البصمة: ["TID", "region"],
  };
  const trim = (v) =>
    String(v == null ? "" : v)
      .replace(/[\u200e\u200f\u061c]/g, "")
      .replace(/[٠-٩۰-۹]/g, (c) => String(c.charCodeAt(0) % 16))
      .trim();
  const code = (v) => trim(v).toUpperCase();
  const id = (v) => trim(v).replace(/^'/, "").replace(/\.0+$/, "").replace(/^0+/, "");
  function fail(msg) {
    throw Error(msg);
  }
  function day(v) {
    let t = trim(v);
    if (/^\d{5}(?:\.\d+)?$/.test(t))
      t = new Date(Date.UTC(1899, 11, 30) + Math.floor(+t) * 86400000).toISOString().slice(0, 10);
    let m = t.match(/^(\d{1,4})[.\-\/](\d{1,2})[.\-\/](\d{1,4})(?:$|[ T])/);
    if (!m) return "";
    const a = m[1].length === 4 ? [m[1], m[2], m[3]] : [m[3], m[2], m[1]],
      d = a.map((x) => x.padStart(2, "0")).join("-");
    return +a[0] === 2026 && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d
      ? d
      : "";
  }
  function clock(v) {
    if (typeof v === "number" && v >= 0 && v < 1) return Math.round(v * 86400);
    const m = trim(v).match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(ص|م|[ap]m)?$/i);
    if (!m || +m[2] > 59 || +(m[3] || 0) > 59 || +m[1] > 23 || (m[4] && (+m[1] < 1 || +m[1] > 12))) return -1;
    return (
      (m[4] ? (+m[1] % 12) + (/^(م|pm)$/i.test(m[4]) ? 12 : 0) : +m[1]) * 3600 + 60 * +m[2] + +(m[3] || 0)
    );
  }
  function span(a, b) {
    a = day(a);
    b = day(b);
    if (!a || !b || b < a) fail("راجع تاريخ البداية والنهاية في ٢٠٢٦.");
    const list = [];
    for (let t = Date.parse(a); t <= Date.parse(b); t += 86400000)
      list.push(new Date(t).toISOString().slice(0, 10));
    return list;
  }
  function site(v) {
    const s = code(v);
    return (
      {
        قويسنا: "QUSN",
        بنها: "BNHA",
        قليوب: "QLUP",
        بنها_قليوب: "BNQL",
        "بنها وقليوب": "BNQL",
        أخرى: "OTHER",
      }[s] || s
    );
  }
  function service(v) {
    const s = trim(v).toLowerCase();
    return (
      {
        استبيان: "survey",
        استبيانات: "survey",
        الاستبيانات: "survey",
        تحاليل: "lab",
        التحاليل: "lab",
        دوري: "periodic",
        الدوري: "periodic",
      }[s] || s
    );
  }
  const ident = (r) => r.slice(0, 3).join("|");
  const isCount = (v) => /^\d+$/.test(trim(v)) && +trim(v) <= 10000000;
  function record(r) {
    const d = day(r[0]),
      b = site(r[1]),
      k = service(r[2]),
      a = trim(r[3]),
      h = trim(r[5]),
      status = trim(r[8]);
    if (
      !d ||
      ![...sites, "BNQL"].includes(b) ||
      !services.includes(k) ||
      !isCount(a) ||
      (h && !isCount(h)) ||
      !["opening", "first", "reconstructed"].includes(status)
    )
      fail("صف مستهدف غير صالح. راجع التاريخ والمنطقة والخدمة والعدد ونوع الرصيد.");
    const times = [4, 6, 10].map((i) => trim(r[i]));
    if (times.some((t) => t && !/^[0-9:T .Z+/-]{1,32}$/.test(t))) fail("راجع توقيت الرصيد والحضور.");
    if (status === "first" && !times[0]) fail("يلزم وقت القراءة الأولى.");
    if (k === "periodic" && h && +h > +a) fail("حضور الدوري يتجاوز مستهدف المنطقة.");
    return [
      d,
      b,
      k,
      +a,
      times[0],
      h && trim(r[11]) === "am1" ? +h : null,
      times[1],
      h && trim(r[11]) === "am1" ? "verified" : "missing",
      status,
      trim(r[9]) === "live" ? "live" : "archive",
      times[2],
      "am1",
    ];
  }
  function verify(map) {
    for (const row of map.values()) {
      const [d, b, k] = row;
      if (b === "BNQL") {
        const l = map.get(d + "|BNHA|" + k),
          r = map.get(d + "|QLUP|" + k);
        if (
          l &&
          r &&
          row[8] !== "first" &&
          (l[3] + r[3] !== row[3] ||
            (row[5] != null && l[5] != null && r[5] != null && l[5] + r[5] !== row[5]))
        )
          fail("إجمالي بنها وقليوب لا يطابق التقسيم في " + d);
      }
      if (k === "lab") {
        for (const field of [3, 5]) {
          const fit = map.get(d + "|" + b + "|fit"),
            psa = map.get(d + "|" + b + "|psa");
          if (
            row[field] != null &&
            fit &&
            psa &&
            fit[field] != null &&
            psa[field] != null &&
            (row[field] < Math.max(fit[field], psa[field]) || row[field] > fit[field] + psa[field])
          )
            fail("إجمالي الأفراد لا يطابق تفاصيل التحاليل في " + d);
        }
      }
    }
    return map;
  }
  function put(map, row) {
    const r = record(row),
      key = ident(r),
      old = map.get(key);
    if (old && (old[3] !== r[3] || old[5] !== r[5] || old[8] !== r[8]))
      fail("رصيدان مختلفان لنفس اليوم والمنطقة والخدمة · " + key);
    map.set(key, r);
  }
  function rowsToMap(rows) {
    const m = new Map();
    for (const r of rows) put(m, r);
    return verify(m);
  }
  function combine(map, d, region, town, k) {
    const keys =
      region === "قويسنا"
        ? ["QUSN"]
        : town
          ? [town === "banha" ? "BNHA" : "QLUP"]
          : map.has([d, "BNQL", k].join("|"))
            ? ["BNQL"]
            : ["BNHA", "QLUP"];
    const rows = keys.map((b) => map.get([d, b, k].join("|")));
    const valid = rows.every(Boolean);
    const modes = valid ? [...new Set(rows.map((r) => r[8]))] : [];
    return {
      target: valid ? rows.reduce((s, r) => s + r[3], 0) : null,
      attendance: valid && rows.every((r) => r[5] != null) ? rows.reduce((s, r) => s + r[5], 0) : null,
      rows: rows.filter(Boolean),
      mode: modes.length === 1 ? modes[0] : modes.length ? "mixed" : "missing",
    };
  }
  function make() {
    const covered = new Map(),
      ranges = [],
      devices = new Map(),
      totals = new Map(),
      punches = new Map(),
      bad = new Set();
    let invalid = 0,
      accepted = 0;
    function read(name, v) {
      if (v.every((x) => !trim(x))) return;
      if (name === "OPM_المستهدفات_اليومية") {
        put(totals, v);
        return;
      }
      if (name === "OPM_أجهزة_البصمة") {
        const key = code(v[0]),
          b = site(v[1]);
        if (!key || ![...sites, "OTHER"].includes(b) || (devices.has(key) && devices.get(key) !== b))
          fail("راجع ربط أجهزة البصمة.");
        devices.set(key, b);
        return;
      }
      if (name === "OPM_التغطية") {
        const k = service(v[2]),
          att = code(v[3]);
        if (!["survey", "lab", "periodic"].includes(k) || !["", "0", "1", "نعم", "لا"].includes(att))
          fail("راجع الخدمة واكتمال الحضور في تابة التغطية.");
        for (const d of span(v[0], v[1])) {
          const key = d + "|" + k,
            value = att === "1" || att === "نعم";
          if (covered.has(key) && covered.get(key) !== value) fail("الفترة مكررة بحالتي حضور مختلفتين.");
          covered.set(key, value);
        }
        return;
      }
      if (name === "OPM_الاستحقاق") {
        const s = id(v[2]),
          b = site(v[3]),
          k = service(v[4]),
          a = day(v[0]),
          z = day(v[1]);
        if (
          !a ||
          !z ||
          a > z ||
          !/^\d{1,16}$/.test(s) ||
          ![...sites, "OTHER"].includes(b) ||
          !["survey", "fit", "psa", "periodic"].includes(k)
        )
          fail("راجع فترات الاستحقاق والموقع ورقم SAP والخدمة.");
        ranges.push([a, z, s, b, k]);
        return;
      }
      if (name === "SAP_حضور_2026_أرشيف") {
        const d = day(v[1]),
          s = id(v[0]),
          op = code(v[3]);
        if (!d) fail("تاريخ حركة SAP غير صالح. ارفع أيام ٢٠٢٦ فقط.");
        if (!op) {
          invalid++;
          bad.add(d);
          return;
        }
        if (op !== "P10") return;
        const sec = clock(v[2]),
          tid = code(v[5]);
        if (sec >= 0 && (sec < 23400 || sec > 36000)) return;
        if (sec < 0 || !tid || !/^\d{1,16}$/.test(s)) {
          invalid++;
          bad.add(d);
          return;
        }

        if (!punches.has(d)) punches.set(d, new Map());
        const m = punches.get(d),
          old = m.get(s);
        if (!old || sec > old.sec) m.set(s, { sec, tids: [tid] });
        else if (sec === old.sec && !old.tids.includes(tid)) old.tids.push(tid);
        accepted++;
      }
    }
    function finish(allowSwipes = false) {
      const attendance = new Map();
      const active = new Map(),
        edits = new Map(),
        days = [...covered.keys()].map((x) => x.slice(0, 10)).sort();
      for (const [a, z, s, b, k] of ranges)
        for (const [d, inc] of [
          [a, 1],
          [new Date(Date.parse(z) + 86400000).toISOString().slice(0, 10), -1],
        ]) {
          if (!edits.has(d)) edits.set(d, []);
          edits.get(d).push([s, b, k, inc]);
        }
      if (ranges.length && !covered.size) fail("حدّد فترات القوائم المكتملة في تابة التغطية.");
      if (covered.size && !ranges.length) fail("لم تصل قوائم الاستحقاق. لن تُحسب أرصدة صفرية.");
      const servicesPresent = new Set(ranges.map((r) => (["fit", "psa"].includes(r[4]) ? "lab" : r[4])));
      for (const key of covered.keys())
        if (!servicesPresent.has(key.split("|")[1])) fail("خدمة في التغطية بدون أي قائمة استحقاق.");
      const missingDevices = new Set();
      for (const d of [...new Set([...days, ...edits.keys(), ...punches.keys()])].sort()) {
        for (const [s, b, k, inc] of edits.get(d) || []) {
          const key = s + "|" + k + "|" + b,
            n = (active.get(key) || 0) + inc;
          if (n) active.set(key, n);
          else active.delete(key);
        }
        if (!days.includes(d) && !punches.has(d)) continue;
        const present = new Map();
        for (const [s, p] of punches.get(d) || []) {
          const found = new Set(
            p.tids.map((t) => {
              if (devices.has(t)) return devices.get(t);
              const codes = sites.filter((b) => new RegExp("(^|[^A-Z])" + b + "([^A-Z]|$)").test(t));
              if (codes.length === 1) return codes[0];
              if (site(t) === "OTHER" || sites.includes(site(t))) return site(t);
              missingDevices.add(t);
              return "";
            }),
          );
          if (found.size !== 1 || found.has("")) {
            bad.add(d);
            invalid++;
            continue;
          }
          present.set(s, [...found][0]);
        }
        if (!bad.has(d) && present.size) attendance.set(d, present);
        if (!days.includes(d)) continue;
        const counts = new Map(),
          seen = new Map();
        for (const k of services) {
          const family = ["fit", "psa"].includes(k) ? "lab" : k;
          if (!covered.has(d + "|" + family)) continue;
          const ok = family !== "survey" && covered.get(d + "|" + family) && !bad.has(d) && present.size > 0;
          for (const b of sites)
            counts.set(k + "|" + b, [
              d,
              b,
              k,
              0,
              "00:00",
              ok ? 0 : null,
              "",
              ok ? "verified" : "missing",
              "reconstructed",
              "archive",
              "",
              "am1",
            ]);
        }
        function add(s, b, k) {
          const key = s + "|" + k;
          if (seen.has(key)) {
            if (seen.get(key) !== b) fail("موقعان مختلفان لنفس الاستحقاق في " + d);
            return;
          }
          seen.set(key, b);
          const at = counts.get(k + "|" + b);
          if (at) at[3]++;
          const stamp = present.get(s);
          if (!stamp) return;
          const dest = counts.get(k + "|" + (k === "periodic" ? b : stamp));
          if (dest && dest[5] != null) dest[5]++;
        }
        for (const key of active.keys()) {
          const [s, k, b] = key.split("|");
          add(s, b, k);
          if (k === "fit" || k === "psa") add(s, b, "lab");
        }
        for (const r of counts.values()) put(totals, r);
      }
      if (!totals.size && !allowSwipes)
        fail("الحضور وحده لا يحدد الاستحقاق. أرفق قوائم الاستحقاق والتغطية أو الأرصدة اليومية.");
      verify(totals);
      return { attendance, rows: [...totals.values()], invalid, accepted, unknown: missingDevices.size };
    }
    return { read, finish };
  }
  return {
    make,
    record,
    combine,
    rowsToMap,
    ident,
    day,
    span,
    columns,
    headings,
    sites,
    services,
    site,
    code,
  };
})();
