!function(){"use strict";var e=[{key:"scope",label:"منظار القولون",short:"أورام القولون",kicker:"الفحص المبكر",icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4H7a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h2m6-16h2a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-2"/><path d="M9 7c4 0 6 1 6 4s-2 4-6 4M15 7c-4 0-6 1-6 4s2 4 6 4M9 19v2M15 19v2"/></svg>',tone:"cyan"},{key:"prostate",label:"أورام البروستاتا",short:"أورام البروستاتا",kicker:"متابعة المسالك",icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v4M9 6h6"/><path d="M8 10c-2.5 1-4 3.5-4 6.5C4 19.5 6 22 9 22h6c3 0 5-2.5 5-5.5 0-3-1.5-5.5-4-6.5"/><circle cx="12" cy="14" r="2.5"/></svg>',tone:"violet"},{key:"cervix",label:"عنق الرحم",short:"عنق الرحم",kicker:"صحة المرأة",icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="5"/><path d="M12 13v5M9 21h6"/><path d="M9 8h6"/></svg>',tone:"rose"},{key:"lung",label:"أشعة الرئة",short:"أشعة الرئة",kicker:"الفحص المبكر",icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8c-2.2 0-4 1.8-4 4v5c0 1.7 1.3 3 3 3h1.5c.8 0 1.5-.7 1.5-1.5V15c0-1.1.9-2 2-2h1"/><path d="M18 8c2.2 0 4 1.8 4 4v5c0 1.7-1.3 3-3 3h-1.5c-.8 0-1.5-.7-1.5-1.5V15c0-1.1-.9-2-2-2h-1"/><path d="M12 5v7"/></svg>',tone:"sky"},{key:"smoking",label:"الإقلاع عن التدخين",short:"الإقلاع عن التدخين",kicker:"الفحص الوقائي",icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 15h9l1.5-2H19"/><path d="M3 19h7"/><path d="M17 7c1.2-1.2 1.2-3.2 0-4.4"/><path d="M19.5 9c1.2-1.2 1.2-3.2 0-4.4"/><path d="M4 4l16 16"/></svg>',tone:"amber"}],t={key:"all",label:"كل الفحوصات الإكلينيكية",short:"النظرة الشاملة",kicker:"إجمالي الفحوصات",icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12l2 2 4-4"/></svg>',tone:"mint"},a={requested:"مطلوب",referral:"تحويل لعمل منظار",inprogress:"قيد التنفيذ",done:"مكتمل / سليم",flag:"يستدعي متابعة",refused:"رفض الإجراء",unfit:"غير لائق صحيًا",other:"غير مصنف"},c={origin:"",key:"all",stages:[],site:"",residence:"",q:"",page:0,showAllRes:!1,sites:new Set,residences:new Set};function l(e){return String(e??"").replace(/[&<>"']/g,function(e){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[e]})}function i(e){return String(e??"").trim()}function r(e,t){var a=i(e).normalize("NFKC").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/\s+/g," ").trim();return a?/رفض|رافض|refus/i.test(a)?"refused":/غير لائق/.test(a)?"unfit":"scope"===t&&/تحويل(?:\s+لعمل)?\s*(?:منظار|المنظار|لمنظار)|تحويل/.test(a)&&!/لم يتم التحويل|لا يوجد تحويل|غير محول/.test(a)?"referral":/جاري|جارٍ|قيد التنفيذ|تحت التنفيذ/.test(a)?"inprogress":/غير مطلوب|ليس مطلوب|مش مطلوب|لم يطلب|لا يحتاج/.test(a)?"other":/^(?:جديد|جديدة)$|مطلوب|جديد/.test(a)?"requested":/abnormal|غير طبيعي|غير سليم|suspicion|positive|اشتباه|إيجاب|ايجاب/i.test(a)?"flag":/negative|normal|تم التنفيذ|تم تلقي|مكتمل|تمت|done|تم عمل/i.test(a)?"done":"other":"other"}var w=null;function clinicalSourceValue(value){return !!i(value)&&!/^(?:—|-|0|null|undefined|not needed|غير مطلوب|ليس مطلوب|لا يحتاج)$/i.test(i(value));}
const clinicalLabRoutes = {scope: ["FIT", "fitResult"], prostate: ["PSA", "psaResult"]};
const clinicalLabEntries = Object.entries(clinicalLabRoutes);
const newHighCases = {scope: new Set(), prostate: new Set()};

function registeredProstateExam(row) {
 const value = i(row.prostate).normalize('NFKC').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه')
  .replace(/[\u064b-\u065f\u0670\u200e\u200f]/g,'').replace(/\s+/g,' ').trim();
 if (!clinicalSourceValue(value) || /^(?:n\/?a|none|not (?:recorded|requested)|لا يوجد|لا يحتاج|غير مطلوب|ليس مطلوب|مش مطلوب|غير مسجل|لم يسجل|لم يطلب|لم يتم تسجيل)(?:$|\s)/i.test(value)) return false;
 // The dedicated examination field is evidence of a service, including a new request.
 // Generic advice inferred from a lab result is not an examination entry.
 return !/^مطلوب تقييم بعد نتيجه\s+psa/i.test(value);
}

function highCaseKeys(rows) {
 const keys = {scope: new Set(), prostate: new Set()};
 const classify = window.__opmLabOutcome?.classify;
 if (!classify || !window.__opmPersonKey) return keys;
 for (const row of rows) {
  for (const [service, [type, field]] of clinicalLabEntries) {
   if (!i(row[field]) || classify(type, row).status !== "suspect") continue;
   const person = window.__opmPersonKey(row);
   if (person) keys[service].add(person);
  }
 }
 return keys;
}

window.__opmTrackClinicalHighResults = function(previous, current) {
 if (!Array.isArray(previous) || !previous.length || !Array.isArray(current) ||
     document.documentElement.classList.contains("el-auth-locked")) return;
 const before = highCaseKeys(previous), after = highCaseKeys(current);
 for (const service of Object.keys(clinicalLabRoutes)) {
  const active = newHighCases[service];
  for (const person of active) if (!after[service].has(person)) active.delete(person);
  for (const person of after[service]) if (!before[service].has(person)) active.add(person);
 }
};

function newHighKey(row, service) {
 if (!row.__clinicalHigh?.[service]) return null;
 const person = window.__opmPersonKey?.(row);
 return person && newHighCases[service].has(person) ? person : null;
}

function formatDateSafe(d) {
 if (!d) return "";
 return window.__opmDate?.format ? window.__opmDate.format(d) : String(d);
}

function hasMeaningfulLabResult(type, value, row) {
 const raw = i(value);
 if (!raw) return false;
 if (window.__opmLabOutcome?.classify) {
  const field = type === "FIT" ? "fitResult" : "psaResult";
  return window.__opmLabOutcome.classify(type, { ...(row || {}), [field]: raw }).status !== "none";
 }
 return !/^(?:—|-|–|null|undefined|none|n\/?a|not done|not needed|pending|مطلوب|قيد التنفيذ|جاري التنفيذ|لا يوجد|لم تظهر النتيجة)$/i.test(raw);
}

function highResultCell(row, service) {
 const field = clinicalLabRoutes[service][1];
 const moh = service === "scope" ? row.__mohFitInfo : service === "prostate" ? row.__mohPsaInfo : null;
 const hist = service === "scope" ? (row.__fitHistory || []) : service === "prostate" ? (row.__psaHistory || []) : [];
 const labTitle = service === "scope" ? "أحدث FIT من شيت MOH" : "أحدث PSA من شيت MOH";
 const cnt = Math.max(hist.length, Number(service === "scope" ? moh?.fitCount : moh?.psaCount) || 0);
 const tip = moh ? (labTitle + (moh.effectiveDate ? " · بتاريخ " + formatDateSafe(moh.effectiveDate) : "") + (moh.lab ? " · " + moh.lab : "") + (cnt > 1 ? " · (إجمالي " + cnt + " نتيجة)" : "")) : "";
 const sub = moh && moh.effectiveDate ? '<small style="display:block;font-size:10px;opacity:.75" dir="ltr">' + l(formatDateSafe(moh.effectiveDate)) + '</small>' : "";
 return '<td' + (tip ? ' title="' + l(tip) + '"' : '') + '><span class="opm-clinical-lab-result"><bdi>' + l(row[field] || "—") + '</bdi>' +
  (newHighKey(row, service) ? '<span class="opm-clinical-new">جديد</span>' : '') + '</span>' + sub + '</td>';
}

function labHistoryForRow(row, service) {
 if (service === "scope") return Array.isArray(row.__fitHistory) ? row.__fitHistory : [];
 if (service === "prostate") return Array.isArray(row.__psaHistory) ? row.__psaHistory : [];
 return [];
}

function labHistoryText(row, service) {
 if (service !== "scope" && service !== "prostate") return "—";
 const hist = labHistoryForRow(row, service);
 if (!hist.length) return "بدون تحاليل";
 if (hist.length === 1) {
  const item = hist[0];
  return (item.date ? formatDateSafe(item.date) + ": " : "") + item.result;
 }
 return hist.map((item, idx) => (idx + 1) + ") " + (item.date ? formatDateSafe(item.date) + ": " : "") + item.result).join(" ← ");
}

function labHistoryCell(row, service) {
 if (service !== "scope" && service !== "prostate") return '<td>—</td>';
 const hist = labHistoryForRow(row, service);
 if (!hist.length) return '<td><span class="opm-lab-timeline-empty">بدون تحاليل</span></td>';
 const typeLabel = service === "scope" ? "FIT" : "PSA";
 const itemsHtml = hist.map((item, idx) => {
  const isLatest = idx === hist.length - 1;
  const tone = item.status === "suspect" ? "is-high" : item.status === "normal" ? "is-normal" : "is-review";
  const dateStr = item.date ? formatDateSafe(item.date) : "بدون تاريخ";
  const tip = typeLabel + " #" + (idx + 1) + (item.date ? " · " + dateStr : "") + " · النتيجة: " + item.result + (item.lab ? " · " + item.lab : "") + (isLatest && hist.length > 1 ? " (الأحدث)" : "");
  return '<span class="opm-lab-step ' + tone + (isLatest && hist.length > 1 ? ' is-latest' : '') + '" title="' + l(tip) + '">' +
   '<small dir="ltr">' + l(dateStr) + '</small><b dir="ltr">' + l(item.result) + '</b></span>';
 }).join('<span class="opm-lab-arrow" aria-hidden="true">←</span>');
 const fullTip = "تسلسل نتائج " + typeLabel + " من الأقدم للأحدث (" + hist.length + "): " + labHistoryText(row, service);
 return '<td class="opm-lab-timeline-cell" title="' + l(fullTip) + '"><div class="opm-lab-timeline">' + itemsHtml + '</div></td>';
}

function clinicalPersonNid(row) {
 const raw = typeof healthId === "function" ? healthId(row?.nid ?? row?.nationalId ?? row?.["الرقم القومي"] ?? row?.["الرقم القومى"]) : i(row?.nid ?? row?.nationalId ?? "").replace(/\D/g, "");
 return /^\d{14}$/.test(raw) ? raw : "";
}
function clinicalPersonSap(row) {
 const raw = i(row?.sap ?? row?.SAP ?? "").replace(/\.0+$/, "").replace(/\D/g, "").replace(/^0+(?=\d)/, "");
 return raw || "";
}
function clinicalPersonAge(row) {
 const nid = clinicalPersonNid(row);
 if (nid && (nid[0] === "2" || nid[0] === "3")) {
  const year = (nid[0] === "2" ? 1900 : 2000) + Number(nid.slice(1, 3));
  const month = Number(nid.slice(3, 5));
  const day = Number(nid.slice(5, 7));
  if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
   const todayStr = window.__opmDate?.today?.() || new Date().toISOString().slice(0, 10);
   const ty = Number(todayStr.slice(0, 4)), tm = Number(todayStr.slice(5, 7)), td = Number(todayStr.slice(8, 10));
   if (year >= 1915 && year <= ty) {
    let age = ty - year;
    if (tm < month || (tm === month && td < day)) age--;
    if (age >= 0 && age <= 120) return String(age);
   }
  }
 }
 const rawAge = i(row?.age ?? row?.["العمر"] ?? row?.["السن"] ?? "").replace(/[٠-٩]/g, d => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
 if (/^\d{1,3}$/.test(rawAge)) {
  const numAge = Number(rawAge);
  if (numAge > 0 && numAge <= 120) return String(numAge);
 }
 return "—";
}

function latestMohFitFor(row) {
 const nid = clinicalPersonNid(row);
 if (!nid) return null;
 return window.__mohLab?.latestFit?.(nid) || null;
}
function latestMohPsaFor(row) {
 const nid = clinicalPersonNid(row);
 if (!nid) return null;
 return window.__mohLab?.latestPsa?.(nid) || null;
}
function buildLabHistory(original, service, mohLatest) {
 const type = service === "scope" ? "FIT" : "PSA";
 const field = service === "scope" ? "fitResult" : "psaResult";
 const nid = clinicalPersonNid(original);
 const classify = window.__opmLabOutcome?.classify;
 const rawHist = nid ? (service === "scope" ? window.__mohLab?.fitHistory?.(nid) : window.__mohLab?.psaHistory?.(nid)) : null;
 const list = Array.isArray(rawHist) && rawHist.length
  ? rawHist
  : (mohLatest ? [{ result: mohLatest.result, effectiveDate: mohLatest.effectiveDate || "", execDate: mohLatest.execDate || "", lab: mohLatest.lab || "", approved: !!mohLatest.approved }] : []);
 if (list.length) {
  return list.map(entry => {
   const status = classify ? classify(type, { ...original, [field]: entry.result }).status : "review";
   return {
    date: entry.effectiveDate || entry.execDate || "",
    result: i(entry.result),
    lab: i(entry.lab),
    approved: !!entry.approved,
    status
   };
  }).filter(x => !!x.result);
 }
 if (hasMeaningfulLabResult(type, original[field], original)) {
  const status = classify ? classify(type, original).status : "review";
  return [{
   date: "",
   result: i(original[field]),
   lab: i(original.lab),
   approved: false,
   status
  }];
 }
 return [];
}

let rawSurveyCache = null;
function getRawSurveyMap() {
 const raw = Array.isArray(window.__ALL_DATA_RAW) && window.__ALL_DATA_RAW.length ? window.__ALL_DATA_RAW : null;
 const rev = window.__dataRevision || 0;
 if (!raw) return null;
 if (rawSurveyCache && rawSurveyCache.raw === raw && rawSurveyCache.length === raw.length && rawSurveyCache.rev === rev) {
  return rawSurveyCache;
 }
 const byNid = new Map(), bySap = new Map();
 for (const row of raw) {
  if (!row) continue;
  const dt = window.__opmDate?.parse ? window.__opmDate.parse(row.date || row["تاريخ الاستبيان"] || row.surveyDate, "dmy") : i(row.date).slice(0, 10);
  if (!dt || !/^\d{4}-\d{2}-\d{2}$/.test(dt)) continue;
  const hasFitReq = typeof reqFit === "function" ? reqFit(row) : /(?:^|[^a-z])FIT(?:$|[^a-z])/i.test(i(row.required));
  const hasPsaReq = typeof reqPsa === "function" ? reqPsa(row) : /(?:^|[^a-z])PSA(?:$|[^a-z])/i.test(i(row.required));
  const hasFitRes = hasMeaningfulLabResult("FIT", row.fitResult, row);
  const hasPsaRes = hasMeaningfulLabResult("PSA", row.psaResult, row);
  const hasScope = clinicalSourceValue(row.scope);
  const hasProstate = registeredProstateExam(row);
  const item = { date: dt, hasFit: hasFitReq || hasFitRes, hasPsa: hasPsaReq || hasPsaRes, hasScope, hasProstate };
  const nid = clinicalPersonNid(row);
  if (nid) {
   let arr = byNid.get(nid);
   if (!arr) { arr = []; byNid.set(nid, arr); }
   arr.push(item);
  }
  const sap = clinicalPersonSap(row);
  if (sap) {
   let arr = bySap.get(sap);
   if (!arr) { arr = []; bySap.set(sap, arr); }
   arr.push(item);
  }
 }
 rawSurveyCache = { raw, length: raw.length, rev, byNid, bySap };
 return rawSurveyCache;
}

function newerHealthySurveyFor(original, service) {
 const nid = clinicalPersonNid(original);
 const mohInfo = window.__clinicalMOH?.info?.() || {};
 // 1) Primary source: tab MOH full survey history (uses authoritative MOH exam date directly; never poisoned by original.date)
 if (nid && typeof window.__clinicalMOH?.newerHealthySurvey === "function" && mohInfo.surveysLoaded) {
  const confirmedMohDate = (mohInfo.loaded && typeof window.__clinicalServiceDateValue === "function") ? (window.__clinicalServiceDateValue(original, service) || "") : "";
  const fromMoh = window.__clinicalMOH.newerHealthySurvey(nid, service, confirmedMohDate);
  if (fromMoh) return fromMoh;
 }
 let examDate = "";
 try {
  if (mohInfo.loaded && typeof window.__clinicalServiceDateValue === "function") {
   examDate = window.__clinicalServiceDateValue(original, service) || "";
  }
 } catch (_) {}
 if (!examDate) {
  try {
   if (typeof window.__surveyDateValue === "function") {
    examDate = window.__surveyDateValue(original, service) || "";
   }
  } catch (_) {}
 }
 if (!examDate) {
  const d0 = window.__opmDate?.parse ? window.__opmDate.parse(original.date || original["تاريخ الاستبيان"], "dmy") : i(original.date).slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(d0)) examDate = d0;
 }
 // 2) Fallback: raw survey rows in __ALL_DATA_RAW (covers cases before MOH survey-history loads)
 const rawMap = getRawSurveyMap();
 if (rawMap) {
  const sap = clinicalPersonSap(original);
  const list = (nid && rawMap.byNid.get(nid)) || (sap && rawMap.bySap.get(sap)) || null;
  if (list && list.length) {
   let refDate = examDate;
   for (const item of list) {
    const sameService = service === "scope" ? item.hasScope : item.hasProstate;
    if (sameService && (!refDate || item.date > refDate)) refDate = item.date;
   }
   if (refDate) {
    let newestHealthy = null;
    for (const item of list) {
     if (item.date <= refDate) continue;
     const sameService = service === "scope" ? item.hasScope : item.hasProstate;
     if (!item.hasFit && !item.hasPsa && !sameService) {
      if (!newestHealthy || item.date > newestHealthy.date) newestHealthy = item;
     }
    }
    if (newestHealthy) return { date: newestHealthy.date, refDate, source: "بيانات الاستبيانات" };
   }
  }
 }
 return null;
}

let clinicalMohLabSettled = false;
let clinicalMohLabRequested = false;
function ensureClinicalMohFit() {
 const lab = window.__mohLab;
 if (!lab) return;
 const info = lab.info?.() || {};
 if (info.loaded || info.error) { clinicalMohLabSettled = true; return; }
 if (clinicalMohLabRequested || info.loading) return;
 clinicalMohLabRequested = true;
 Promise.resolve(lab.restore?.()).then(() => {
  const st = lab.info?.() || {};
  if (st.loaded) { clinicalMohLabSettled = true; w = null; y(); return; }
  if (!st.loading && typeof lab.refreshSoft === "function") {
   return Promise.resolve(lab.refreshSoft()).finally(() => { clinicalMohLabSettled = true; w = null; y(); });
  }
 }).catch(() => {
  clinicalMohLabSettled = true; w = null; y();
 }).finally(() => {
  clinicalMohLabRequested = false;
 });
}
function clinicalMohSourcesPending() {
 const hasData = typeof DATA !== "undefined" && Array.isArray(DATA) && DATA.length > 0;
 if (!hasData) return false;
 const lab = window.__mohLab;
 const labInfo = lab?.info?.() || {};
 const labPending = (!lab && document.readyState === "loading") || (!!lab && !labInfo.loaded && !labInfo.error && !clinicalMohLabSettled);
 const clin = window.__clinicalMOH;
 const clinInfo = clin?.info?.() || {};
 const surveysPending = !!clin && typeof clin.newerHealthySurvey === "function" && !clinInfo.surveysLoaded && !clinInfo.surveysSettled;
 return labPending || surveysPending;
}
function clinicalOrigin(row,key){return row.__clinicalOrigins?.[key]||'direct';}
function clinicalOriginText(row,key){return row.__clinicalReasons?.[key]||'مسجل ضمن بيانات الفحوصات';}

function ensureClinicalCache() {
 const source=typeof DATA!=='undefined'&&Array.isArray(DATA)?DATA:[],rev=window.__dataRevision||0,region=window.__dashboardRegion||'all';
 const mohInfo=window.__mohLab?.info?.()||{};
 const clinMohInfo=window.__clinicalMOH?.info?.()||{};
 const mohSig=(mohInfo.loaded?'1':'0')+'|'+(mohInfo.revision||0)+'|'+(mohInfo.hash||'')+'|'+(Object.keys(window.__mohLab?.latestFitByNid?.()||{}).length)+'|'+(Object.keys(window.__mohLab?.latestPsaByNid?.()||{}).length)+'|'+(Object.keys(window.__mohLab?.fitHistoryByNid?.()||{}).length)+'|'+(Object.keys(window.__mohLab?.psaHistoryByNid?.()||{}).length)+'|'+(clinMohInfo.revision||0)+'|'+(clinMohInfo.surveyRevision||0);
 if(!w||w.source!==source||w.master!==window.__ALL_DATA_MASTER||w.length!==source.length||w.revision!==rev||w.region!==region||w.mohSig!==mohSig||w.first!==source[0]||w.last!==source[source.length-1]){
  const buckets=Object.create(null);buckets.all=[];e.forEach(service=>buckets[service.key]=[]);
  const suspectBuckets={scope:[],prostate:[]};
  for(const original of source){
   const rawRegistered=new Set(e.filter(service=>service.key==='prostate' ? registeredProstateExam(original) : clinicalSourceValue(original[service.key])).map(service=>service.key));
   const outcomes={};
   const mohFit=latestMohFitFor(original);
   const fitHistory=buildLabHistory(original,'scope',mohFit);
   const effectiveFitVal=mohFit?mohFit.result:(fitHistory.length?fitHistory[fitHistory.length-1].result:i(original.fitResult));
   if(effectiveFitVal){
    outcomes.scope=window.__opmLabOutcome?.classify('FIT',mohFit?{...original,fitResult:mohFit.result}:{...original,fitResult:effectiveFitVal});
   }
   const mohPsa=latestMohPsaFor(original);
   const psaHistory=buildLabHistory(original,'prostate',mohPsa);
   const effectivePsaVal=mohPsa?mohPsa.result:(psaHistory.length?psaHistory[psaHistory.length-1].result:i(original.psaResult));
   if(effectivePsaVal){
    outcomes.prostate=window.__opmLabOutcome?.classify('PSA',mohPsa?{...original,psaResult:mohPsa.result}:{...original,psaResult:effectivePsaVal});
   }
   if(!rawRegistered.size&&outcomes.scope?.status!=='suspect'&&outcomes.prostate?.status!=='suspect')continue;
   const targetServices=new Set(rawRegistered);
   const row={
    ...original,
    fitResult:effectiveFitVal||original.fitResult,
    psaResult:effectivePsaVal||original.psaResult,
    __mohFitInfo:mohFit||null,
    __mohPsaInfo:mohPsa||null,
    __fitHistory:fitHistory,
    __psaHistory:psaHistory,
    __clinicalOrigins:{},
    __clinicalReasons:{},
    __clinicalHigh:{
     scope: outcomes.scope?.status === "suspect",
     prostate: outcomes.prostate?.status === "suspect"
    }
   };
   if (!rawRegistered.has('prostate')) row.prostate='';

   // 1) Scope (أورام القولون):
   //    - Target = (registered + latest FIT >= 117) OR (registered + NO FIT history + NO newer healthy survey)
   //    - Excluded = (registered + has FIT history + latest FIT < 117) OR (direct + newer healthy survey)
   //    - Suspect (separate button, NOT counted in card total) = (!registered + latest FIT >= 117)
   {
    const registered=rawRegistered.has('scope');
    const hasFit=fitHistory.length>0;
    const outcome=outcomes.scope;
    const isHigh=outcome?.status==='suspect';
    const srcTag=mohFit?('MOH'+(mohFit.effectiveDate?' · '+formatDateSafe(mohFit.effectiveDate):'')):'بيانات المصفوفة';
    if(registered && isHigh){
     row.__clinicalOrigins.scope='scope_high_fit';
     row.__clinicalReasons.scope='منظار مسجل + أحدث FIT مرتفع ≥ 117 ('+srcTag+') · '+outcome.reason;
    }else if(registered && hasFit && !isHigh){
     targetServices.delete('scope');
     row.scope='';
    }else if(registered && !hasFit){
     const scopeStage=r(original.scope,'scope');
     const alreadyExecuted=(scopeStage==='done'||scopeStage==='flag');
     const newerHealthy=alreadyExecuted?null:newerHealthySurveyFor(original,'scope');
     if(newerHealthy){
      targetServices.delete('scope');
      row.scope='';
     }else{
      row.__clinicalOrigins.scope='direct';
      row.__clinicalReasons.scope=alreadyExecuted?'منظار مباشر منفذ (مكتمل / له نتيجة مسجلة)':'منظار مباشر بدون تحاليل FIT مسجلة';
     }
    }else if(!registered && isHigh){
     const suspectRow={
      ...row,
      scope:'اشتباه — لم يُسجَّل منظار بعد',
      __clinicalOrigins:{...row.__clinicalOrigins,scope:'suspect'},
      __clinicalReasons:{...row.__clinicalReasons,scope:'اشتباه (خارج العدد): أحدث FIT مرتفع ≥ 117 بدون منظار مسجل ('+srcTag+') · '+outcome.reason}
     };
     suspectBuckets.scope.push(suspectRow);
    }
   }

   // 2) Prostate (أورام البروستاتا):
   //    - Target = (registered + latest PSA >= 4) OR (registered + NO PSA history + NO newer healthy survey)
   //    - Excluded = (registered + has PSA history + latest PSA < 4) OR (direct + newer healthy survey)
   //    - Suspect (separate button, NOT counted in card total) = (!registered + latest PSA >= 4)
   {
    const registered=rawRegistered.has('prostate');
    const hasPsa=psaHistory.length>0;
    const outcome=outcomes.prostate;
    const isHigh=outcome?.status==='suspect';
    const srcTag=mohPsa?('MOH'+(mohPsa.effectiveDate?' · '+formatDateSafe(mohPsa.effectiveDate):'')):'بيانات المصفوفة';
    if(registered && isHigh){
     row.__clinicalOrigins.prostate='prostate_high_psa';
     row.__clinicalReasons.prostate='رنين/تأكيد بروستاتا مسجل + أحدث PSA مرتفع ≥ 4 ('+srcTag+') · '+outcome.reason;
    }else if(registered && hasPsa && !isHigh){
     targetServices.delete('prostate');
     row.prostate='';
    }else if(registered && !hasPsa){
     const prosStage=r(original.prostate,'prostate');
     const alreadyExecuted=(prosStage==='done'||prosStage==='flag');
     const newerHealthy=alreadyExecuted?null:newerHealthySurveyFor(original,'prostate');
     if(newerHealthy){
      targetServices.delete('prostate');
      row.prostate='';
     }else{
      row.__clinicalOrigins.prostate='direct';
      row.__clinicalReasons.prostate=alreadyExecuted?'رنين مباشر منفذ (مكتمل / له نتيجة مسجلة)':'رنين مباشر بدون تحاليل PSA مسجلة';
     }
    }else if(!registered && isHigh){
     const suspectRow={
      ...row,
      prostate:'اشتباه — لم يُسجَّل رنين بعد',
      __clinicalOrigins:{...row.__clinicalOrigins,prostate:'suspect'},
      __clinicalReasons:{...row.__clinicalReasons,scope:row.__clinicalReasons.scope,prostate:'اشتباه (خارج العدد): أحدث PSA مرتفع ≥ 4 بدون رنين/تأكيد بروستاتا مسجل ('+srcTag+') · '+outcome.reason}
     };
     suspectBuckets.prostate.push(suspectRow);
    }
   }

   let any=false;
   for(const service of e)if(targetServices.has(service.key)){buckets[service.key].push(row);any=true;}
   if(any)buckets.all.push(row);
  }
  w={source,master:window.__ALL_DATA_MASTER,length:source.length,revision:rev,region,mohSig,first:source[0],last:source[source.length-1],buckets,suspectBuckets};
 }
 return w;
}

function s(key){
 return ensureClinicalCache().buckets[key]||[];
}
function sSuspect(key){
 return ensureClinicalCache().suspectBuckets[key]||[];
}

const opm175MedicalIcons = {
    all: '<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.45" stroke-linecap="round" stroke-linejoin="round"><rect x="12" y="8" width="25" height="34" rx="4"/><path d="M19 7h11v6H19z"/><path d="m18 23 2 2 4-4m4 3h4m-14 8 2 2 4-4m4 3h4"/><path class="opm175-icon-detail" d="M34 5v6M31 8h6"/></svg>',
    scope: '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 44v-5c0-5 3-8 7-9l5-1c1 0 2-1 2-3V16c0-2-1-3-3-3H16c-2 0-3 1-3 3v16c0 3-1 6-4 6s-4-3-4-6V16C5 9 9 5 16 5h16c7 0 11 4 11 11v10c0 6-3 10-9 11l-4 1c-1 0-2 1-2 3v3"/><path d="m8 38 3 5M5 20h4m-4 8h4m4-20 1 4m9-7v4m9-4-1 4m11 10h-4m4 8h-4m-4 10-1-4"/></svg>',
    prostate: '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 7c-5 1-6 6-4 11 2 6 6 10 14 10s12-4 14-10c2-5 1-10-4-11-4-1-6 2-10 2s-6-3-10-2Z"/><path d="M14 5v3m20-3v3"/><path fill="currentColor" fill-opacity=".10" d="M24 29c-5-4-11-1-10 4 1 5 6 7 10 5 4 2 9 0 10-5 1-5-5-8-10-4Z"/><path d="M24 26v18M19 32c1-1 3-1 5 1 2-2 4-2 5-1"/></svg>',
    cervix: '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="5" cy="15" rx="3" ry="4"/><ellipse cx="43" cy="15" rx="3" ry="4"/><path d="M8 14c2-6 6-7 10-3m22 3c-2-6-6-7-10-3M8 18c3 0 5-1 7-3m25 3c-3 0-5-1-7-3"/><path d="M15 14c3 3 6 2 9 2s6 1 9-2c1 6-1 12-5 16v4h-8v-4c-4-4-6-10-5-16Z"/><path d="M19 22c3 1 7 1 10 0m-5 0v12"/><rect class="opm188-cervix-detail" x="20" y="33" width="8" height="6" rx="2" fill="currentColor" fill-opacity=".15"/><path d="M20 39v5m8-5v5"/></svg>',
    lung: '<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M22 7v16l-4 4M26 7v16l4 4M22 16l-7-5c-3-1-5 1-7 6-3 7-5 19-1 23 3 3 11 2 15-2V25m4-9 7-5c3-1 5 1 7 6 3 7 5 19 1 23-3 3-11 2-15-2V25"/><path class="opm175-icon-detail" d="M10 31c1-4 4-6 8-7m20 7c-1-4-4-6-8-7"/></svg>',
    smoking: '<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="24" r="19"/><path d="M10 38 38 10M11 28h17m4 0h5M15 24h12m5 0h4"/><path class="opm175-icon-detail" d="M28 15c0-2 3-3 3-6m4 10c0-2 3-3 3-6"/></svg>'
};
function opm175MedicalIcon(key) {
    return opm175MedicalIcons[key] || opm175MedicalIcons.all;
}

// The follow-up page and journey use the same target cases and stage classifier.
// Note: suspect cases (high FIT/PSA without registered exam) are kept separate and NOT counted in card totals.
function clinicalCards() {
  ensureClinicalCache();
  if (!w.cards) {
    w.cards = e.map(service => {
      const rows = s(service.key);
      const stages = {};
      let direct = 0, highLab = 0;
      for (const row of rows) {
        const stage = r(row[service.key], service.key);
        stages[stage] = (stages[stage] || 0) + 1;
        const org = clinicalOrigin(row, service.key);
        if (org === "direct") direct++;
        else highLab++;
      }
      const count = rows.length;
      const done = stages.done || 0;
      const suspect = (service.key === "scope" || service.key === "prostate") ? sSuspect(service.key).length : 0;
      return {key: service.key, label: service.label, st: stages, count, done, lab: highLab,
        direct, suspect, pct: count ? Math.round(done / count * 100) : 0};
    });
  }
  return w.cards;
}

window.__opmClinicalFollowup = Object.freeze({
  _rows: s,
  _suspectRows: sSuspect,
  _origin: clinicalOrigin,
  _reason: clinicalOriginText,
  _labHistoryText: labHistoryText,
  _age: clinicalPersonAge,
  _pending: clinicalMohSourcesPending,
  icon: opm175MedicalIcon,
  summary() {
    const root = document.documentElement;
    if (root.dataset.elAuthRole !== "admin" || root.classList.contains("el-auth-locked")) return null;
    const ready = window.__ALL_DATA_MASTER?.length || (typeof DATA !== "undefined" && DATA.length);
    return ready ? clinicalCards() : null;
  }
});

function o(e){return i(e.workplace)||"غير محدد"}function d(e){try{if("function"==typeof geoValue){var t=geoValue(e,0);if(t&&"—"!==t&&"0"!==t)return String(t).trim()||"غير محدد"}}catch(e){}return"غير محدد"}function u(e){var t=null;try{"function"==typeof window.__referencePersonByIds&&(t=window.__referencePersonByIds(i(e&&e.sap),i(e&&e.nid),i(e&&e.workplace)))}catch(e){}function n(){for(var e=0;e<arguments.length;e++){var t=i(arguments[e]);if(t&&"—"!==t)return t}return"—"}var a="";try{a="function"==typeof __activityOf?__activityOf(e):""}catch(e){}return{activity:n(t&&t.activity,a,e&&e.activity),department:n(t&&t.department,e&&e.department,e&&e["الإدارة"],e&&e["الادارة"]),building:n(t&&t.building,e&&e.building,e&&e["المبنى"],e&&e["المبني"]),group:n(t&&t.group,e&&e.group,e&&e["المجموعة"]),job:n(e&&e.jobAr,e&&e.job,t&&t.job),org:n(e&&e.org,e&&e.org_depth,e&&e.orgDepth,t&&t.org),workplace:n(e&&e.workplace,t&&t.workplace),empStatus:n(e&&e.empStatus,t&&t.status)}}function p(t){return"all"===c.key?e.filter(e=>i(t[e.key])).map(e=>e.key):[c.key]}function g(e){return[...new Set(p(e).map(t=>r(e[t],t)))]}function h(t){const a=p(t);return a.find(e=>c.stages.includes(r(t[e],e)))||a[0]||e[0].key}function v(e,t){return!t.length||g(e).some(e=>t.includes(e))}function f(e){var t={};return e.forEach(function(e){var a=o(e),c=d(e);t[a]||(t[a]={site:a,total:0,residences:{}}),t[a].total++,t[a].residences[c]=(t[a].residences[c]||0)+1}),Object.keys(t).map(function(e){var a=t[e];return a.resList=Object.keys(a.residences).map(function(e){return{name:e,count:a.residences[e]}}).sort(function(e,t){return t.count-e.count}),a}).sort(function(e,t){return t.total-e.total})}function b(){var t="all"===c.key?"كل المتابعات":(e.find(function(e){return e.key===c.key})||{}).label||"فحص",w=Array.isArray(c.stages)?c.stages:[],_=w.length?w.map(function(e){return a[e]||e}).join(" + "):"كل المواقف",S="";return c.sites.size&&(S+=" · مواقع: "+[...c.sites].join("، ")),c.residences.size&&(S+=" · مراكز السكن: "+[...c.residences].join("، ")),t+" — "+_+(c.origin?' · '+(c.origin==='scope_high_fit'?'منظار + أحدث FIT ≥ 117 (MOH)':c.origin==='prostate_high_psa'?'رنين + أحدث PSA ≥ 4 (MOH)':c.origin==='suspect'?(c.key==='scope'?'اشتباه FIT ≥ 117 (خارج العدد)':'اشتباه PSA ≥ 4 (خارج العدد)'):'مباشر (بدون تحاليل)'):'')+S}function paintClinical() {
        if (document.body.dataset.activeTab !== "clinical" || document.body.dataset.activeInitiative === "chronic" || document.body.dataset.checkupsOpen === "1") return window.__clinicalNeedsRefresh = !0, 
        void 0;
        window.__clinicalMOH?.restoreSurveys?.(); window.__clinicalMOH?.ensure?.(); ensureClinicalMohFit();
        const mohPending = clinicalMohSourcesPending();
        var w = document.getElementById("clinicalFollowup");
        if (!w) return;
        const _ = JSON.stringify([ mohPending, c.key, c.origin, c.stages, [ ...c.sites ], [ ...c.residences ], c.q, c.page, window.__orgFilters?.revision?.("clinical-report") || 0 ]), S = w.querySelector(".cl44-scroll"), x = w.__clinicalViewKey === _ && S ? [ S.scrollTop, S.scrollLeft ] : null;
        w.__clinicalViewKey = _;
        const M = w.querySelector("#cl44stageMulti"), A = !!M?.open, E = M?.querySelector(".cl44-stage-options")?.scrollTop || 0, q = document.activeElement, L = "cl44q" === q?.id, j = L ? q.selectionStart : null;
        var B = s("all"), R = clinicalCards(), T = R.reduce(function(e, t) {
            return e + t.done;
        }, 0), C = R.reduce(function(e, t) {
            return e + t.count;
        }, 0), I = C ? Math.round(T / C * 100) : 0, z = B.length, O = (c.origin === "suspect" && (c.key === "scope" || c.key === "prostate")) ? sSuspect(c.key) : ("all" === c.key ? B : s(c.key)).filter(row=>!c.origin||clinicalOrigin(row,c.key)===c.origin), F = function(e) {
            var t = {};
            return e.forEach(e => g(e).forEach(e => t[e] = (t[e] || 0) + 1)), [ "requested", "referral", "inprogress", "done", "flag", "refused", "unfit", "other" ].filter(e => t[e] > 0).map(e => ({
                key: e,
                label: a[e] || e,
                count: t[e]
            }));
        }(O), P = F.map(function(e) {
            return e.key;
        });
        c.stages = (Array.isArray(c.stages) ? c.stages : []).filter(function(e) {
            return -1 !== P.indexOf(e);
        });
        var D = c.stages.slice(), U = O.filter(e => !D.length || v(e, D));
        if (c.q) {
            const t = c.q.toLowerCase();
            U = U.filter(a => [ a.name, a.sap, a.nid, clinicalPersonAge(a), a.workplace, a.empStatus, a.fitResult, a.psaResult, labHistoryText(a, h(a)), geoValue(a, 1), geoValue(a, 0), window.__clinicalServiceDateText(a, h(a)), ...e.map(e => a[e.key]) ].join(" ").toLowerCase().includes(t));
        }
        const N = window.__orgFilters.apply("clinical-report", U), $ = new Map, H = new Map;
        for (const e of N) c.residences.size && !c.residences.has(d(e)) || $.set(o(e), ($.get(o(e)) || 0) + 1), 
        c.sites.size && !c.sites.has(o(e)) || H.set(d(e), (H.get(d(e)) || 0) + 1);
        U = U.filter(e => (!c.sites.size || c.sites.has(o(e))) && (!c.residences.size || c.residences.has(d(e))));
        var K = U.slice();
        U = window.__orgFilters.apply("clinical-report", U);
        if ((c.origin === "suspect" || c.origin === "scope_high_fit" || c.origin === "prostate_high_psa") && newHighCases[c.key]?.size) {
            U = U.slice().sort((a,b) => Number(!!newHighKey(b,c.key)) - Number(!!newHighKey(a,c.key)));
        }
        c.page = Math.max(0, Math.min(c.page || 0, Math.max(0, Math.ceil(U.length / 150) - 1)));
        var W = f(N), J = '<div class="cl44 cl44-simple cl90-executive">', Y = {};
        function clinicalOriginSelected(origin,key){return c.origin===origin&&c.key===key;}
        function V(e, t, a, c, w, _) {
            var S = Math.max(0, Math.min(100, Number(a) || 0)), r = 44, x = 2 * Math.PI * r, M = (S / 100 * x).toFixed(2) + " " + x.toFixed(2);
            const routes=['scope','prostate'].includes(e.key)?s(e.key):null;
            const wave='<svg class="opm175-medical-wave" viewBox="0 0 220 34" preserveAspectRatio="none" aria-hidden="true"><path d="M0 27h55l8-5 5 9 8-21 9 25 8-8h42l9-5 7 6 8-12 7 12h54"/></svg>';
            const waitMoh = mohPending && (e.key === "all" || e.key === "scope" || e.key === "prostate");
            const displayTotal = waitMoh ? "…" : Number(t).toLocaleString("en-US");
            const displayPct = waitMoh ? "…" : (S + "%");
            const card='<div role="button" tabindex="0" aria-label="' + l(e.short || e.label) + (waitMoh ? "، جارٍ مطابقة بيانات MOH" : ("، إجمالي " + Number(t).toLocaleString("en-US") + "، نسبة الإنجاز " + S + "%")) + '" class="fx-card cl90-fx-card opm166-clinical-card opm175-clinical-card fx-' + l(e.tone) + (w ? " active" : "") + '" aria-pressed="' + (w ? "true" : "false") + '" data-key="' + l(e.key) + '">' + '<div class="opm166-clinical-heading"><span class="opm166-clinical-icon" aria-hidden="true">' + opm175MedicalIcon(e.key) + '</span><span class="opm166-clinical-title">' + l(e.short || e.label) + "</span></div>" + '<div class="opm166-clinical-data"><strong class="opm166-clinical-total" dir="ltr">' + displayTotal + '</strong><div class="opm166-clinical-progress" title="' + (waitMoh ? "جارٍ مطابقة بيانات MOH…" : ("نسبة الإنجاز: " + S + "%")) + '" aria-label="' + (waitMoh ? "جارٍ مطابقة بيانات MOH" : ("نسبة الإنجاز " + S + "%")) + '"><svg viewBox="0 0 108 108" aria-hidden="true"><circle class="opm166-ring-track" cx="54" cy="54" r="44"/><circle class="opm166-ring-fill" cx="54" cy="54" r="44" stroke-dasharray="' + (waitMoh ? ("0 " + x.toFixed(2)) : M) + '" transform="rotate(-90 54 54)"/></svg><b dir="ltr">' + displayPct + '</b></div></div>'+(!routes?wave:'')+'</div>';
 if(!routes)return card;
 const directRows = routes.filter(row => clinicalOrigin(row,e.key) === "direct");
 const scopeHighFitRows = e.key === "scope" ? routes.filter(row => clinicalOrigin(row,"scope") === "scope_high_fit") : [];
 const prostateHighPsaRows = e.key === "prostate" ? routes.filter(row => clinicalOrigin(row,"prostate") === "prostate_high_psa") : [];
 const suspectRows = sSuspect(e.key);
 const recentSuspect = new Set(suspectRows.map(row => newHighKey(row,e.key)).filter(Boolean)).size;
 const recentScopeHigh = e.key === "scope" ? new Set(scopeHighFitRows.map(row => newHighKey(row,"scope")).filter(Boolean)).size : 0;
 const recentProstateHigh = e.key === "prostate" ? new Set(prostateHighPsaRows.map(row => newHighKey(row,"prostate")).filter(Boolean)).size : 0;
 const routeItems = e.key === "scope" ? [
  ["scope_high_fit", "منظار + FIT ≥ 117", scopeHighFitRows.length, "حالات لها منظار مسجل وأحدث نتيجة FIT في MOH ≥ 117 (محسوبة في المستهدف)", recentScopeHigh, ""],
  ["direct", "منظار مباشر", directRows.length, "منظار مسجل بدون تحاليل FIT ودون استبيان أحدث سليم (محسوبة في المستهدف)", 0, ""],
  ["suspect", "اشتباه · FIT ≥ 117", suspectRows.length, "أحدث نتيجة FIT ≥ 117 بدون منظار مسجل — زر مستقل خارج إجمالي العدد", recentSuspect, "opm-clinical-suspect-btn"]
 ] : [
  ["prostate_high_psa", "رنين + PSA ≥ 4", prostateHighPsaRows.length, "حالات لها رنين/تأكيد بروستاتا مسجل وأحدث نتيجة PSA في MOH ≥ 4 (محسوبة في المستهدف)", recentProstateHigh, ""],
  ["direct", "رنين مباشر", directRows.length, "رنين/تأكيد بروستاتا مسجل بدون تحاليل PSA ودون استبيان أحدث سليم (محسوبة في المستهدف)", 0, ""],
  ["suspect", "اشتباه · PSA ≥ 4", suspectRows.length, "أحدث نتيجة PSA ≥ 4 بدون رنين/تأكيد بروستاتا مسجل — زر مستقل خارج إجمالي العدد", recentSuspect, "opm-clinical-suspect-btn"]
 ];
 const actions = routeItems.map(([origin,label,count,title,recentCount,extraClass]) =>
  `<button type="button" class="${extraClass}" data-clinical-origin="${origin}" data-clinical-service="${e.key}" aria-pressed="${clinicalOriginSelected(origin,e.key)}" title="${title}">
    <span>${label}${origin === "suspect" ? ' <small class="opm-outside-tag">خارج العدد</small>' : ""}</span><span class="opm-clinical-route-count"><b dir="ltr">${waitMoh ? "…" : count.toLocaleString("en-US")}</b>
    ${recentCount ? `<span class="opm-clinical-new" aria-label="${recentCount} حالة جديدة"><bdi>${recentCount.toLocaleString("en-US")}</bdi> جديد</span>` : ""}</span>
  </button>`).join("");
 return `<div class="opm189-clinical-unit" data-clinical-unit="${e.key}">${card}<div class="opm189-clinical-routes" role="group" aria-label="مصدر متابعة ${l(e.short||e.label)}">${actions}</div>${wave}</div>`;
}
        R.forEach(function(e) {
            Object.keys(e.st).forEach(function(t) {
                Y[t] = (Y[t] || 0) + e.st[t];
            });
        }), J += '<div class="fx-grid cl90-fx-grid">', J += V(t, z, I, T, "all" === c.key, Y), 
        R.forEach(function(t) {
            var a = e.find(function(e) {
                return e.key === t.key;
            }) || {
                key: t.key,
                label: t.label,
                short: t.label,
                kicker: "فحص إكلينيكي",
                icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/></svg>',
                tone: "mint"
            };
            J += V(a, t.count, t.pct, t.done, c.key === t.key, t.st);
        }), J += "</div>";
        const viewWaitingMoh = mohPending && (c.key === "all" || c.key === "scope" || c.key === "prostate");
        var G = viewWaitingMoh ? 0 : O.length;
        J += '<div class="cl90-stage-ribbon opm175-status-ribbon" role="group" aria-label="شريط تصفية المواقف الإكلينيكية">' + (viewWaitingMoh ? '<span class="muted" style="font-size:12px;padding:4px 8px">جارٍ مطابقة أحدث نتائج واستبيانات MOH…</span>' : ''), 
        (viewWaitingMoh ? [] : F).forEach(function(e) {
            var t = -1 !== D.indexOf(e.key), a = G ? Math.round(e.count / G * 100) : 0;
            J += '<button type="button" class="cl90-stage-pill stage-' + l(e.key) + (t ? " active" : "") + '" data-ribbon-stage="' + l(e.key) + '"><span>' + l(e.label) + "</span><b>" + e.count.toLocaleString("en-US") + "</b><small>" + a + "%</small></button>";
        }), J += "</div>", J += window.__opmClinicalPlaces(W, c), J += '<div class="cl44-table-wrap"><div class="cl142-sticky">', 
        J += '<div class="cl44-tools fx-tools">', J += '<div class="cl44-tools-title"><b>قائمة الحالات</b><span>' + (viewWaitingMoh ? 'جارٍ المطابقة…' : (U.length.toLocaleString("en-US") + ' شخص')) + "</span></div>", 
        J += '<div class="cl44-tools-row cl44-tools-row--focused">', J += '<label class="cl44-field cl139-search cl139-search--wide"><span>بحث</span><input id="cl44q" type="search" aria-label="البحث في الفحوصات" placeholder="اسم / SAP / رقم قومي / موقع" value="' + l(c.q) + '"/></label>', 
        J += '<div class="cl44-actions">', J += '<button type="button" id="cl44reset" class="cl44-reset">مسح</button>', 
        J += '<button type="button" id="clinicalReportExport" class="ref-clinical-export">تصدير Excel</button>', 
        J += "</div></div></div>";
        const Q = w.querySelector("#cl142Org")?.open, X = Object.values(window.__orgFilters.state("clinical-report")).reduce((e, t) => e + (t?.size || 0), 0);
        const dateState = window.__clinicalMOH.info();
        if (J += `<div class="cl142-filter-row cl142-filter-row--compact cl180-org-panel"><div class="cl180-org-controls"><div class="cl180-org-label">فلترة تنظيمية</div><div id="cl142Org" class="opm171-org-permanent" aria-label="الفلاتر التنظيمية"><div id="cl139Filters"></div></div><div class="cl180-date-action" title="${l(dateState.error || "تحديث تواريخ الفحوصات من MOH")}" data-moh-state="${dateState.error ? "error" : dateState.loading ? "loading" : "ready"}">${window.__clinicalMOH.statusHTML()}</div></div></div>`, 
        J += '<div class="cl44-scroll"><table><thead><tr><th>SAP</th><th>الاسم</th><th>الرقم القومي</th><th>العمر</th><th>الوظيفة</th><th>المجموعة</th><th>المبنى</th><th>الإدارة</th><th>النشاط</th><th>الدرجة الوظيفية</th><th>Work place</th><th>موقف التشغيل</th><th>رقم التليفون</th><th>مركز السكن</th><th>قرية السكن</th><th title="للمطلوب: أحدث تاريخ AY من صف جديد لنفس الرقم القومي ونفس الفحص في MOH">تاريخ فتح الخدمة</th><th>الإجراء</th><th>الحالة</th><th>FIT</th><th>PSA</th><th title="تسلسل نتائج FIT لمنظار القولون أو PSA لرنين البروستاتا من الأقدم للأحدث (MOH)">تسلسل النتائج بالتاريخ</th><th>مصدر المتابعة</th></tr></thead><tbody>', 
        !viewWaitingMoh && U.length) {
            var Z = U.length;
            c.page = Math.max(0, Math.min(c.page || 0, Math.max(0, Math.ceil(Z / 150) - 1))), 
            U.slice(150 * c.page, 150 * (c.page + 1)).forEach(function(e) {
                var t = h(e), c = i(e[t]), w = r(c, t), _ = u(e);
                J += "<tr><td>" + l(e.sap || "—") + "</td><td>" + l(e.name || "—") + "</td><td>" + l(e.nid || "—") + '</td><td dir="ltr">' + l(clinicalPersonAge(e)) + "</td><td>" + l(_.job) + "</td><td>" + l(_.group) + "</td><td>" + l(_.building) + "</td><td>" + l(_.department) + "</td><td>" + l(_.activity) + "</td><td>" + l(_.org) + "</td><td>" + l(_.workplace) + "</td><td>" + l(_.empStatus) + "</td><td>" + l(e.phone || "—") + "</td><td>" + l(d(e)) + "</td><td>" + l("function" == typeof geoValue && geoValue(e, 1) || "غير محدد") + ' </td><td title="' + l(window.__clinicalServiceDateInfo(e, t)) + '">' + l(window.__clinicalServiceDateText(e, t)) + "</td><td>" + l(c || "—") + '</td><td><span class="cl44-stage ' + l(w) + '">' + l(a[w] || w) + "</span></td>" + highResultCell(e,"scope") + highResultCell(e,"prostate") + labHistoryCell(e,t) + "<td>" + l(clinicalOriginText(e,t)) + "</td></tr>";
            });
        } else J += '<tr><td colspan="22" style="text-align:center;padding:25px!important;color:#718b9c">' + (viewWaitingMoh ? "جارٍ مطابقة أحدث بيانات MOH لعرض الأرقام النهائية الدقيقة…" : "لا توجد حالات مطابقة.") + '</td></tr>';
        if (J += "</tbody></table></div>", J += '<div class="cl44-pager"><span>' + U.length.toLocaleString("en-US") + " شخص · صفحة " + ((c.page || 0) + 1) + " من " + Math.max(1, Math.ceil(U.length / 150)) + '</span><div><button type="button" id="cl44Prev" ' + (c.page ? "" : "disabled") + '>السابق</button><button type="button" id="cl44Next" ' + (150 * ((c.page || 0) + 1) >= U.length ? "disabled" : "") + ">التالي</button></div></div></div></div>", 
        window.__opmStableView.paint(w, J, ".cl44", {
            viewKey: _
        }), x) {
            const e = w.querySelector(".cl44-scroll");
            e && (e.scrollTop = x[0], e.scrollLeft = x[1]);
        }
        const ee = w.querySelector("#cl44stageMulti");
        if (ee && (ee.open = A, ee.querySelector(".cl44-stage-options").scrollTop = E), 
        L) {
            const e = w.querySelector("#cl44q");
            e.focus({
                preventScroll: !0
            }), null !== j && e.setSelectionRange(j, j);
        }
        document.getElementById("cl44Prev").onclick = () => {
            c.page = Math.max(0, (c.page || 0) - 1), y();
        }, document.getElementById("cl44Next").onclick = () => {
            c.page = (c.page || 0) + 1, y();
        };
        var te = w.querySelector(".cl44-scroll table");
        if (te) {
            window.__orgFilters.bind("clinical-report", te, () => K, y, () => window.exportClinicalReport(te));
            var ne = b(), ie = c.q, re = "بيان المواقع ومراكز السكن — " + b().split(" · ")[0];
            te.setAttribute("data-export-title", "متابعة الفحوصات والإحصائية"), te.__clinicalReport = function() {
                var e = [ [ "SAP", "الاسم", "الرقم القومي", "العمر", "الوظيفة", "المجموعة", "المبنى", "الإدارة", "النشاط", "الدرجة الوظيفية", "Work place", "موقف التشغيل", "رقم التليفون", "مركز السكن", "قرية السكن", "تاريخ فتح الخدمة", "الإجراء", "الحالة", "FIT", "PSA", "تسلسل النتائج بالتاريخ", "مصدر المتابعة" ] ].concat(U.map(function(e) {
                    var t = i(e[h(e)]), c = window.__clinicalServiceDateText(e, h(e)), w = u(e);
                    return [ e.sap || "—", e.name || "—", e.nid || "—", clinicalPersonAge(e), w.job, w.group, w.building, w.department, w.activity, w.org, w.workplace, w.empStatus, e.phone || "—", d(e), "function" == typeof geoValue && geoValue(e, 1) || "غير محدد", c, t || "—", a[r(t, h(e))] || r(t, h(e)), e.fitResult || "—", e.psaResult || "—", labHistoryText(e,h(e)), clinicalOriginText(e,h(e)) ];
                }));
                return {
                    title: ne,
                    search: ie,
                    chartTitle: re,
                    people: e,
                    selectedStats: f(U),
                    chartStats: W
                };
            }, te.__exportData = function() {
                return te.__clinicalReport().people;
            };
        }
        w.querySelectorAll('[data-clinical-origin]').forEach(button=>button.onclick=event=>{event.stopPropagation();c.key=button.dataset.clinicalService;c.origin=c.origin===button.dataset.clinicalOrigin?'':button.dataset.clinicalOrigin;c.stages=[];c.page=0;y();});
        w.querySelectorAll("[data-chip-stage]").forEach(function(e) {
            e.onclick = function(t) {
                t.stopPropagation(), c.page = 0, c.key = e.getAttribute("data-chip-key") || "all";
                var a = e.getAttribute("data-chip-stage") || "";
                c.stages = a ? [ a ] : [], y();
            };
        }), w.querySelectorAll(".fx-card,[data-key].cl44-item").forEach(function(e) {
            e.onclick = function(t) {
                t.target.closest("[data-chip-stage]") || (c.page = 0, c.key = e.getAttribute("data-key") || "all", 
                c.origin = "", c.stages = [], c.site = "", c.residence = "", c.sites.clear(), c.residences.clear(), 
                y());
            };
        }), w.querySelectorAll(".opm175-clinical-card").forEach(function(el) {
            el.onkeydown = function(ev) {
                if (ev.key === "Enter" || ev.key === " ") {
                    ev.preventDefault();
                    el.click();
                }
            };
        }), w.querySelectorAll("[data-ribbon-stage]").forEach(function(e) {
            e.onclick = function() {
                c.page = 0;
                var t = e.getAttribute("data-ribbon-stage");
                "all" === t || 1 === c.stages.length && c.stages[0] === t ? c.stages = [] : c.stages = [ t ], 
                y();
            };
        }), w.onclick = event => {
            const button = event.target.closest?.("[data-site],[data-res-tier]");
            if (!button || !w.contains(button)) return;
            event.preventDefault();
            c.page = 0;
            if (button.hasAttribute("data-res-tier")) {
                const tier = button.dataset.resTier, names = [ ...H ].filter(([, count]) => (count >= 200 ? "top" : count >= 100 ? "high" : count >= 50 ? "mid" : "low") === tier).map(([name]) => name);
                if (!names.length) return;
                const remove = names.every(name => c.residences.has(name));
                for (const name of names) remove ? c.residences.delete(name) : c.residences.add(name);
            } else {
                const site = button.dataset.site || "", res = button.dataset.res || "";
                if (res) c.residences.has(res) ? c.residences.delete(res) : c.residences.add(res); else {
                    c.sites.has(site) ? c.sites.delete(site) : c.sites.add(site);
                    c.residences.clear();
                }
            }
            c.site = c.sites.size === 1 ? [ ...c.sites ][0] : "";
            c.residence = c.residences.size === 1 ? [ ...c.residences ][0] : "";
            y();
        };
        var ae = document.getElementById("cl90ToggleAllRes");
        ae && (ae.onclick = function() {
            c.showAllRes = !c.showAllRes, y();
        });
        var le = document.getElementById("cl44ClearSite");
        le && (le.onclick = function() {
            c.site = "", c.residence = "", c.sites.clear(), c.residences.clear(), y();
        });
        var se = document.getElementById("cl44q");
        se && (se.oninput = function() {
            c.q = this.value;
            c.page = 0;
            y();
        });
        var oe = document.getElementById("cl44stageMulti");
        oe && oe.querySelectorAll("input[data-stage-value]").forEach(function(e) {
            e.onchange = function() {
                c.page = 0;
                var e = this.getAttribute("data-stage-value");
                if ("all" === e) c.stages = []; else {
                    var t = (Array.isArray(c.stages) ? c.stages : []).slice();
                    this.checked ? -1 === t.indexOf(e) && t.push(e) : t = t.filter(function(t) {
                        return t !== e;
                    }), c.stages = t;
                }
                c.site = "", c.residence = "", c.sites.clear(), c.residences.clear(), y();
                var a = document.getElementById("cl44stageMulti");
                a && (a.open = !0);
            };
        }), window.__opmLocationFilters.mount({
            host: w,
            state: c,
            options: {
                sites: $,
                residences: H
            },
            onChange: () => {
                c.site = c.sites.size === 1 ? [ ...c.sites ][0] : "", c.residence = c.residences.size === 1 ? [ ...c.residences ][0] : "", 
                c.page = 0, y();
            }
        }), window.__clinicalLocationFilters = () => ({
            sites: [ ...c.sites ],
            residences: [ ...c.residences ]
        });
        var ce = document.getElementById("cl44reset");
        ce && (ce.onclick = function() {
            c = {
                key: "all",
                origin: "",
                stages: [],
                site: "",
                residence: "",
                q: "",
                page: 0,
                showAllRes: !1,
                sites: new Set,
                residences: new Set
            }, window.__orgFilters.clear("clinical-report"), window.__opmLocationFilters.close(), 
            y();
        });
    }
 var clinicalFrame=0,clinicalTicket=0,lastClinicalKey='',lastClinicalData=null,lastClinicalLength=-1,clinicalPaints=0,clinicalFailures=0;
 function clinicalActive(){return !document.documentElement.classList.contains('el-auth-locked')&&document.body.dataset.activeTab==='clinical'&&document.body.dataset.activeInitiative!=='chronic'&&document.body.dataset.checkupsOpen!=='1'}
 function clinicalKey(){const m=window.__clinicalMOH?.info?.()||{};return JSON.stringify([c.key,c.origin,c.stages,[...c.sites],[...c.residences],c.q,c.page,window.__dataRevision||0,window.__opmReferenceRevision||0,window.__dashboardRegion||'all',window.__banhaQalyoubSubFilter||'all',window.__orgFilters?.revision?.('clinical-report')||0,m.revision||0,m.loaded,!!m.error,window.__mohLab?.info?.().revision||0,!!window.__mohLab?.info?.().loaded,Object.keys(window.__mohLab?.latestFitByNid?.()||{}).length,Object.keys(window.__mohLab?.fitHistoryByNid?.()||{}).length,m.surveyRevision||0,!!m.surveysLoaded,!!m.surveysSettled,clinicalMohSourcesPending()])}
 function y(){
  window.__clinicalNeedsRefresh=true;if(!clinicalActive()||clinicalFrame)return;
  const ticket=clinicalTicket;clinicalFrame=requestAnimationFrame(function(){
   clinicalFrame=0;if(ticket!==clinicalTicket||!clinicalActive())return;
   const data=typeof DATA!=='undefined'?DATA:[],key=clinicalKey(),host=document.getElementById('clinicalFollowup');
   if(!host)return;
   if(lastClinicalKey===key&&lastClinicalData===data&&lastClinicalLength===data.length&&host.querySelector('.cl44')){window.__clinicalNeedsRefresh=false;return}
   const started=performance.now();
   try{
    paintClinical();lastClinicalKey=clinicalKey();lastClinicalData=data;lastClinicalLength=data.length;
    clinicalPaints++;window.__clinicalNeedsRefresh=false;host.querySelector('[data-clinical-error]')?.remove();
   }catch(error){
    clinicalFailures++;window.__clinicalNeedsRefresh=true;
    let note=host.querySelector('[data-clinical-error]');if(!note){note=document.createElement('div');note.dataset.clinicalError='';note.setAttribute('role','alert');host.prepend(note)}
    note.textContent='تعذر تحديث عرض الفحوصات؛ آخر عرض متاح محفوظ. أعد التحديث من زر تحديث البيانات.';
    console.warn('Clinical render failed',{name:error.name||'Error'});
   }finally{window.__clinicalPerformance={paints:clinicalPaints,failures:clinicalFailures,lastRenderMs:Math.round(performance.now()-started)}}
  });
 }
 document.addEventListener('dashboardTabChanged',function(){if(!clinicalActive()){clinicalTicket++;if(clinicalFrame)cancelAnimationFrame(clinicalFrame);clinicalFrame=0;window.__clinicalNeedsRefresh=true}else y()});
 document.addEventListener('dashboardRegionChanged',y);
 document.addEventListener('clinicalMohUpdated',function(){w=null;y()});document.addEventListener('mohLabUpdated',function(){if(window.__mohLab?.info?.().loaded)clinicalMohLabSettled=true;w=null;y()});document.addEventListener('mohLabSettled',function(){clinicalMohLabSettled=true;w=null;y()});
 document.addEventListener('elAuthStateChanged',function(e){if(e.detail?.locked){clinicalTicket++;if(clinicalFrame)cancelAnimationFrame(clinicalFrame);clinicalFrame=0;lastClinicalKey='';lastClinicalData=null;lastClinicalLength=-1;for(const cases of Object.values(newHighCases))cases.clear();const host=document.getElementById('clinicalFollowup');host?.replaceChildren()}else y()});
function k(){ensureClinicalMohFit();window.__clinicalMOH?.restoreSurveys?.();var e=document.getElementById("clinicalPanel");if(e){var t=e.querySelector(":scope > h2");t&&(t.textContent="متابعة الفحوصات"),y()}}function m(){try{var e=document.querySelector('[data-dashboard-pane="clinical"]');e&&(e.classList.contains("active")||"block"===e.style.display)?y():window.__clinicalNeedsRefresh=!0}catch(e){}}document.addEventListener("dataUpdated",function(){w=null;y()}),window.renderClinical=y,window.__renderClinicalLocked=y,window.__clinicalFilter=function(e,t){c.page=0,c.key=e||"all",c.stages=t&&"all"!==t?[t]:[],c.site="",c.residence="",y()},document.addEventListener("click",e=>{const t=document.getElementById("cl44stageMulti");t?.open&&!e.composedPath().includes(t)&&(t.open=!1)}),document.addEventListener("keydown",e=>{if("Escape"===e.key){const e=document.getElementById("cl44stageMulti");e?.open&&(e.open=!1,e.querySelector("summary").focus())}}),document.addEventListener("referenceWorkforceUpdated",m),document.addEventListener("lookupUpdated",function(e){e.detail&&!1===e.detail.loaded||m()}),"loading"===document.readyState?document.addEventListener("DOMContentLoaded",k):k(),setTimeout(k,100)}();
