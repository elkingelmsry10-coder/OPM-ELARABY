(() => {
  "use strict";

  const number = new Intl.NumberFormat("en-US");
  const isCount = value => Number.isSafeInteger(value) && value >= 0;
  const n = value => isCount(value) ? number.format(value) : "—";
  const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
  const detailRow = ([label, value]) => `<div><dt>${esc(label)}</dt><dd><bdi>${n(value)}</bdi></dd></div>`;
  const drill = (page, label, filter = "") => `<button class="jx-action" type="button" data-jy-page="${page}" data-jy-drill ${filter}>${label}</button>`;

  const testNames = { fit: "الدم الخفي في البراز", psa: "تحليل البروستاتا" };
  const clinicalLabels = {
    scope: "منظار القولون", prostate: "تأكيد البروستاتا", cervix: "عنق الرحم",
    lung: "أشعة الرئة", smoking: "الإقلاع عن التدخين"
  };

  function count(value, unit = "") {
    return `<span class="jx-value"><bdi>${n(value)}</bdi>${unit ? `<small>${unit}</small>` : ""}</span>`;
  }

  function node(id, label, content, className = "") {
    return `<button type="button" class="jx-node ${className}" data-jx-node="${id}" aria-haspopup="dialog">
      <span class="jx-node-label">${label}</span>${content}
    </button>`;
  }

  function badge(value, label) {
    return `<span class="jx-badge"><bdi>${n(value)}</bdi><span>${label}</span></span>`;
  }

  function status(value, label, className = "") {
    return `<span class="${className}"><bdi>${n(value)}</bdi> <small>${label}</small></span>`;
  }

  function wire(className, content = "") {
    return `<div class="jx-wire ${className}">${content}</div>`;
  }

  function chart(model) {
    const cohort = model.cohort;
    const survey = model.survey;
    const surveyCount = survey?.people ?? cohort?.surveyPeople;
    const surveyRecords = survey?.questionnaires ?? cohort?.surveyRecords;
    const follow = cohort?.follow;
    const linked = model.links?.withTests;
    const details = {
      survey: {
        title: "الاستبيانات",
        rows: [
          ["أشخاص لديهم استبيان", surveyCount],
          ["سجلات الاستبيان", surveyRecords],
          ["أشخاص داخل المجموعة", survey?.uniqueInside ?? survey?.inside ?? cohort?.insidePeople],
          ["أشخاص خارج المجموعة", survey?.uniqueOutside ?? survey?.outside],
          ["من أصحاب الاستبيان لديهم تحليل مفتوح", linked]
        ],
        action: drill("survey", "صفحة الاستبيانات")
      },
      follow: {
        title: "المتابعة بعد نتيجة مرتفعة",
        rows: [
          ["أشخاص بنتيجة مرتفعة", follow?.highTotalPersons],
          ["متابعة موثّقة", follow?.documented],
          ["دون متابعة موثّقة", follow?.withoutEvidence],
          ["فحص مسجّل بعد نتيجة مرتفعة", model.links?.exams?.afterHigh?.people]
        ],
        action: drill("clinical", "صفحة الفحوصات والمتابعة")
      },
      labs: {
        title: "النتائج المسجّلة حسب المعمل",
        rows: model.providers.map(({ label, data }) => [label, data?.recorded]),
        action: drill("labs", "صفحة المعامل"),
        note: "الأعداد سجلات نتائج حسب سنة فتح التحليل."
      },
      method: {
        title: "طريقة قراءة الشجرة",
        note: "الخط المتصل يبيّن مراحل التحاليل كما يحصيها المصدر. الخط المتقطع يبيّن الربط أو التجميع على مستوى الأشخاص. اختيار السنة يتبع سنة اعتماد الاستبيان أو سنة فتح التحليل أو سنة الاستبيان للفحوصات والمتابعة. قد يظهر الشخص في أكثر من خدمة. الشرطة تعني أن القيمة غير متاحة."
      }
    };
    const tracks = Object.entries(testNames).map(([kind, name]) => {
      const test = model.tests[kind];
      const base = cohort?.tests?.[kind];
      const opened = test?.opened ?? base?.requested;
      const performed = test?.performed ?? base?.executedPeople;
      const recorded = test?.recorded ?? base?.resultPeople;
      const elevated = test?.positive ?? base?.highPeople;
      const resultLabel = test ? "نتيجة مسجّلة" : "لديهم نتيجة";
      const entryLabel = test ? "سجل مفتوح" : "شخص مطلوب له";
      const action = drill("tests", "صفحة التحاليل", `data-jy-kind="${kind}"`);
      details[kind] = {
        title: `تحليل ${kind.toUpperCase()} · ${name}`,
        rows: [
          [test ? "سجلات مفتوحة" : "أشخاص لديهم طلب", opened],
          [test ? "سجلات نُفّذت" : "أشخاص بتنفيذ مسجّل", performed],
          ["لم يُنفّذ", test?.notPerformed],
          ["نُفّذ دون نتيجة", test?.awaiting ?? base?.awaiting]
        ],
        action
      };
      details[`${kind}-result`] = {
        title: `نتائج ${kind.toUpperCase()}`,
        rows: [
          [test ? "نتائج مسجّلة" : "أشخاص لديهم نتيجة", recorded],
          ["إيجابي / مرتفع", elevated],
          ["سلبي / ضمن الحد", test?.negative],
          ["قيد المراجعة", test?.review]
        ],
        action
      };
      const pending = test ? `<span class="jx-remaining">${status(test.notPerformed, "لم يُنفّذ")}${status(test.awaiting, "بلا نتيجة")}</span>` : "";
      const outcomes = test ? `<span class="jx-outcomes">${status(test.negative, "ضمن الحد")}${status(elevated, "مرتفع", "jx-elevated")}${status(test.review, "مراجعة")}</span>`
        : `<span class="jx-outcomes jx-outcomes-basic">${status(elevated, "مرتفع / إيجابي", "jx-elevated")}</span>`;
      return `
        ${node(kind, `<bdi>${kind.toUpperCase()}</bdi>`, count(opened, entryLabel) + pending, `jx-input jx-${kind}`)}
        ${wire(`jx-stage jx-${kind}`, badge(performed, "نُفّذ"))}
        ${node(`${kind}-result`, `نتائج <bdi>${kind.toUpperCase()}</bdi>`, `
          ${count(recorded, resultLabel)}
          ${outcomes}`, `jx-result jx-${kind}`)}`;
    }).join("");
    const exams = Object.entries(clinicalLabels).map(([key, label]) => {
      const exam = cohort?.services?.[key];
      const paths = model.links?.paths?.[key];
      details[key] = {
        title: model.services[key],
        rows: [
          ["أشخاص مسجّلون للخدمة", exam?.people],
          ["مكتمل", exam?.completed],
          ["نتيجة مسجّلة", exam?.result],
          ["فحص بعد نتيجة مرتفعة", paths?.afterHigh?.people],
          ["فحص دون تحليل مسجّل", paths?.noTests?.people]
        ],
        action: drill("clinical", "صفحة الفحوصات والمتابعة", `data-jy-service="${key}"`)
      };
      return node(key, label, count(exam?.completed), "jx-exam");
    }).join("");
    const templates = Object.entries(details).map(([id, detail]) => `<template data-jx-detail="${id}">
      <h4 id="jxDetailTitle">${esc(detail.title)}</h4>
      ${detail.rows ? `<dl class="jx-detail-list">${detail.rows.map(detailRow).join("")}</dl>` : ""}
      ${detail.note ? `<p>${detail.note}</p>` : ""}
      ${detail.action || ""}
    </template>`).join("");
    return `<section class="jx-board" aria-label="مسار رحلة الكشف" dir="rtl">
      <div class="jx-view" data-jy-scroll="executive" tabindex="0" role="region" aria-label="شجرة رحلة الكشف الأفقية">
        <div class="jx-graph">
          <span class="jx-heading jx-heading-survey">الاستبيان</span>
          <span class="jx-heading jx-heading-tests">التحاليل</span>
          <span class="jx-heading jx-heading-results">النتائج <button class="jx-labs" type="button" aria-haspopup="dialog" data-jx-node="labs">المعامل</button></span>
          <span class="jx-heading jx-heading-follow">المتابعة</span>

          ${node("survey", "لديهم استبيان", count(surveyCount, "شخصًا"), "jx-root")}
          ${wire("jx-branches jx-dashed", `<i aria-hidden="true"></i><i aria-hidden="true"></i>${badge(linked, isCount(linked) ? "لديهم تحليل" : "الربط غير متاح")}`)}
          ${tracks}
          ${wire("jx-merge jx-dashed", '<i aria-hidden="true"></i><i aria-hidden="true"></i>')}
          ${node("follow", "بعد ارتفاع النتيجة", `
            ${count(follow?.highTotalPersons, "شخصًا")}
            <span class="jx-follow-row jx-documented">${count(follow?.documented)}<span>متابعة موثّقة</span></span>
            <span class="jx-follow-row jx-pending">${count(follow?.withoutEvidence)}<span>دون متابعة موثّقة</span></span>`, "jx-follow")}
          ${wire("jx-clinical-line jx-dashed")}
          <section class="jx-exams" aria-label="مؤشرات الفحوصات المكتملة">
            <h4>الفحوصات <small>مكتمل</small></h4>
            <div class="jx-exam-grid">${exams}</div>
          </section>
        </div>
      </div>
      <footer class="jx-foot">
        <span><i aria-hidden="true"></i>${model.hasAnalytics ? "مراحل السجلات" : "مراحل التحاليل بالأشخاص"}</span>
        <span class="jx-dotted"><i aria-hidden="true"></i>ربط الأشخاص</span>
        <span class="jx-mobile-hint">اسحب الشجرة أفقيًا</span>
        <button type="button" class="jx-method" aria-haspopup="dialog" data-jx-node="method">طريقة الحساب</button>
      </footer>
      <dialog class="jx-dialog" aria-labelledby="jxDetailTitle">
        <form method="dialog"><button type="submit" class="jx-close" aria-label="إغلاق التفاصيل" autofocus>×</button></form>
        <div class="jx-dialog-content"></div>
      </dialog>
      ${templates}
    </section>`;
  }

  function bind(canvas, openKey) {
    const board = canvas.querySelector(".jx-board");
    if (!board) return;
    const dialog = board.querySelector(".jx-dialog");
    const content = dialog.querySelector(".jx-dialog-content");

    function show(key) {
      const template = board.querySelector(`template[data-jx-detail="${key}"]`);
      if (!template) return;
      content.replaceChildren(template.content.cloneNode(true));
      dialog.dataset.jxOpen = key;
      dialog.showModal();
    }

    board.addEventListener("click", event => {
      if (event.target === dialog) return dialog.close();
      const button = event.target.closest("[data-jx-node]");
      if (button) show(button.dataset.jxNode);
    });
    if (openKey) show(openKey);
  }

  window.OPMJourneyExecutive = Object.freeze({ chart, bind });
})();
