/* OPM startup. Components execute in their original order. */

/* opm-js-bundle-03-v71.js */
try {
;/* opm-v52-opm-numeric-excel-identifiers-v140-597050795ebc.js */
(()=>{"use strict";const e=e=>String(e??"").normalize("NFKC").replace(/[٠-٩]/g,(e=>"٠١٢٣٤٥٦٧٨٩".indexOf(e))).replace(/[۰-۹]/g,(e=>"۰۱۲۳۴۵۶۷۸۹".indexOf(e))).replace(/[\u200e\u200f\ufeff]/g,"").trim(),t=t=>/^(?:sap|رقم sap|كود sap|رقم الساب|الساب|كود الموظف|رقم الموظف|الرقم القومي|رقم قومي|رقم القومي|national id|nationalid|nid)$/.test((t=>e(t).replace(/[أإآ]/g,"ا").replace(/[_\s]+/g," ").toLowerCase())(t));window.__opmNormalizeExcelIds=n=>{const r=window.XLSX?.utils;let o=0;if(!r||!n?.SheetNames)return o;for(const s of n.SheetNames){const c=n.Sheets?.[s];if(!c?.["!ref"])continue;const a=r.decode_range(c["!ref"]),i=new Map;for(let e=a.s.r;e<=Math.min(a.e.r,a.s.r+15);e++)for(let n=a.s.c;n<=a.e.c;n++){const o=c[r.encode_cell({r:e,c:n})];o&&!o.f&&t(o.v)&&i.set(n,e)}for(const[t,n]of i)for(let s=n+1;s<=a.e.r;s++){const n=c[r.encode_cell({r:s,c:t})];if(!n||n.f||"b"===n.t||"e"===n.t)continue;const a=e(n.v).replace(/^'/,"").replace(/\s/g,"").replace(/\.0+$/,"");if(!/^(?:0|[1-9]\d{0,14})$/.test(a))continue;const i=Number(a);Number.isSafeInteger(i)&&("n"===n.t&&n.v===i||o++,n.t="n",n.v=i,n.z="0",n.s&&"object"==typeof n.s&&(n.s={...n.s,numFmt:"0"}),delete n.w)}}return o}})();
;/* opm-v52-export-loader-dc28f1d29ccb.js */
(()=>{"use strict";const e=i=>String(i??"").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,"").replace(/[&<>"']/g,i=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[i])),t=i=>(i=>{let a="";for(i++;i;i=Math.floor((i-1)/26))a=String.fromCharCode(65+(i-1)%26)+a;return a})(i.c)+(i.r+1),n=i=>{const a=String(i).replace(/\$/g,"").match(/^([A-Z]+)(\d+)$/i);if(!a)throw Error("مرجع خلية غير صالح");let m=0;for(const i of a[1].toUpperCase())m=26*m+i.charCodeAt(0)-64;return{r:+a[2]-1,c:m-1}},r=i=>{const a=String(i||"A1").split(":");return{s:n(a[0]),e:n(a[1]||a[0])}},o=(i,a)=>a?t(i)+":"+t(a):"string"==typeof i?i:t(i.s)+":"+t(i.e),s=i=>{const a={};let m=0;return i.forEach((i,g)=>{m=Math.max(m,i?.length||0),(i||[]).forEach((i,m)=>{null!=i&&(a[t({r:g,c:m})]=i instanceof Date?{t:"n",v:(i.getTime()-Date.UTC(1899,11,30))/864e5,z:"dd/mm/yyyy"}:"object"==typeof i&&"v"in i?{...i}:{t:"number"==typeof i?"n":"boolean"==typeof i?"b":"s",v:i})})}),a["!ref"]="A1:"+t({r:Math.max(0,i.length-1),c:Math.max(0,m-1)}),a},l=i=>{if(!i)return"";if(null!=i.w)return i.w;if("n"===i.t&&/[dy]/i.test(i.z||"")&&Number.isFinite(i.v)){const a=new Date(Date.UTC(1899,11,30)+Math.round(864e5*i.v));return[String(a.getUTCDate()).padStart(2,"0"),String(a.getUTCMonth()+1).padStart(2,"0"),a.getUTCFullYear()].join("/")}return i.v??""},i={__nativeOPM:!0,utils:{encode_cell:t,encode_range:o,decode_range:r,aoa_to_sheet:s,sheet_to_json:(i,a={})=>{const m="string"==typeof a.range?r(a.range):r(i["!ref"]),g=[];for(let u=m.s.r;u<=m.e.r;u++){const $=[];for(let g=m.s.c;g<=m.e.c;g++){const m=i[t({r:u,c:g})];$.push(m?!1===a.raw?l(m):m.v??a.defval??"":a.defval??"")}(!1!==a.blankrows||$.some(i=>""!==i))&&g.push($)}if(1===a.header)return g;const u=Array.isArray(a.header)?a.header:g.shift()||[];return g.map(i=>Object.fromEntries(u.map((m,g)=>[m,i[g]??a.defval??""])))},json_to_sheet:(i,a={})=>{const m=a.header?[...a.header]:[];for(const a of i)for(const i of Object.keys(a))m.includes(i)||m.push(i);return s((a.skipHeader?[]:[m]).concat(i.map(i=>m.map(a=>i[a]??""))))},book_new:()=>({SheetNames:[],Sheets:{}}),book_append_sheet:(i,a,m)=>{let g=m=String(m||"Sheet"+(i.SheetNames.length+1)).replace(/[\[\]:*?\/\\]/g,"_").slice(0,31)||"Sheet",u=1;for(;i.Sheets[g];)g=m.slice(0,27)+"_"+u++;return i.SheetNames.push(g),i.Sheets[g]=a,g}}},a=new TextEncoder,m=Uint32Array.from({length:256},(i,a)=>{let m=a;for(let i=0;i<8;i++)m=1&m?3988292384^m>>>1:m>>>1;return m>>>0}),p=async i=>{let a=4294967295;for(let g=0;g<i.length;g++)a=m[255&(a^i[g])]^a>>>8,g&&g%524288==0&&await h();return(4294967295^a)>>>0},c=(i,a)=>{const m=new Uint8Array(i);return a(new DataView(m.buffer)),m},h=()=>new Promise(i=>setTimeout(i,0)),f=i=>{const a=String(i?.rgb||i||"").replace("#","");return/^[\da-f]{6}$/i.test(a)?"FF"+a:/^[\da-f]{8}$/i.test(a)?a:"FF172B3A"};async function d(i){window.__opmNormalizeExcelIds?.(i);const m=[],g="http://schemas.openxmlformats.org/spreadsheetml/2006/main",u="http://schemas.openxmlformats.org/officeDocument/2006/relationships",$=[{name:"Arial",sz:11}],w=[null,{patternType:"gray125"}],y=[{}],b=[],k=[{}],x=i=>{const a=new Map(i.map((i,a)=>[JSON.stringify(i),a]));return m=>{const g=JSON.stringify(m);return a.has(g)||(a.set(g,i.length),i.push(m)),a.get(g)}},v=x($),T=x(w),U=x(y),_=x(b),F=x(k);function S(i){const a=i.s&&"object"==typeof i.s?i.s:{},m=i.z||a.numFmt;return F({fontId:a.font?v(a.font):0,fillId:a.fill?T(a.fill):0,borderId:a.border?U(a.border):0,alignment:a.alignment||{},numFmtId:"number"==typeof m?m:"string"==typeof m?164+_(m):0})}const I=i.SheetNames||[];if(!I.length)throw Error("لا توجد أوراق للتصدير");for(let a=0;a<I.length;a++){const $=i.Sheets[I[a]],w=r($["!ref"]);if(w.e.r>=1048576||w.e.c>=16384)throw Error("البيانات تتجاوز سعة ورقة Excel؛ قسّم الاختيار إلى نطاقات أصغر.");const y=$["!freeze"]||{},b=Math.max(0,Number(y.ySplit??1)),k=Math.max(0,Number(y.xSplit||0));let v=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="${g}" xmlns:r="${u}"><dimension ref="${e($["!ref"]||"A1")}"/><sheetViews><sheetView workbookViewId="0" rightToLeft="1">${b||k?`<pane xSplit="${k}" ySplit="${b}" topLeftCell="${t({r:b,c:k})}" activePane="${k?"bottomRight":"bottomLeft"}" state="frozen"/>`:""}</sheetView></sheetViews>`;const T=$["!cols"];T?.length&&(v+="<cols>"+T.map((i,a)=>`<col min="${a+1}" max="${a+1}" width="${Math.max(3,Math.min(100,i.wch||i.width||(i.wpx?i.wpx/7:18)))}" customWidth="1"/>`).join("")+"</cols>"),v+="<sheetData>";const U=[];for(let i=w.s.r;i<=w.e.r;i++){const a=$["!rows"]?.[i]?.hpt;v+=`<row r="${i+1}"${a?` ht="${a}" customHeight="1"`:""}>`;for(let a=w.s.c;a<=w.e.c;a++){const m=t({r:i,c:a}),g=$[m];if(!g)continue;let u=g.v??"",w=g.t;const y=S(g);g.l?.Target&&U.push({ref:m,target:g.l.Target}),g.f?v+=`<c r="${m}" s="${y}" t="str"><f>${e(g.f)}</f><v>${e(u)}</v></c>`:"n"===w&&"number"==typeof u&&Number.isFinite(u)?v+=`<c r="${m}" s="${y}"><v>${u}</v></c>`:v+="b"===w?`<c r="${m}" s="${y}" t="b"><v>${u?1:0}</v></c>`:`<c r="${m}" s="${y}" t="inlineStr"><is><t xml:space="preserve">${e(u)}</t></is></c>`}v+="</row>",i%300==299&&await h()}v+="</sheetData>",$["!autofilter"]?.ref&&(v+=`<autoFilter ref="${e($["!autofilter"].ref)}"/>`),$["!merges"]?.length&&(v+=`<mergeCells count="${$["!merges"].length}">`+$["!merges"].map(i=>`<mergeCell ref="${e(o(i))}"/>`).join("")+"</mergeCells>"),U.length&&(v+="<hyperlinks>"+U.map((i,a)=>`<hyperlink ref="${i.ref}" r:id="rId${a+1}"/>`).join("")+"</hyperlinks>",m.push([`xl/worksheets/_rels/sheet${a+1}.xml.rels`,`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${U.map((i,a)=>`<Relationship Id="rId${a+1}" Type="${u}/hyperlink" Target="${e(i.target)}" TargetMode="External"/>`).join("")}</Relationships>`])),m.push([`xl/worksheets/sheet${a+1}.xml`,v+"</worksheet>"]),await h()}let C=`<styleSheet xmlns="${g}">`+(b.length?`<numFmts count="${b.length}">${b.map((i,a)=>`<numFmt numFmtId="${164+a}" formatCode="${e(i)}"/>`).join("")}</numFmts>`:"");C+=`<fonts count="${$.length}">${$.map(i=>`<font><sz val="${Number(i.sz)||11}"/><name val="${e(i.name||"Arial")}"/>${i.bold?"<b/>":""}${i.italic?"<i/>":""}${i.color?`<color rgb="${f(i.color)}"/>`:""}</font>`).join("")}</fonts><fills count="${w.length}">${w.map(i=>i?"gray125"===i.patternType?'<fill><patternFill patternType="gray125"/></fill>':`<fill><patternFill patternType="solid"><fgColor rgb="${f(i.fgColor||i.bgColor||"FFFFFFFF")}"/><bgColor indexed="64"/></patternFill></fill>`:'<fill><patternFill patternType="none"/></fill>').join("")}</fills><borders count="${y.length}">${y.map(i=>"<border>"+["left","right","top","bottom","diagonal"].map(a=>i[a]?.style?`<${a} style="${e(i[a].style)}"><color rgb="${f(i[a].color||"FFDDE5EB")}"/></${a}>`:`<${a}/>`).join("")+"</border>").join("")}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${k.length}">`,C+=k.map(i=>{const a=i.alignment||{},m={...a,vertical:"center"===a.vertical?"center":a.vertical||"center",readingOrder:2};return`<xf numFmtId="${i.numFmtId||0}" fontId="${i.fontId||0}" fillId="${i.fillId||0}" borderId="${i.borderId||0}" xfId="0" applyAlignment="1" applyNumberFormat="1"><alignment ${Object.entries(m).filter(([i])=>["horizontal","vertical","wrapText","textRotation","indent","shrinkToFit","readingOrder"].includes(i)).map(([i,a])=>`${i}="${"boolean"==typeof a?a?1:0:e(a)}"`).join(" ")}/></xf>`}).join("")+'</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>',m.push(["xl/styles.xml",C],["xl/workbook.xml",`<workbook xmlns="${g}" xmlns:r="${u}"><sheets>${I.map((i,a)=>`<sheet name="${e(i)}" sheetId="${a+1}" r:id="rId${a+1}"/>`).join("")}</sheets></workbook>`],["xl/_rels/workbook.xml.rels",`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${I.map((i,a)=>`<Relationship Id="rId${a+1}" Type="${u}/worksheet" Target="worksheets/sheet${a+1}.xml"/>`).join("")}<Relationship Id="rId${I.length+1}" Type="${u}/styles" Target="styles.xml"/></Relationships>`],["_rels/.rels",`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${u}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],["[Content_Types].xml",`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${I.map((i,a)=>`<Override PartName="/xl/worksheets/sheet${a+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`]);const j=[],E=[];let N=0;for(const[i,g]of m){const m=a.encode(i),u=a.encode(g);let $=u,w=0;if(window.CompressionStream)try{const i=new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer());i.length<u.length&&($=i,w=8)}catch{}const y=await p(u),b=c(30,i=>{i.setUint32(0,67324752,!0),i.setUint16(4,20,!0),i.setUint16(6,2048,!0),i.setUint16(8,w,!0),i.setUint32(14,y,!0),i.setUint32(18,$.length,!0),i.setUint32(22,u.length,!0),i.setUint16(26,m.length,!0)});j.push(b,m,$),E.push(c(46,i=>{i.setUint32(0,33639248,!0),i.setUint16(4,20,!0),i.setUint16(6,20,!0),i.setUint16(8,2048,!0),i.setUint16(10,w,!0),i.setUint32(16,y,!0),i.setUint32(20,$.length,!0),i.setUint32(24,u.length,!0),i.setUint16(28,m.length,!0),i.setUint32(42,N,!0)}),m),N+=b.length+m.length+$.length,await h()}const R=E.reduce((i,a)=>i+a.length,0);return new Blob([...j,...E,c(22,i=>{i.setUint32(0,101010256,!0),i.setUint16(8,m.length,!0),i.setUint16(10,m.length,!0),i.setUint32(12,R,!0),i.setUint32(16,N,!0)})],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"})}window.__opmCreateWorkbook=d;let g=null;window.__opmWriteWorkbook=(i,a)=>g||(g=(async()=>{window.__opmExportBusy=!0;try{const m=await d(i),g=URL.createObjectURL(m),u=document.createElement("a");return u.href=g,u.download=String(a||"البيانات.xlsx").replace(/[\\/:*?"<>|]/g,"_"),document.body.append(u),u.click(),u.remove(),setTimeout(()=>URL.revokeObjectURL(g),3e4),!0}finally{window.__opmExportBusy=!1,g=null}})()),document.addEventListener("click",i=>{if(!window.__opmExportBusy)return;const a=i.target.closest?.("button,a");a&&/excel|xlsx|تصدير/i.test((a.id||"")+" "+a.textContent)&&(i.preventDefault(),i.stopImmediatePropagation())},!0),i.writeFile=window.__opmWriteWorkbook,window.XLSX=window.XLSX||i,window.__ensureExportLibraries=()=>Promise.resolve(window.XLSX)})();
;/* opm-v52-opm-date-control-v144-f53b42d86fcf.js */
(()=>{"use strict";function e(){const e=document.getElementById("surveyProdDate");if(!e||e.closest(".opm-date-control"))return;const t=document.createElement("span");t.className="opm-date-control",e.before(t),t.append(e);const n=document.createElement("button");n.type="button",n.className="opm-calendar-button",n.setAttribute("aria-label","فتح تقويم تاريخ الاستبيانات"),n.setAttribute("aria-controls",e.id),n.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="16" rx="3"/><path d="M8 3v4m8-4v4M4 11h16m-11 4h2m2 0h2"/></svg>',n.addEventListener("click",(()=>{e.focus({preventScroll:!0});try{e.showPicker?.()}catch{}})),t.append(n)}document.addEventListener("DOMContentLoaded",e,{once:!0})})();
;
} catch (error) {
  console.error("OPM startup: opm-js-bundle-03-v71.js", error);
}

/* opm-js-bundle-04-v71.js */
try {
;/* opm-v52-opm-lab-outcomes-v190-657de549a9a1.js */
(()=>{"use strict";const e=e=>String(e??"").normalize("NFKC").replace(/[٠-٩]/g,(e=>"٠١٢٣٤٥٦٧٨٩".indexOf(e))).replace(/[۰-۹]/g,(e=>"۰۱۲۳۴۵۶۷۸۹".indexOf(e))).replace(/[\u200b-\u200f\uFEFF]/g,"").trim(),r=r=>e(r).replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").toLowerCase();function t(r){let t=e(r).replace(/٬/g,",").replace(/٫/g,".").replace(/≤/g,"<=").replace(/≥/g,">=");t=t.replace(/^(?:total\s*)?psa\s*[:=]?\s*/i,""),t=t.replace(/\b(?:ng\s*\/\s*m[lL]|[uµμ]g\s*\/\s*[lL])\b/gi,""),t=t.replace(/\(\s*(?:h|hh|high|positive|abnormal|مرتفع|ايجابي|إيجابي)\s*\)/gi,""),t=t.replace(/(?:\s+(?:h|hh|high|positive|abnormal|مرتفع|ايجابي|إيجابي))+$/gi,""),t=t.replace(/[*!]+$/g,"").replace(/\.$/,"").trim(),/^\d{1,3}(?:,\d{3})+(?:\.\d+)?$/.test(t)?t=t.replace(/,/g,""):/^\d+,\d{1,3}$/.test(t)&&(t=t.replace(",","."));const a=t.match(/^(<=|>=|<|>)?\s*(\d+(?:\.\d+)?|\.\d+)$/);return a?{value:Number(a[2]),operator:a[1]||"="}:null}window.__opmLabOutcome=Object.freeze({classify:function(a,n){const s=n?.["FIT"===a?"fitResult":"psaResult"],i=r(s),l=t(s),o=(r,t,a={})=>({status:r,reason:t,raw:e(s),...a});if(!i||/^(?:—|-|null|undefined|none|n\/?a|not done|not needed|pending|مطلوب|قيد التنفيذ|جاري التنفيذ|لا يوجد(?: تحليل)?|لم تظهر النتيجه|تم سحب psa)$/.test(i))return o("none","لم تُسجّل نتيجة قابلة للتقييم");if("PSA"===a){const e=r(n.psaTestType||n.psaKind||"");if(/free|ratio|حر|نسبه/.test(e))return o("review","يحتاج مرجع نوع التحليل؛ لا يُطبّق حد Total PSA على الحر أو النسبة");const t=r(n.psaUnit||"").replace(/\s/g,"");if(t&&!/^(?:ng\/ml|[uµμ]g\/l)$/.test(t))return o("review","وحدة PSA غير متوافقة مع حد ng/mL")}const p=r(n?.["FIT"===a?"fitResultFlag":"psaResultFlag"]||n?.["FIT"===a?"fitFlag":"psaFlag"]);if("PSA"===a&&l&&("="===l.operator||">"===l.operator||">="===l.operator)&&l.value>=4)return o("suspect","Total PSA ≥4 ng/mL وفق قاعدة فرز الموقع",{number:l.value,operator:l.operator,limit:4,basis:"site-screening"});if(/^(?:h|hh|high|positive|abnormal|مرتفع|ايجابي)$/.test(p))return o("suspect","علامة ارتفاع أو إيجابية مسجّلة من المعمل",{basis:"lab-flag"});if(/^(?:n|normal|negative|سليم|طبيعي|سلبي)$/.test(p))return o("normal","علامة ضمن المرجع مسجّلة من المعمل",{basis:"lab-flag"});if(/^(?:negative|normal|non[- ]?reactive|not positive|سلبي|سلبى|سليم|طبيعي)(?:$|[\s.،,:;])/i.test(i))return o("normal","نتيجة سلبية أو ضمن الطبيعي مسجّلة");if(/positive|suspicious|suspicion|abnormal|high|مرتفع|ايجاب|اشتباه|غير طبيعي/.test(i))return o("suspect","نتيجة موصوفة صراحةً بأنها مرتفعة أو إيجابية");if(!l)return o("review","النص غير قابل للتقييم؛ لا يُحوّل تلقائيًا إلى سليم");const c="PSA"===a?t(n.psaReferenceHigh):null;if("PSA"===a&&e(n.psaReferenceHigh)&&(!c||!["=","<","<="].includes(c.operator)))return o("review","حد مرجع المعمل المسجّل غير قابل للتقييم");const u="FIT"===a?117:c?Math.min(c.value,4):4,g="PSA"===a&&!c,m="FIT"===a?"حد FIT الحالي في النظام: 117":g?"حد الفرز المعتمد لـTotal PSA: 4 ng/mL فأكثر، مع مراعاة المرجع إن كان أقل":"الحد الأعلى المسجّل في مرجع المعمل: "+u+" ng/mL";let f="review";const v=l.value,h=l.operator;return"="===h?f=v>=u?"suspect":"normal":"<"===h?f=v<=u?"normal":"review":"<="===h?f=v<u?"normal":"review":(">"===h||">="===h)&&(f=v>=u?"suspect":"review"),o(f,"review"===f?"النتيجة حدّية بصيغة مقارنة؛ يلزم مرجع أو رقم أوضح":m,{number:v,operator:h,limit:u,basis:g?"general-screening":c?"lab-reference":"existing-fit-rule",general:g})},numeric:t,revision:190,ruleText:e=>"FIT"===e?"FIT: حد النظام الحالي ≥117، أو علامة إيجابية من المعمل.":"Total PSA: في هذا البرنامج الاشتباه يبدأ عند ≥4 ng/mL، أو مرجع معمل أقل. هذا فرز للمتابعة وليس تشخيصًا بالسرطان."})})();
;/* opm-v52-opm-people-v190-15204fee8d19.js */
(() => {
  "use strict";
  // The identity index is read by the overview and by synchronous exports.
  // Both consumers exhaust the same iterator. Never publish a partial index.
  const empty = Object.freeze([]);
  const norm = value => window.__opmNormalizeId ? window.__opmNormalizeId(value) :
    String(value ?? "").replace(/[٠-٩]/g, c => "٠١٢٣٤٥٦٧٨٩".indexOf(c))
      .replace(/[\s'\u200e\u200f\uFEFF]/g, "").replace(/\.0+$/, "");
  const fingerprint = () => {
    const ref = window.__REFERENCE_WORKFORCE__ || empty;
    const master = window.__ALL_DATA_MASTER || empty;
    return [ref, master, ref.length, master.length, window.__opmReferenceRevision || 0,
      window.__dataRevision || 0, window.__opmAuthSid?.()];
  };
  let current = null;
  const equal = (a, b) => a.every((value, i) => value === b[i]);
  function sync(steps) {
    let task;
    do { task = steps.next(); } while (!task.done);
    return task.value;
  }
  function* identityIndex() {
    const signature = fingerprint();
    if (current && equal(signature, current.signature)) return current;
    const [ref, master] = signature, byNid = new Map(), bySap = new Map();
    function append(row) {
      const sap = norm(row.sap), nid = norm(row.nid ?? row.nationalId);
      if (!sap || !/^\d{14}$/.test(nid)) return;
      if (!byNid.has(nid)) byNid.set(nid, new Set());
      if (!bySap.has(sap)) bySap.set(sap, new Set());
      byNid.get(nid).add(sap);
      bySap.get(sap).add(nid);
    }
    let i = 0;
    for (const row of ref) {
      append(row);
      if (++i % 320 === 0) yield;
    }
    // Only identities absent from BOTH reference columns can be completed
    // from the master. Keep conflicting master rows together for review.
    const knownNids = new Set(byNid.keys()), knownSaps = new Set(bySap.keys());
    for (const row of master) {
      if (!knownNids.has(norm(row.nid ?? row.nationalId)) && !knownSaps.has(norm(row.sap))) append(row);
      if (++i % 320 === 0) yield;
    }
    const built = {signature, byNid, bySap};
    if (equal(signature, fingerprint())) current = built;
    return built;
  }
  function keyFor(row, local, index) {
    const sap = norm(row?.sap || row?.SAP), nid = norm(row?.nid ?? row?.nationalId);
    const ids = index.byNid.get(nid) || local?.get(nid), cards = index.bySap.get(sap);
    if (ids?.size > 1 || cards?.size > 1 || (sap && nid && cards?.size && !cards.has(nid)) ||
        (sap && ids?.size && !ids.has(sap))) return null;
    if (sap) return "s:" + sap;
    if (!/^\d{14}$/.test(nid)) return null;
    if (ids?.size !== 1) return "n:" + nid;
    const matched = ids.values().next().value;
    return (index.bySap.get(matched)?.size || 0) > 1 ? null : "s:" + matched;
  }
  function* countSteps(input) {
    const rows = Array.isArray(input) ? input : [];
    if (!rows.length) return {count:0, unverified:0};
    const local = new Map(), keys = new Set();
    const index = yield* identityIndex();
    let i = 0, unverified = 0;
    for (const row of rows) {
      const sap = norm(row.sap || row.SAP), nid = norm(row.nid ?? row.nationalId);
      if (sap && /^\d{14}$/.test(nid)) {
        if (!local.has(nid)) local.set(nid, new Set());
        local.get(nid).add(sap);
      }
      if (++i % 320 === 0) yield;
    }
    for (const row of rows) {
      const key = keyFor(row, local, index);
      if (key) keys.add(key);
      else unverified++;
      if (++i % 320 === 0) yield;
    }
    return {count:keys.size, unverified};
  }
  window.__opmPersonKey = (row, local) => keyFor(row, local, sync(identityIndex()));
  window.__opmCountPeopleSteps = countSteps;
  window.__opmCountPeople = list => sync(countSteps(list));
  window.OPMSessionModules.subscribe(event => {
    if (event.detail?.locked) current = null;
  });
})();

;
} catch (error) {
  console.error("OPM startup: opm-js-bundle-04-v71.js", error);
}

/* opm-v52-prepaint-state-sync-125fb00f6489.js */
try {
!function(){try{var t=document.documentElement.getAttribute("data-dashboard-region")||localStorage.getItem("dashboardRegion")||"all";["all","قويسنا","بنها_قليوب","باقي_المواقع"].indexOf(t)<0&&(t="all");var e=document.documentElement.getAttribute("data-dashboard-initiative")||localStorage.getItem("activeInitiative")||"oncology";"oncology"!==e&&"chronic"!==e&&(e="oncology"),"باقي_المواقع"===t&&(e="oncology"),window.__dashboardRegion=t,document.body.setAttribute("data-active-region",t),document.body.setAttribute("data-active-initiative",e)}catch(t){document.body.setAttribute("data-active-region","all"),document.body.setAttribute("data-active-initiative","oncology")}}();
;
} catch (error) {
  console.error("OPM startup: opm-v52-prepaint-state-sync-125fb00f6489.js", error);
}
