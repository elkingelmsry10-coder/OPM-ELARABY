// One attribution per SAP number, protocol and day. Never infer a booker from a worker's location.
(() => {
  "use strict";
  const Q = "قويسنا",
    B = "بنها_قليوب";
  const accounts = new Map([
    ["AMABDE33", [B, "banha", "بنها"]],
    ["AHUSSI10", [B, "qalyoub", "قليوب"]],
    ["WAAHM63", [Q, "", Q]],
    ["ARAHMA01", [Q, "", Q]],
  ]);
  const unknown = ["unknown", "", "غير منسوب"];
  function record(index, sap, date, protocol, user) {
    if (!date || !sap || !["periodic", "repeat"].includes(protocol)) return;
    const key = [sap, date, protocol].join("|");
    const login = String(user ?? "")
      .normalize("NFKC")
      .replace(/[\u200e\u200f\u200b\ufeff]/g, "")
      .trim()
      .toUpperCase();
    const [region, town, label] = accounts.get(login) || unknown;
    const prev = index.get(key);
    if (!prev) {
      index.set(key, { sap, date, protocol, region, town, label, users: new Set([login || "بدون مستخدم"]) });
    } else {
      prev.users.add(login || "بدون مستخدم");
      if (prev.region !== region || prev.town !== town) {
        prev.region = "unknown";
        prev.town = "";
        prev.label = "تعارض مناطق";
      }
    }
  }
  function town() {
    return window.__singleTown?.() ? window.__banhaQalyoubSubFilter : "";
  }
  function matches(item, scope, filter = town()) {
    return (
      (scope === "all" || scope === item.region) && (!filter || item.region !== B || item.town === filter)
    );
  }
  const cache = new WeakMap();
  function period(source, from, to) {
    const scope = window.__dashboardRegion || "all";
    const filter = town();
    const key = [scope, filter, from, to].join("|");
    const old = cache.get(source);
    if (old?.key === key) return old;
    const data = { key, periodic: new Map(), repeat: new Map(), unknown: 0 };
    for (const row of source.bookings?.values() || []) {
      if (row.date < from || row.date > to) continue;
      if (row.region === "unknown") data.unknown++;
      if (!matches(row, scope, filter)) continue;
      const map = data[row.protocol];
      if (!map.has(row.sap)) map.set(row.sap, new Set());
      map.get(row.sap).add(row.label + " · " + [...row.users].join(" / "));
    }
    cache.set(source, data);
    return data;
  }
  // Reuse the card's per-person sets. In a range, never double-credit a person
  // who was seen by multiple accounts under the same protocol.
  function breakdown(data, eligible) {
    const groups = new Map();
    const scope = window.__dashboardRegion || "all";
    function get(label) {
      if (!groups.has(label)) groups.set(label, { label, periodic: 0, repeat: 0 });
      return groups.get(label);
    }
    for (const [login, [region, city, name]] of accounts) {
      if (matches({ region, town: city }, scope)) get(name + " · " + login);
    }
    for (const type of ["periodic", "repeat"]) {
      for (const [sap, names] of data[type]) {
        if (!eligible.has(sap)) continue;
        const name = names.size === 1 ? [...names][0] : "أكثر من مستخدم خلال الفترة";
        const label = /^(غير منسوب|تعارض مناطق)/.test(name) ? "غير منسوب أو متعارض" : name;
        get(label)[type]++;
      }
    }
    return [...groups.values()];
  }
  function describe(state, sap) {
    if (!state.bookingType || !sap) return "";
    const index = period(state.sources.periodic, state.bookingDate, state.bookingDateTo || state.bookingDate);
    const types = state.bookingType === "all" ? ["periodic", "repeat"] : [state.bookingType];
    return [...new Set(types.flatMap((t) => [...(index[t]?.get?.(sap) || [])]))].join("، ");
  }
  window.OPMBookings = Object.freeze({ record, period, matches, describe, breakdown });
})();
