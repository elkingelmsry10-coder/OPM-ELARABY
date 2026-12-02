(() => {
  "use strict";

  const root = document.documentElement;
  const assets = new Map();
  const workspaces = [
    {
      buttonId: "opmTeamWorkNav",
      styles: ["opm-team-work.css?v=20261202-4"],
      scripts: [
        ["opm-team-attendance.js?v=20261202-3", "opm-team-data.js?v=20261202-5"],
        ["opm-team-work.js?v=20261202-6"]
      ],
      canOpen: () => document.body.dataset.activeTab === "regionalDaily"
        && document.body.dataset.activeInitiative !== "chronic"
        && document.body.dataset.checkupsOpen !== "1"
    },
    {
      buttonId: "opmJourneyNav",
      styles: ["opm-journey-charts.css?v=6.3.9", "opm-journey-executive.css?v=6.3.9"],
      scripts: [
        ["opm-journey-charts.js?v=6.3.9", "opm-journey-executive.js?v=6.3.9"],
        ["opm-journey-v32.js?v=20261202-6"]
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

  function loadAsset(file, stylesheet) {
    if (assets.has(file)) return assets.get(file);
    const node = document.createElement(stylesheet ? "link" : "script");
    if (stylesheet) {
      node.rel = "stylesheet";
      node.href = "assets/" + file;
    } else {
      node.src = "assets/" + file;
    }
    const pending = new Promise((resolve, reject) => {
      node.addEventListener("load", resolve, {once:true});
      node.addEventListener("error", () => {
        assets.delete(file);
        node.remove();
        reject(Error("Workspace asset could not load"));
      }, {once:true});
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

  function sync() {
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
