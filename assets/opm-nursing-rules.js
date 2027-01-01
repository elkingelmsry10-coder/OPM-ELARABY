/* Shared validation for the nurse form, workbook reader and Apps Script. */
var OPMHandoffRules = (() => {
  const maxBytes = 4 * 1024 * 1024;
  const labs = Object.freeze({borg:"معمل البرج", mokhtabar:"معمل المختبر"});
  const goodLab = lab => Object.prototype.hasOwnProperty.call(labs, lab);
  const normalize = value => String(value ?? "").normalize("NFKC").trim().toLowerCase()
    .replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) & 15))
    .replace(/[\u064b-\u065f\u200e\u200f\u061c]/g, "").replace(/[إأآ]/g, "ا")
    .replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/\s+/g," ");
  const dateHeaders = new Set(["تاريخ العمل","تاريخ حضور المعمل","تاريخ الحضور","work date","visit date"].map(normalize));
  const staffHeaders = new Set(["رقم الساب","الساب","SAP","رقم SAP","الرقم القومي","رقم البطاقة","NID","National ID","الاسم","اسم العامل","fullname"].map(normalize));
  function day(value, epoch1904=false) {
    if (typeof value === "number" && Number.isFinite(value) && value >= 30000 && value < 75000)
      return new Date(Date.UTC(epoch1904?1904:1899,epoch1904?0:11,epoch1904?1:30)+Math.floor(value)*86400000).toISOString().slice(0,10);
    const raw = normalize(value);
    let match = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[t ]00:00:00(?:\.0+)?z?)?$/.exec(raw);
    let year, month, date;
    if (match) [,year,month,date] = match.map(Number);
    else {
      match = /^(\d{1,2})([-/.])(\d{1,2})\2(\d{4})$/.exec(raw);
      if (!match) return "";
      const left = Number(match[1]), right = Number(match[3]);
      if (left !== right && left <= 12 && right <= 12) return "";
      [month,date] = left > 12 ? [right,left] : [left,right];
      year = Number(match[4]);
    }
    if (year < 1900 || year > 2100 || month < 1 || month > 12 || date < 1 || date > 31) return "";
    const civil = new Date(Date.UTC(year,month-1,date));
    return civil.getUTCMonth() === month-1 ? civil.toISOString().slice(0,10) : "";
  }
  function inspect(matrices, epoch1904=false, includeDate=true) {
    const dates = new Set();
    let ambiguous = false;
    let records = 0;
    function add(value) {
      if (value == null || String(value).trim() === "") return;
      const date = day(value,epoch1904);
      date ? dates.add(date) : ambiguous = true;
    }
    for (const rows of matrices) {
      let workColumns = [], staffColumns = [];
      for (const row of rows) {
        const headers = row.map(normalize);
        const ids = [], days = [];
        headers.forEach((value,index)=>{
          if (staffHeaders.has(value)) ids.push(index);
          if (!includeDate) return;
          if (dateHeaders.has(value)) days.push(index);
          // Existing portal print header can expose a labelled date in one cell.
          const banner = /^(تاريخ العمل|تاريخ حضور المعمل|work date)\s*[:：]\s*([^|]+)$/.exec(value.split("|")[0].trim());
          if (banner) add(banner[2]);
        });
        if (ids.length) {
          staffColumns = ids;
          workColumns = days;
        } else if (staffColumns.some(index=>String(row[index] ?? "").trim())) {
          records++;
          workColumns.forEach(index=>add(row[index]));
        } else if (days.length && days.length <= 2) {
          days.forEach(index=>{ if (!staffHeaders.has(headers[index+1])) add(row[index+1]); });
        }
      }
    }
    return {records,date:dates.size===1&&!ambiguous?[...dates][0]:"",needsDate:dates.size!==1||ambiguous};
  }
  function verifyZip(bytes) {
    // Bound the work before invoking an Excel reader. Accept standard ZIP32 XLSX only.
    const invalid = () => { throw Error("ملف Excel تالف أو تنسيقه غير مدعوم. اختر ملف XLSX سليمًا."); };
    const length = bytes.length;
    if (length < 22 || length > maxBytes) invalid();
    const octet = index => bytes[index] & 255;
    const two = index => octet(index)+(octet(index+1)*256);
    const four = index => two(index)+(two(index+2)*65536);
    let end = length-22;
    const earliest = Math.max(0,end-65535);
    while (end >= earliest && (four(end)!==0x06054b50 || end+22+two(end+20)!==length)) end--;
    if (end < earliest || two(end+4) || two(end+6) || two(end+8)!==two(end+10)) invalid();
    const count = two(end+10), start = four(end+16);
    if (!count || count>512 || start+four(end+12)!==end) invalid();
    const paths = new Set(), spans = [];
    let cursor = start, expanded = 0;
    for (let index=0;index<count;index++) {
      if (cursor+46>end || four(cursor)!==0x02014b50) invalid();
      const flags=two(cursor+8), method=two(cursor+10), packed=four(cursor+20), size=four(cursor+24);
      const names=two(cursor+28), extra=two(cursor+30), comment=two(cursor+32), local=four(cursor+42);
      if ((flags & 65) || ![0,8].includes(method) || (method===0 && packed!==size) || size>12*1024*1024 ||
          !names || cursor+46+names+extra+comment>end || local+30>start ||
          four(local)!==0x04034b50 || two(local+8)!==method || two(local+6)!==flags || two(local+26)!==names) invalid();
      const content=local+30+names+two(local+28);
      if (content+packed>start || !(flags&8) && (four(local+18)!==packed || four(local+22)!==size)) invalid();
      let path = "";
      for (let j=0;j<names;j++) {
        const code=octet(cursor+46+j);
        if (code!==octet(local+30+j)) invalid();
        path+=String.fromCharCode(code);
      }
      if (!/^[a-zA-Z0-9_./\[\]-]+$/.test(path) || path.startsWith("/") ||
          path.split("/").includes("..") || paths.has(path) || /(?:vbaProject|externalLinks|embeddings|activeX)/i.test(path)) invalid();
      paths.add(path);
      spans.push([local,content+packed]);
      expanded+=size;
      cursor+=46+names+extra+comment;
    }
    spans.sort((a,b)=>a[0]-b[0]);
    if (cursor!==end || expanded>32*1024*1024 || spans.some((span,index)=>index>0 && spans[index-1][1]>span[0]) ||
        !["[Content_Types].xml","xl/workbook.xml","xl/_rels/workbook.xml.rels"].every(path=>paths.has(path))) invalid();
  }
  return Object.freeze({maxBytes,labs,goodLab,day,inspect,verifyZip});
})();
if (typeof module === "object" && module.exports) module.exports=OPMHandoffRules;
