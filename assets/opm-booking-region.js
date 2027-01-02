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

// This projection has no patient identifiers. Count each normalised SAP only
// once per Cairo performance date. The two protocols form a bit mask.
// Keep regional splits separate from the boundary of the combined population.
function clinicPeopleByDay_(){
  const Q="قويسنا", B="بنها_قليوب", H="بنها", L="قليوب";
  const inside=new Set([Q,H,L]), dates=new Map(), excluded=new Map(), raw=new Map();
  const invalidDays=new Set();
  let badDates=0;
  function at(day,area){
    const k=day+"|"+area;
    if(!dates.has(k))dates.set(k,{day,area,periodic:0,repeat:0,hasBookings:false,invalid:[],split:[0,0,0],conflicts:0});
    return dates.get(k);
  }
  function add(day,sap,area,kind){
    if(kind!=="periodic"&&kind!=="repeat")return;
    if(!day){if(inside.has(area))badDates++;return;}
    const known=inside.has(area);
    if(!known)excluded.set(day,(excluded.get(day)||0)+1);
    sap=String(sap??"").normalize("NFKC").replace(/[\u200b-\u200f\ufeff\u061c]/g,"").trim()
      .replace(/[٠-٩۰-۹]/g,n=>String(n.charCodeAt(0)&15)).replace(/\.0+$/,"").replace(/^0+(?=\d)/,"");
    if(!/^[1-9]\d*$/.test(sap)){
      if(known){invalidDays.add(day);badDates++;}
      return;
    }
    const k=day+"|"+sap;
    let entry=raw.get(k);
    if(!entry){entry={day,mask:0,places:new Map()};raw.set(k,entry);}
    const bit=kind==="periodic"?1:2;
    entry.places.set(known?area:"?",(entry.places.get(known?area:"?")||0)|bit);
    if(known)entry.mask|=bit;
  }
  function finish(){
    for(const {day,mask,places} of raw.values()){
      if(!mask)continue;
      const buckets=new Map();
      for(const [area,bits]of places){
        if(area==="?")continue;
        for(const location of area===Q?[Q,"all"]:[area,B,"all"]){
          buckets.set(location,(buckets.get(location)||0)|bits);
        }
      }
      for(const [area,bits]of buckets){
        const r=at(day,area), accepts=loc=>loc!=="?" && (loc===area||area==="all"||area===B&&loc!==Q);
        let other=0;
        for(const [loc,mask2]of places)if(!accepts(loc))other|=mask2;
        if(other||places.size>1)r.conflicts++;
        if(other)r.split=null;
        else if(r.split)r.split[mask===1?0:mask===3?1:2]++;
        r.hasBookings=true;
        for(const [key,bit]of [["periodic",1],["repeat",2]]){
          if(!(bits&bit))continue;
          if(other&bit){if(!r.invalid.includes(key))r.invalid.push(key);}
          else r[key]++;
        }
      }
    }
    for(const r of dates.values())if(invalidDays.has(r.day)){
      r.split=null;r.invalid=["periodic","repeat"];
    }
    const all=Array.from(dates.values());
    return {version:2,unit:"person-day",rows:all.filter(r=>inside.has(r.area)),summary:all.filter(r=>!inside.has(r.area)),
      excluded:Array.from(excluded),badDates};
  }
  return {add,finish};
}

  const indexes=new WeakMap();
  function clinic(source,today) {
    if(!source?.ready||!source.byUser||!source.bookings||!today)return null;
    const cached=indexes.get(source.bookings);
    if(cached?.today===today)return cached.result;
    const ledger=clinicPeopleByDay_();
    for(const item of source.bookings.values()){
      if(!item.date?.startsWith("2026-")||item.date>today)continue;
      for(const user of item.users)ledger.add(item.date,item.sap,accounts.get(user)?.[2]||"",item.protocol);
    }
    const result=ledger.finish();
    result.badDates+=source.badClinicDates?.size||0;
    indexes.set(source.bookings,{today,result});
    return result;
  }
  function invalidDate(bad,user,kind){
    const area=accounts.get(String(user||"").trim().toUpperCase())?.[2];
    if(area&&["periodic","repeat"].includes(kind))bad.add(area+"|"+kind);
  }

  function clinicPeriod(view,from,to,region,filter) {
    const result={periodicTotal:null,periodicBooking:null,repeat:null};
    const area=region==="بنها_قليوب"&&filter?(filter==="banha"?"بنها":"قليوب"):region;
    if(!view||view.version!==2||!area||from>to)return result;
    const rows=(area==="all"||area==="بنها_قليوب"?view.summary:view.rows)
      .filter(r=>r.area===area&&r.day>=from&&r.day<=to);
    if(!rows.length)return result;
    const sum=k=>rows.some(r=>r.invalid.includes(k))?null:rows.reduce((n,r)=>n+r[k],0);
    return {periodicBooking:sum("periodic"),repeat:sum("repeat"),
      periodicTotal:rows.every(r=>r.split)?rows.reduce((n,r)=>n+r.split[0]+r.split[1]+r.split[2],0):null};
  }

  window.OPMBookings = Object.freeze({ clinic,clinicPeriod,invalidDate,record, period, matches, describe, breakdown });
})();
