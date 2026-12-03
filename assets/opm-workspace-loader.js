(() => {
  "use strict";

  const root = document.documentElement;
  const assets = new Map();
  const workspaces = [
    {
      buttonId: "opmTeamWorkNav",
      styles: ["opm-team-work.css?v=31a33cde404a"],
      scripts: [
        ["opm-team-attendance.js?v=d29d1c8a221b", "opm-team-data.js?v=df95b9e9a38e"],
        ["opm-team-work.js?v=6ccca303334a"]
      ],
      canOpen: () => document.body.dataset.activeTab === "regionalDaily"
        && document.body.dataset.activeInitiative !== "chronic"
        && document.body.dataset.checkupsOpen !== "1"
    },
    {
      buttonId: "opmJourneyNav",
      styles: ["opm-journey-charts.css?v=20256b2025ac", "opm-journey-executive.css?v=91cf7f0af234"],
      scripts: [
        ["opm-journey-charts.js?v=c43ca3b18507", "opm-journey-executive.js?v=4b5f91c94f44"],
        ["opm-journey-v32.js?v=a703adf0beaf"]
      ],
      route: "journey",
      canOpen: () => true
    }
  ];
  const admin = () => root.dataset.elAuthRole === "admin" && !root.classList.contains("el-auth-locked");
  const session = () => admin() && (window.__opmAuthSid?.() || window.__opmAuthToken?.() || "");
  const locationKey = () => {
    const {activeTab, activeInitiative, checkupsOpen} = document.body.dataset;
    return [activeTab, activeInitiative, checkupsOpen].join("|");
  };

  function loadAsset(file, stylesheet, isReady, retries = 0) {
    if (assets.has(file)) return assets.get(file);
    const node = document.createElement(stylesheet ? "link" : "script");
    if (stylesheet) {
      node.rel = "stylesheet";
      node.href = "assets/" + file;
    } else {
      const url = new URL("assets/" + file, document.baseURI);
      if (retries) url.searchParams.set("retry", String(retries));
      node.src = url.href;
    }
    const pending = new Promise((resolve, reject) => {
      function onError() {
        assets.delete(file);
        node.remove();
        reject(Error("Workspace asset could not load"));
      }
      node.addEventListener("load", () => {
        if (isReady && !isReady()) onError();
        else resolve();
      }, {once:true});
      node.addEventListener("error", onError, {once:true});
      document.head.append(node);
    });
    assets.set(file, pending);
    return pending;
  }

  function loadWorkspace(workspace) {
    if (workspace.loading) return workspace.loading;
    const button = document.getElementById(workspace.buttonId);
    button?.setAttribute("aria-busy","true");
    workspace.loading = (async () => {
      const [dependencies, ...entryPoints] = workspace.scripts;
      await Promise.all([
        ...workspace.styles.map(file=>loadAsset(file,true)),
        ...dependencies.map(file=>loadAsset(file,false))
      ]);
      for (const group of entryPoints) {
        await Promise.all(group.map(file=>loadAsset(file,false)));
      }
      workspace.ready = true;
    })().catch(error => {
      if (admin()) window.uiToast?.("تعذّر تحميل القسم. اضغط على الزر لإعادة المحاولة.");
      throw error;
    }).finally(() => {
      workspace.loading = null;
      button?.removeAttribute("aria-busy");
    });
    return workspace.loading;
  }

  let labUser;
  let labRequest = 0;
  let labLoadFailures = 0;
  function operatingSite() {
    const role = root.dataset.elAuthRole || document.body.dataset.elAuthRole;
    if (role === "banha") return "بنها";
    if (role === "quesna" || role === "qc") return "قويسنا";
    const region = window.__dashboardRegion || document.body.dataset.activeRegion;
    return document.body.dataset.opmLabSite || (region === "بنها_قليوب" ? "بنها" : "قويسنا");
  }
  const currentUser = () => !root.classList.contains("el-auth-locked") && window.__opmAuthSid?.();
  window.OPM_LAB_SHEETS = Object.freeze({
    getOperatingSite: operatingSite,
    async open() {
      const user = currentUser();
      if (!user) return;
      const request = ++labRequest;
      const buttons = document.querySelectorAll("#opmLabSheetsBtn, #qns9LabSheetsBtn");
      buttons.forEach(button => button.setAttribute("aria-busy", "true"));
      try {
        await loadAsset("opm-lab-sheets.js?v=0cf7a79c5f83", false, () => Boolean(window.OPMLabSheetsTool), labLoadFailures);
        if (user === currentUser() && request === labRequest) {
          if (labUser && labUser !== user) window.OPMLabSheetsTool.reset();
          labUser = user;
          window.OPMLabSheetsTool.open();
        }
      } catch {
        ++labLoadFailures;
        if (user === currentUser() && request === labRequest) {
          window.uiToast?.("تعذّر فتح أداة شيتات المعامل. اضغط على الزر لإعادة المحاولة.");
        }
      } finally {
        if (request === labRequest) buttons.forEach(button => button.removeAttribute("aria-busy"));
      }
    },
    close() {
      ++labRequest;
      document.querySelectorAll("#opmLabSheetsBtn, #qns9LabSheetsBtn").forEach(button => button.removeAttribute("aria-busy"));
      window.OPMLabSheetsTool?.close();
    }
  });
  document.addEventListener("click", event => {
    if (event.target.closest?.("#opmLabSheetsBtn")) window.OPM_LAB_SHEETS.open();
  });
  document.addEventListener("elAuthStateChanged", () => {
    if (labUser && labUser !== currentUser()) {
      window.OPMLabSheetsTool?.reset();
      window.OPM_LAB_SHEETS.close();
      labUser = null;
    }
  });
  function loadTabFeatures() {
    if (!currentUser()) return;
    const qc = root.dataset.elAuthRole === "qc";
    const tab = document.body.dataset.activeTab;
    if (qc || tab === "survey") loadAsset("opm-survey-detailed.js?v=62260fc0c124", false).catch(reportFeatureError);
    if (qc || tab === "tests") loadAsset("opm-quesna-clinics.js?v=c6e7384b5368", false).catch(reportFeatureError);
  }
  function reportFeatureError() {
    if (currentUser()) window.uiToast?.("تعذّر تحميل تفاصيل القسم. أعد فتحه للمحاولة مجددًا.");
  }
  let toolsLoading = false;
  function loadSessionTools() {
    if (toolsLoading || document.hidden || root.classList.contains("el-auth-locked") || !window.__opmAuthSid?.()) return;
    toolsLoading = true;
    Promise.all([loadAsset("opm-quran.js?v=e17c36eab391", false),loadAsset("opm-chat.js?v=aa637be53f58",false)])
      .catch(() => { toolsLoading=false; });
  }
  document.addEventListener("visibilitychange", loadSessionTools);
  window.addEventListener("online", loadSessionTools);
  function sync() {
    loadSessionTools();
    loadTabFeatures();
    for (const workspace of workspaces) {
      if (workspace.ready) continue;
      const button = document.getElementById(workspace.buttonId);
      if (button) button.hidden = !session();
      if (workspace.route && session() && document.body.dataset.activeTab === workspace.route) {
        void loadWorkspace(workspace).catch(() => {});
      }
    }
  }

  document.addEventListener("click", event => {
    const button = event.target.closest?.("#opmTeamWorkNav, #opmJourneyNav");
    if (!button) return;
    const workspace = workspaces.find(item=>item.buttonId===button.id);
    if (workspace.ready || !session() || !workspace.canOpen()) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const currentSession = session();
    const currentLocation = locationKey();
    const request = Symbol();
    workspace.openRequest = request;
    void loadWorkspace(workspace).then(() => {
      if (workspace.openRequest === request && session() === currentSession &&
          locationKey() === currentLocation && workspace.canOpen() && button.isConnected) button.click();
    }).catch(() => {});
  }, true);

  document.addEventListener("elAuthStateChanged",sync);
  document.addEventListener("dashboardTabChanged",sync);
  new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:["data-el-auth-role","class"]});
  new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:["data-active-tab"]});
  sync();
})();
