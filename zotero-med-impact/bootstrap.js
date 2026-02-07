/* Zotero Med-Impact bootstrap for Zotero 8+ */

let medImpact;
let initialized = false;
let pollTimer = null;

function logBootstrap(msg, err) {
  try {
    if (globalThis.Services?.console) {
      globalThis.Services.console.logStringMessage(`[Zotero Med-Impact] ${msg}`);
      if (err) globalThis.Services.console.logStringMessage(String(err));
      return;
    }
  } catch (e) {}
  try {
    Components.utils.reportError(`[Zotero Med-Impact] ${msg}`);
    if (err) Components.utils.reportError(String(err));
    dump(`[Zotero Med-Impact] ${msg}\n`);
    if (err) dump(`${String(err)}\n`);
  } catch (_) {}
}

logBootstrap("bootstrap.js loaded v0.3.13");

function setGlobals(win) {
  globalThis.window = win;
  globalThis.document = win.document;
  globalThis.Zotero = win.Zotero;
}

function getWindowMediator() {
  return Components.classes["@mozilla.org/appshell/window-mediator;1"].getService(
    Components.interfaces.nsIWindowMediator
  );
}

function findZoteroWindow() {
  const wm = getWindowMediator();
  const enumerator = wm.getEnumerator(null);
  while (enumerator.hasMoreElements()) {
    const win = enumerator.getNext();
    if (win && win.Zotero) return win;
  }
  return null;
}

function loadAPI(rootURI) {
  const loader = Components.classes["@mozilla.org/moz/jssubscript-loader;1"].getService(
    Components.interfaces.mozIJSSubScriptLoader
  );
  loader.loadSubScript(rootURI + "api.js", globalThis);
}

async function initWithWindow(addonInfo, win) {
  if (initialized) return;
  try {
    setGlobals(win);
    if (medImpact && medImpact.init) {
      await medImpact.init(addonInfo);
    }
    initialized = true;
    logBootstrap("bootstrap init completed");
  } catch (e) {
    logBootstrap("bootstrap init failed", e);
  }
}

const windowListener = {
  onOpenWindow(xulWin) {
    const win = xulWin.docShell.domWindow;
    win.addEventListener(
      "load",
      () => {
        if (win.Zotero) initWithWindow(windowListener.addonInfo, win);
      },
      { once: true }
    );
  },
  onCloseWindow() {},
  onWindowTitleChange() {}
};

function startPolling(addonInfo) {
  if (pollTimer) return;
  const timer = Components.classes["@mozilla.org/timer;1"].createInstance(Components.interfaces.nsITimer);
  pollTimer = timer;
  timer.initWithCallback(
    {
      notify: () => {
        const win = findZoteroWindow();
        if (win) {
          try {
            pollTimer.cancel();
          } catch (e) {}
          pollTimer = null;
          initWithWindow(addonInfo, win);
        }
      }
    },
    500,
    Components.interfaces.nsITimer.TYPE_REPEATING_SLACK
  );
  logBootstrap("polling for Zotero window");
}

async function startup({ id, version, rootURI }, reason) {
  logBootstrap("bootstrap startup()");
  loadAPI(rootURI);
  medImpact = globalThis.ZoteroMedImpact;
  windowListener.addonInfo = { id, version, rootURI };
  const win = findZoteroWindow();
  if (win) {
    await initWithWindow(windowListener.addonInfo, win);
  } else {
    getWindowMediator().addListener(windowListener);
    logBootstrap("waiting for Zotero window");
    startPolling(windowListener.addonInfo);
  }
}

async function shutdown(data, reason) {
  logBootstrap("bootstrap shutdown()");
  try {
    getWindowMediator().removeListener(windowListener);
  } catch (e) {}
  if (pollTimer) {
    try {
      pollTimer.cancel();
    } catch (e) {}
    pollTimer = null;
  }
  if (medImpact && medImpact.shutdown) {
    await medImpact.shutdown();
  }
  medImpact = null;
  initialized = false;
}

function install(data, reason) {}

function uninstall(data, reason) {}
