// Numbers are reconciled by work day and service area. No patient records leave this layer.
(() => {
  "use strict";
  const Q = "قويسنا",
    B = "بنها_قليوب",
    areas = [Q, B];
  const labels = { [Q]: Q, [B]: "بنها وقليوب" };
  const measures = [
    ["survey", "الاستبيانات المنفذة", "استبيانات جديدة من العمود F في المبادرات", "master", "initiative"],
    ["fit", "استلام عينة FIT", "تسجيل المعمل مقابل الاستلام المؤكد في العمود H", "lab", "lab"],
    ["psa", "سحب عينة PSA", "تسجيل المعمل مقابل سحب العينة في العمود I", "lab", "lab"],
    ["periodic", "حجز دوري", "P1 + P2 من العمودين G وH", "periodic", "periodic"],
    ["repeat", "التردد", "Consulation من العمود J", "periodic", "periodic"],
    ["initiative", "حجز المبادرة", "مبادرة الأمراض المزمنة من العمود M", "initiative", "initiative"],
    ["combined", "الدوري والتردد", "حجز دوري + التردد، دون السمعيات", "periodic", "periodic"],
  ];
  const fields = ["survey", "fit", "psa", "p1", "p2", "periodic", "repeat", "combined", "initiative"];
  const blank = () => Object.fromEntries(fields.map((k) => [k, 0]));
  const clean = (v) =>
    String(v ?? "")
      .normalize("NFKC")
      .toLowerCase()
      .replace(/[\u200b-\u200f\u061c\u064b-\u065f\ufeffـ]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي")
      .replace(/\s+/g, " ")
      .trim();
  const aliases = new Map(
    Object.entries({
      ثناء: "رامي",
      علا: "هشام",
      rami: "رامي",
      ramy: "رامي",
      hesham: "هشام",
      hisham: "هشام",
      esraa: "اسراء",
      israa: "اسراء",
      samar: "سمر",
      seham: "سهام",
      siham: "سهام",
      akram: "اكرم",
      fotouh: "فتوح",
      fotoh: "فتوح",
      neveen: "نيفين",
      nevin: "نيفين",
      abeer: "عبير",
      feryal: "فريال",
      ferial: "فريال",
    }),
  );
  const loc = (value) => {
    const name = clean(value);
    if (/^(قويسنا|قويسنه|quesna|qwisna)$/.test(name)) return [Q, ""];
    if (/^(بنها|banha|benha)$/.test(name)) return [B, "banha"];
    if (/^(قليوب|قاليوب|qalyoub|qalyub)$/.test(name)) return [B, "qalyoub"];
    return ["unknown", ""];
  };
  function lookup(people) {
    const index = new Map();
    for (const person of people) {
      const name = clean(person.name);
      for (const key of [name, name.split(" ")[0], String(person.id)]) {
        index.set(key, index.has(key) && index.get(key) !== person.id ? null : person.id);
      }
    }
    return (actor) => {
      const raw = clean(actor)
        .replace(/(^|\s)(?:م|ا|تمريض)\s*[./:]\s*/g, "$1")
        .trim();
      const parts = raw.split(/\s*[,،؛;&+\/\n]\s*|\s+و\s*/u).filter(Boolean);
      const ids = new Set();
      let outside = !parts.length;
      for (const part of parts) {
        const name = aliases.get(part) || part;
        const id = index.get(name);
        if (id) ids.add(id);
        else outside = true;
      }
      return { ids: [...ids], shared: parts.length > 1 && (ids.size > 1 || outside), outside };
    };
  }
  // Compatibility for the original gateway. It has no area column or December coverage.
  function adapt(source, raw, roster) {
    const nurses = roster.filter((p) => p.role === "nurse" && [Q, "بنها"].includes(p.site));
    const resolve = lookup(nurses);
    const sites = new Map(nurses.map((p) => [p.id, p.site]));
    const rows = raw.map(({ c }) => {
      if (c?.length !== (source === "periodic" ? 9 : 5)) throw Error("columns");
      const v = c.map((cell) => cell?.v ?? "");
      const actor = v[source === "periodic" ? 2 : 1];
      const places = new Set(resolve(actor).ids.map((id) => sites.get(id)));
      const area = places.size === 1 ? [...places][0] : "";
      return [v[0], area, actor, ...(source === "periodic" ? [v[3], v[4], v[6], v[8]] : [v[2], v[4]])];
    });
    return {
      source,
      nurses,
      rows,
      status: "ok",
      schema: "opm-daily-v1",
      through: "2026-11-30",
      homeOnly: true,
      gw: { rows: rows.length },
    };
  }
  // A private, session-only extract may fill the missing contracts on older servers.
  const loginAreas = [
    [Q, ""],
    [Q, ""],
    [B, "banha"],
    [B, "qalyoub"],
  ];
  function readExtract(data) {
    const fail = () => {
      throw Error("invalid extract");
    };
    const validDate = (d) =>
      typeof d === "string" &&
      /^2026-\d\d-\d\d$/.test(d) &&
      Number.isFinite(Date.parse(d)) &&
      new Date(d).toISOString().slice(0, 10) === d;
    if (
      data?.format !== "opm-reconciliation-1" ||
      !validDate(data.through) ||
      !Array.isArray(data.people) ||
      data.people.length !== 2
    )
      fail();
    const nurses = [];
    data.people.forEach((names, index) => {
      if (!Array.isArray(names) || names.length !== (index ? 5 : 6)) fail();
      for (const name of names) {
        if (typeof name !== "string" || !/^[\p{L} ]{2,50}$/u.test(name)) fail();
        nurses.push({ id: "n" + nurses.length, name, role: "nurse", site: index ? "بنها" : Q });
      }
    });
    if (new Set(nurses.map((p) => clean(p.name))).size !== nurses.length) fail();
    const result = { through: data.through };
    for (const source of ["periodic", "initiative", "bookings"]) {
      const rows = data[source],
        isBooking = source === "bookings";
      const seen = new Set();
      if (!Array.isArray(rows) || !rows.length || rows.length > (isBooking ? 365 : 15000)) fail();
      for (const row of rows) {
        if (
          !Array.isArray(row) ||
          row.length !== (isBooking ? 10 : source === "periodic" ? 7 : 5) ||
          !validDate(row[0]) ||
          row[0] > data.through ||
          !row.slice(isBooking ? 1 : 3).every((v) => Number.isSafeInteger(v) && v >= 0 && v <= 100000)
        )
          fail();
        if (isBooking) {
          if (seen.has(row[0])) fail();
          seen.add(row[0]);
        } else if (loc(row[1])[0] === "unknown" || typeof row[2] !== "string" || row[2].length > 60) fail();
      }
      result[source] = isBooking ? rows : { source, rows, nurses, through: data.through, extract: true };
    }
    return result;
  }
  function qty(value) {
    const text = clean(value)
      .replace(/[٠-٩۰-۹]/g, (c) => String(c.charCodeAt(0) % 16))
      .replace(/[٬,\s]/g, "");
    return !text ? 0 : /^\d+$/.test(text) && Number.isSafeInteger(Number(text)) ? Number(text) : null;
  }
  function increase(obj, k, n) {
    obj[k] += n;
    if (k === "p1" || k === "p2") obj.periodic += n;
    if (["p1", "p2", "periodic", "repeat"].includes(k)) obj.combined += n;
  }
  function latest(facts, team, scope, town, today) {
    const regions = scope === "all" ? areas : [scope];
    let last = "";
    const consider = (region, date) => {
      if (
        regions.includes(region) &&
        date >= "2026-01-01" &&
        date <= today &&
        date <= "2026-12-31" &&
        date > last
      )
        last = date;
    };
    for (const event of facts.events) {
      if (
        (event.kind === "periodicBooking" || event.kind === "repeat") &&
        (team.sap || facts.input.sources?.periodic?.byUser === false)
      )
        continue;
      if (["surveys", "lab", "periodicBooking", "repeat", "initiativeBooking"].includes(event.kind))
        consider(event.region, event.date);
    }
    for (const row of facts.input.snapshot?.audit || []) {
      if (row.date <= last || (row.fitStage !== "done" && row.psaStage !== "drawn")) continue;
      const region = facts.resolveExcelRow(row);
      if (region.town) consider(region.region, row.date);
    }
    const match = lookup(team.periodic?.nurses || team.initiative?.nurses || []);
    for (const [date, ...v] of team.sap?.rows || [])
      loginAreas.forEach(([region, city], i) => {
        if ((!town || region !== B || town === city) && (v[i * 2] || v[i * 2 + 1])) consider(region, date);
      });
    for (const sheet of [team.periodic, team.initiative].filter(Boolean))
      for (const [date, place, actor, a, b, c] of sheet.rows) {
        if (date <= last || !(qty(a) || qty(b) || qty(c)) || !match(actor).ids.length) continue;
        const [region, city] = loc(place);
        if (!town || region !== B || city === town) consider(region, date);
      }
    return last;
  }
  function build({
    facts,
    lab,
    team,
    ready,
    from,
    to,
    scope,
    town,
    labFields,
    archive = new Map(),
    audit = facts.input.snapshot?.audit,
  }) {
    const people = (team.periodic?.nurses || team.initiative?.nurses || team.roster?.nurses || []).filter(
      (p) => p.role === "nurse" && [Q, "بنها"].includes(p.site),
    );
    const resolve = lookup(people),
      days = new Map(),
      warnings = [];
    const regions = scope === "all" ? areas : [scope];
    const inRange = (d) => d && d >= from && d <= to;
    const allowed = (area, city) => regions.includes(area) && (!town || area !== B || town === city);
    const available = {
      periodic: !!team.periodic,
      initiative: !!team.initiative,
      lab: !!audit && !!people.length,
    };
    function bucket(date, region) {
      if (!days.has(date)) days.set(date, new Map());
      const day = days.get(date);
      if (!day.has(region))
        day.set(region, {
          date,
          region,
          actual: blank(),
          moh: { fit: 0, psa: 0, inferred: { fit: 0, psa: 0 } },
          counts: blank(),
          shared: blank(),
          outside: blank(),
          people: new Map(),
          invalid: new Set(),
        });
      return day.get(region);
    }
    function note(date, region, text) {
      warnings.push({ date, region, text });
    }
    function post(b, actor, values) {
      const { ids, shared, outside } = resolve(actor);
      for (const [key, n] of Object.entries(values)) {
        if (n === null) {
          b.invalid.add(key);
          if (["p1", "p2"].includes(key)) b.invalid.add("periodic");
          if (["p1", "p2", "repeat"].includes(key)) b.invalid.add("combined");
          note(b.date, b.region, "عدد غير صالح في سجل الفريق");
          continue;
        }
        if (!n) continue;
        if (!ids.length) {
          increase(b.outside, key, n);
          continue;
        }
        increase(b.counts, key, n);
        if (shared) increase(b.shared, key, n);
        for (const id of ids) {
          if (!b.people.has(id)) b.people.set(id, { solo: blank(), joint: blank(), external: false });
          const person = b.people.get(id);
          increase(shared ? person.joint : person.solo, key, n);
          if (shared && outside) person.external = true;
        }
      }
    }
    for (const source of ["periodic", "initiative"]) {
      for (const [date, place, actor, a, b, c, total] of team[source]?.rows || []) {
        if (!inRange(date)) continue;
        const [region, city] = loc(place);
        if (!allowed(region, city)) {
          if (region === "unknown" && resolve(actor).ids.length)
            note(date, region, "سجل تمريض بدون منطقة معروفة");
          continue;
        }
        const day = bucket(date, region);
        if (source === "periodic") {
          const p1 = qty(a),
            p2 = qty(b),
            repeat = qty(c);
          post(day, actor, { p1, p2, repeat });
          if (clean(total) && ![p1, p2, repeat].includes(null) && qty(total) !== p1 + p2 + repeat)
            note(date, region, "إجمالي L مختلف عن مجموع P1 وP2 والتردد. استُخدم مجموع البنود.");
        } else post(day, actor, { survey: qty(a), initiative: qty(b) });
      }
    }
    // The regional ledger uses one unique worker per service and day, including repeated visits on separate days.
    const eventKeys = new Set();
    let unknown = 0;
    const kinds = new Map([
      ["surveys", "survey"],
      ["periodicBooking", "periodic"],
      ["repeat", "repeat"],
      ["initiativeBooking", "initiative"],
    ]);
    for (const { kind, region, date, key, type, inferred } of facts.events) {
      if (kind === "lab" && inRange(date) && regions.includes(region) && ["FIT", "PSA"].includes(type)) {
        const identity = [date, region, kind, type, key].join("|");
        if (!eventKeys.has(identity)) {
          eventKeys.add(identity);
          const source = bucket(date, region).moh;
          source[type.toLowerCase()]++;
          if (inferred) source.inferred[type.toLowerCase()]++;
        }
        continue;
      }
      const metric = kinds.get(kind);
      if (!metric || !inRange(date)) continue;
      if (
        (team.sap || facts.input.sources?.periodic?.byUser === false) &&
        (metric === "periodic" || metric === "repeat")
      )
        continue;
      if (region === "unknown" && ["periodic", "repeat"].includes(metric)) unknown++;
      if (!regions.includes(region)) continue;
      const id = [date, region, kind, key].join("|");
      if (eventKeys.has(id)) continue;
      eventKeys.add(id);
      increase(bucket(date, region).actual, metric, 1);
    }
    for (const [date, ...v] of team.sap?.rows || []) {
      if (!inRange(date)) continue;
      unknown += v[8];
      loginAreas.forEach(([region, city], i) => {
        if (!allowed(region, city) || !(v[2 * i] || v[2 * i + 1])) return;
        const target = bucket(date, region);
        increase(target.actual, "periodic", v[2 * i]);
        increase(target.actual, "repeat", v[2 * i + 1]);
      });
    }
    const identity = (r, d, k) =>
      [d, k, window.__opmNormalizeId(r.sap), window.__opmNormalizeId(r.nid)].join("|");
    const ours = new Set();
    for (const item of lab || []) {
      const row = item.excel;
      if (!row) continue;
      const d = row.doneDate || row.date;
      if (!inRange(d)) continue;
      const location = facts.resolveExcelRow(row);
      if (!location.town || !regions.includes(location.region)) continue;
      const metric = row.type === "FIT" ? "fit" : "psa";
      const id = location.region + "|" + identity(row, d, metric);
      if (ours.has(id)) continue;
      ours.add(id);
      increase(bucket(d, location.region).actual, metric, 1);
    }
    // Read the officer from the original Excel_Sync row. Tube hand-out is excluded.
    const samples = new Map();
    for (const row of audit || []) {
      if (!inRange(row.date)) continue;
      const area = facts.resolveExcelRow(row);
      if (!area.town || !regions.includes(area.region)) continue;
      for (const [key, test] of [
        ["fit", clean(row.tubeValue) === "نعم"],
        ["psa", clean(row.psaValue) === "تم سحب العينه"],
      ]) {
        if (!test) continue;
        const id = area.region + "|" + identity(row, row.date, key);
        const actor = resolve(row.clinicOfficer);
        const signature = [...actor.ids].sort().join(",") + "|" + actor.shared;
        const prev = samples.get(id);
        if (!prev)
          samples.set(id, { key, day: bucket(row.date, area.region), actor: row.clinicOfficer, signature });
        else if (prev.signature !== signature) prev.conflict = true;
      }
    }
    for (const sample of samples.values()) {
      const { key, day, actor, conflict } = sample;
      if (conflict) note(day.date, day.region, "تعارض في اسم مسؤول عينة مكررة");
      post(day, conflict ? "" : actor, { [key]: 1 });
    }
    if (Object.values(team).some((t) => t.through && to > t.through))
      for (const region of regions) bucket(to, region);
    for (const source of Object.values(team))
      if (source.through && from <= source.through && source.through < to)
        for (const region of regions) bucket(source.through, region);
    for (const [d, site] of archive.values()) {
      const region = site === "QUSN" ? Q : B;
      if (
        inRange(d) &&
        regions.includes(region) &&
        (!town || region === Q || site === (town === "banha" ? "BNHA" : "QLUP"))
      )
        bucket(d, region);
    }
    if (!days.size) for (const region of regions) bucket(to, region);
    const dates = [...days.keys()].sort().reverse();
    const ledger = dates.flatMap((date) => regions.map((region) => bucket(date, region)));
    function value(row, key, side) {
      const meta = measures.find((m) => m[0] === key);
      if (side === "actual") {
        if (["fit", "psa"].includes(key))
          return ready.lab &&
            Array.isArray(facts.input.snapshot?.labs) &&
            facts.input.snapshot?.info?.lab?.loaded !== false
            ? row.moh[key]
            : null;
        if (meta?.[3] === "periodic" && team.sap)
          return row.date <= team.sap.through ? row.actual[key] : null;
        if (meta?.[3] === "periodic" && facts.input.sources?.periodic?.byUser === false) return null;
        return ready[meta?.[3]] ? row.actual[key] : null;
      }
      const source = meta?.[4] || "periodic";
      if (!available[source] || row.invalid.has(key)) return null;
      if (
        (team[source]?.through && row.date > team[source].through) ||
        (town && row.region === B && team[source]?.homeOnly)
      )
        return null;
      if (
        meta?.[4] === "lab" &&
        labFields &&
        (!labFields.clinicOfficer || !labFields[key === "fit" ? "tube" : "psa"])
      )
        return null;
      return row[side][key];
    }
    function total(group, key, side) {
      let sum = 0;
      for (const row of group) {
        const v = value(row, key, side);
        if (v === null) return null;
        sum += v;
      }
      return sum;
    }
    // Keep each subtotal on its own verified coverage. Never subtract unlike scopes.
    function coverage(group, key, side) {
      let sum = 0,
        count = 0,
        first = "",
        last = "";
      for (const row of group) {
        const v = value(row, key, side);
        if (v === null) continue;
        sum += v;
        count++;
        if (!first || first > row.date) first = row.date;
        if (!last || last < row.date) last = row.date;
      }
      return { value: count ? sum : null, partial: count > 0 && count < group.length, first, last, count };
    }
    function comparison(group) {
      return measures.map(([key, title, hint]) => {
        const a = coverage(group, key, "actual"),
          l = coverage(group, key, "counts");
        const actual = a.value,
          logged = l.value;
        return {
          key,
          title,
          hint,
          actual,
          logged,
          a,
          l,
          partial: a.partial || l.partial,
          diff: a.partial || l.partial || actual === null || logged === null ? null : actual - logged,
          outside: total(group, key, "outside"),
          shared: total(group, key, "shared"),
        };
      });
    }
    function individuals(date) {
      const rows = [...days.get(date).values()];
      const result = [];
      for (const person of people) {
        const home = person.site === Q ? Q : B;
        const worked = rows.filter((r) => r.people.has(person.id));
        const target = worked.length ? worked : rows.filter((r) => r.region === home);
        for (const r of target) {
          const activity = r.people.get(person.id);
          const values = {};
          for (const key of fields)
            values[key] =
              value(r, key, "counts") === null ? null : [activity?.solo[key] || 0, activity?.joint[key] || 0];
          result.push({ person, values, region: r.region, external: activity?.external, active: !!activity });
        }
      }
      return result.sort(
        (a, b) => Number(b.active) - Number(a.active) || a.person.name.localeCompare(b.person.name, "ar"),
      );
    }
    return {
      dates,
      days,
      ledger,
      comparison,
      individuals,
      people,
      unknown,
      warnings,
      available,
      regions,
      total,
      coverage,
      team,
      ready,
      labFields,
      archive,
      labReady: !!(
        ready.lab &&
        Array.isArray(facts.input.snapshot?.labs) &&
        facts.input.snapshot?.info?.lab?.loaded !== false
      ),
      bookings: facts.input.sources?.periodic?.bookings,
      legacyBookings: facts.input.sources?.periodic?.byUser === false && !team.sap,
    };
  }
  window.OPMDailyModel = Object.freeze({
    build,
    latest,
    adapt,
    readExtract,
    labels,
    fields,
    measures,
    areas,
  });
})();
