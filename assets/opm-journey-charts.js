(()=>{"use strict";
const e=new Intl.NumberFormat("en-US"),
      t=new Intl.NumberFormat("en-US",{maximumFractionDigits:1}),
      a=e=>Number.isSafeInteger(e)&&e>=0,
      r=t=>a(t)?e.format(t):"—",
      n=(e,t)=>a(e)&&a(t)&&t>0&&e<=t?100*e/t:null,
      s=e=>e.every(a)?e.reduce(((e,t)=>e+t),0):null,
      l={fit:"FIT · القولون",psa:"PSA · البروستاتا"};

function d(title,sub,body,cls=""){
  return `<section class="jc-card ${cls}"><header><h4>${title}</h4>${sub?`<p>${sub}</p>`:""}</header>${body}</section>`;
}

function splitBlock(items,total){
  if(!a(total)||!items.every((([,v])=>a(v)))||s(items.map((([,v])=>v)))!==total)return "";
  const bar=items.map((([,v,c])=>`<i class="${c}" style="--jc-width:${n(v,total)??0}%"></i>`)).join("");
  const pills=items.map((([lbl,v,c])=>{
    const pct=n(v,total);
    return `<div class="jc-pill ${c}"><span class="jc-pill-lbl"><i class="${c}" aria-hidden="true"></i>${lbl}</span><strong class="jc-pill-val"><bdi>${r(v)}</bdi></strong><small class="jc-pill-pct">${null===pct?"0%":t.format(pct)+"%"}</small></div>`;
  })).join("");
  return `<div class="jc-split"><div class="jc-track" aria-hidden="true">${bar}</div><div class="jc-pills">${pills}</div></div>`;
}

window.OPMJourneyCharts=Object.freeze({
  details:function(page,ctx){
    if("tests"!==page)return "";
    const keys=Object.keys(l).filter((k=>"all"===ctx.kind||ctx.kind===k));

    const stagesBody=keys.map((k=>{
      const x=ctx.tests[k];
      if(!x)return "";
      return `<div class="jc-chart-group"><div class="jc-group-head"><h5><bdi>${l[k]}</bdi></h5><span class="jc-total-badge">المفتوح <bdi>${r(x.opened)}</bdi></span></div>${splitBlock([["نتيجة مسجّلة",x.recorded,"teal"],["نُفّذ بلا نتيجة",x.awaiting,"blue"],["لم يُنفّذ",x.notPerformed,"amber"]],x.opened)}</div>`;
    })).join("");

    const resultsBody=keys.map((k=>{
      const x=ctx.tests[k];
      if(!x)return "";
      const items=[["سلبي / ضمن الحد",x.negative,"teal"],["إيجابي / مرتفع",x.positive,"amber"]];
      if(x.review>0)items.push(["مراجعة",x.review,"purple"]);
      const sumRec=x.review>0?x.recorded:(x.negative+x.positive);
      return `<div class="jc-chart-group"><div class="jc-group-head"><h5><bdi>${l[k]}</bdi></h5><span class="jc-total-badge">المسجّلة <bdi>${r(x.recorded)}</bdi></span></div>${splitBlock(items,sumRec)}</div>`;
    })).join("");

    if(!stagesBody&&!resultsBody)return "";
    return `<div class="jc-report jc-detail"><div class="jc-grid">${stagesBody?d("مراحل تنفيذ التحاليل","توزيع الحالات المفتوحة حسب المرحلة لكل تحليل",stagesBody,"jc-lane-tests"):""}${resultsBody?d("توزيع النتائج المسجّلة","تصنيف النتائج المعتمدة (سلبي مقابل مرتفع)",resultsBody,"jc-lane-results"):""}</div></div>`;
  }
});
})();
