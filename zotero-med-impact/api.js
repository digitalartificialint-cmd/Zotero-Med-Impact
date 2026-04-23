/* Main logic for Zotero Med-Impact */

var ZoteroMedImpact = (() => {
  let toolsMenuId = null;
  let columnKeys = [];
  const pluginID = "zotero-med-impact@local";
  const VERSION = "0.4.0";

  const JCR_API_BASE = "https://api.clarivate.com/apis/wos-jcr/v1";
  const SCOPUS_SERIAL_TITLE_BASE = "https://api.elsevier.com/content/serial/title/issn";

  const PREFS = {
    sjrCsvPath: "extensions.zotero-med-impact.sjrCsvPath",
    clarivateApiKey: "extensions.zotero-med-impact.clarivateApiKey",
    scopusApiKey: "extensions.zotero-med-impact.scopusApiKey",
    scopusInstToken: "extensions.zotero-med-impact.scopusInstToken"
  };

  const TAGS = {
    quartile: "Quartile: ",
    citations: "Citations: ",
    jcrIF: "JCR Impact Factor: ",
    jcrQuartile: "JCR Quartile: ",
    scopusCiteScore: "Scopus CiteScore: ",
    scopusQuartile: "Scopus Quartile: ",
    scopusSJR: "Scopus SJR: ",
    scopusSNIP: "Scopus SNIP: ",
    openAlexImpact: "Journal Impact (OpenAlex ratio): ",
    metricSource: "Metric Source: ",
    metricYear: "Metric Year: "
  };

  const ITEM_MENU_ID = "zotero-med-impact-itemmenu";
  const ITEM_MENU_SEP_ID = "zotero-med-impact-sep";

  let sjrCache = null;
  let sjrCacheLoaded = false;
  let rootURI = null;

  const STRINGS = {
    en: {
      contextFetch: "Fetch Journal Metrics",
      toolsFetch: "Fetch Journal Metrics (Selected Items)",
      toolsApplyCsvQuartile: "Apply Local CSV Quartile to Selected Items",
      toolsPickCsv: "Select Quartile CSV File",
      toolsShowCsv: "Show Quartile CSV Path",
      toolsClearCsv: "Clear Quartile CSV Setting",
      toolsSetClarivate: "Set Clarivate WoS/JCR API Key",
      toolsSetScopus: "Set Elsevier Scopus API Key",
      toolsSetScopusInstToken: "Set Elsevier InstToken (Optional)",
      toolsShowApiStatus: "Show API Settings Status",
      toolsClearApiSettings: "Clear API Settings",
      progressTitle: "Zotero Med-Impact",
      progressFetching: "Fetching metrics ({current}/{total})",
      progressQuartile: "Applying CSV quartile ({current}/{total})",
      progressDone: "Done",
      progressDoneUpdated: "Done ({updated} items updated)",
      csvPathPrompt: "Enter quartile CSV file path",
      csvPickerTitle: "Select Quartile CSV File",
      csvFilterLabel: "CSV Files",
      alertTitle: "Zotero Med-Impact",
      alertInvalidCsv: "Selected file is not CSV. Please choose a .csv file.",
      alertCsvReadFailed: "CSV file could not be read. Check path, permissions, and UTF-8 encoding.",
      alertCsvSet: "Quartile CSV file configured:\n{path}",
      alertCsvNotSet: "Quartile CSV file has not been selected yet.",
      alertCsvPath: "Configured CSV path:\n{path}",
      alertCsvCleared: "Quartile CSV setting has been cleared.",
      promptClarivate: "Enter Clarivate WoS/JCR API key. Leave blank to clear.",
      promptScopus: "Enter Elsevier Scopus API key. Leave blank to clear.",
      promptScopusInstToken: "Enter Elsevier InstToken if your institution requires it. Leave blank to clear.",
      alertPrefSaved: "{name} saved locally in Zotero preferences.",
      alertPrefCleared: "{name} cleared.",
      alertApiStatus:
        "Clarivate WoS/JCR API key: {clarivate}\nElsevier Scopus API key: {scopus}\nElsevier InstToken: {instToken}\nLocal CSV: {csv}",
      alertApiCleared: "API settings have been cleared.",
      yes: "configured",
      no: "not configured",
      columnQuartile: "Quartile",
      columnJcrIF: "JCR IF",
      columnJcrQuartile: "JCR Q",
      columnScopusCiteScore: "CiteScore",
      columnScopusQuartile: "Scopus Q",
      columnSJR: "SJR",
      columnImpact: "Impact / Metric",
      columnMetricSource: "Metric Source"
    },
    tr: {
      contextFetch: "Dergi Metriklerini Getir",
      toolsFetch: "Dergi Metriklerini Getir (Seçili Kayıt)",
      toolsApplyCsvQuartile: "Seçili Kayıtlara Yerel CSV Quartile Uygula",
      toolsPickCsv: "Quartile CSV Dosyası Seç",
      toolsShowCsv: "Quartile CSV Yolunu Göster",
      toolsClearCsv: "Quartile CSV Ayarını Temizle",
      toolsSetClarivate: "Clarivate WoS/JCR API Anahtarı Gir",
      toolsSetScopus: "Elsevier Scopus API Anahtarı Gir",
      toolsSetScopusInstToken: "Elsevier InstToken Gir (Opsiyonel)",
      toolsShowApiStatus: "API Ayar Durumunu Göster",
      toolsClearApiSettings: "API Ayarlarını Temizle",
      progressTitle: "Zotero Med-Impact",
      progressFetching: "Metrikler alınıyor ({current}/{total})",
      progressQuartile: "CSV quartile uygulanıyor ({current}/{total})",
      progressDone: "Tamamlandı",
      progressDoneUpdated: "Tamamlandı ({updated} kayıt güncellendi)",
      csvPathPrompt: "Quartile CSV dosya yolunu girin",
      csvPickerTitle: "Quartile CSV Dosyası Seç",
      csvFilterLabel: "CSV Dosyaları",
      alertTitle: "Zotero Med-Impact",
      alertInvalidCsv: "Seçilen dosya CSV değil. Lütfen .csv dosyası seçin.",
      alertCsvReadFailed: "CSV dosyası okunamadı. Dosya yolunu, izinleri ve UTF-8 kodlamasını kontrol edin.",
      alertCsvSet: "Quartile CSV dosyası ayarlandı:\n{path}",
      alertCsvNotSet: "Quartile CSV dosyası henüz seçilmedi.",
      alertCsvPath: "Ayarlı CSV yolu:\n{path}",
      alertCsvCleared: "Quartile CSV ayarı temizlendi.",
      promptClarivate: "Clarivate WoS/JCR API anahtarını girin. Temizlemek için boş bırakın.",
      promptScopus: "Elsevier Scopus API anahtarını girin. Temizlemek için boş bırakın.",
      promptScopusInstToken: "Kurumunuz gerekiyorsa Elsevier InstToken girin. Temizlemek için boş bırakın.",
      alertPrefSaved: "{name} Zotero tercihlerine yerel olarak kaydedildi.",
      alertPrefCleared: "{name} temizlendi.",
      alertApiStatus:
        "Clarivate WoS/JCR API anahtarı: {clarivate}\nElsevier Scopus API anahtarı: {scopus}\nElsevier InstToken: {instToken}\nYerel CSV: {csv}",
      alertApiCleared: "API ayarları temizlendi.",
      yes: "ayarlı",
      no: "ayarlı değil",
      columnQuartile: "Quartile",
      columnJcrIF: "JCR IF",
      columnJcrQuartile: "JCR Q",
      columnScopusCiteScore: "CiteScore",
      columnScopusQuartile: "Scopus Q",
      columnSJR: "SJR",
      columnImpact: "Impact / Metrik",
      columnMetricSource: "Metrik Kaynağı"
    }
  };

  function getZotero() {
    return globalThis.Zotero || null;
  }

  function getLanguageCode() {
    const locale = (getZotero()?.locale || "en-US").toLowerCase();
    return locale.startsWith("tr") ? "tr" : "en";
  }

  function t(key, vars = null) {
    const lang = getLanguageCode();
    let message = STRINGS[lang]?.[key] || STRINGS.en[key] || key;
    if (!vars) return message;
    for (const [k, v] of Object.entries(vars)) {
      message = message.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
    }
    return message;
  }

  function log(msg, err) {
    const Z = getZotero();
    if (Z?.debug) Z.debug(`[Zotero Med-Impact] ${msg}`);
    if (err && Z?.logError) Z.logError(err);
    try {
      if (globalThis.Services?.console) {
        globalThis.Services.console.logStringMessage(`[Zotero Med-Impact] ${msg}`);
        if (err) globalThis.Services.console.logStringMessage(String(err));
      }
    } catch (e) {}
    try {
      if (err) {
        Components.utils.reportError(`[Zotero Med-Impact] ${msg}`);
        Components.utils.reportError(String(err));
      }
    } catch (e) {}
  }

  function showAlert(win, key, vars = null) {
    const Z = getZotero();
    Z?.alert?.(win, t("alertTitle"), t(key, vars));
  }

  async function waitForZotero(timeoutMs = 10000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      const Z = getZotero();
      if (Z) return Z;
      await new Promise((r) => setTimeout(r, 250));
    }
    return null;
  }

  function loadFTL() {
    const Z = getZotero();
    const win = Z?.getMainWindow?.() || globalThis.window;
    if (!win?.MozXULElement?.insertFTLIfNeeded || !rootURI) return;
    const locale = Z?.locale || "en-US";
    win.MozXULElement.insertFTLIfNeeded(`${rootURI}locale/${locale}/zotero-med-impact.ftl`);
    if (locale !== "en-US") {
      win.MozXULElement.insertFTLIfNeeded(`${rootURI}locale/en-US/zotero-med-impact.ftl`);
    }
  }

  function getPref(key) {
    try {
      return getZotero()?.Prefs?.get?.(key) || "";
    } catch (e) {
      return "";
    }
  }

  function setPref(key, value) {
    getZotero()?.Prefs?.set?.(key, value || "");
  }

  function normalizePath(pathLike) {
    if (!pathLike) return null;
    if (typeof pathLike === "string") {
      const tPath = pathLike.trim();
      return tPath || null;
    }
    if (typeof pathLike?.path === "string") {
      const tPath = pathLike.path.trim();
      return tPath || null;
    }
    try {
      const tPath = String(pathLike).trim();
      return tPath && tPath !== "[object Object]" ? tPath : null;
    } catch (e) {
      return null;
    }
  }

  function applyMenuLabel(context, label) {
    try {
      if (context?.menuElem) {
        context.menuElem.setAttribute("label", label);
        context.menuElem.setAttribute("aria-label", label);
      }
    } catch (e) {
      log("Failed to apply menu label", e);
    }
  }

  function extractISSNCandidates(value) {
    if (!value) return [];
    const text = String(value).toUpperCase();
    const matches = text.match(/[0-9]{4}-?[0-9]{3}[0-9X]/g) || [];
    const normalized = matches.map((m) => m.replace(/[^0-9X]/g, ""));
    if (normalized.length) return [...new Set(normalized)];
    const fallback = text
      .split(/[;,/\\|\s]+/)
      .map((s) => s.replace(/[^0-9X]/g, ""))
      .filter((s) => s.length === 8);
    return [...new Set(fallback)];
  }

  function formatISSN(key) {
    const clean = extractISSNCandidates(key)[0] || "";
    return clean.length === 8 ? `${clean.slice(0, 4)}-${clean.slice(4)}` : key;
  }

  function getItemISSN(item) {
    try {
      const issn = item.getField?.("ISSN");
      return issn ? String(issn).trim() : null;
    } catch (e) {
      return null;
    }
  }

  function getCleanDOI(item) {
    const raw = item.getField?.("DOI");
    if (!raw) return null;
    if (globalThis.Zotero?.Utilities?.cleanDOI) {
      return Zotero.Utilities.cleanDOI(raw);
    }
    return String(raw).trim();
  }

  async function doFetch(url, options = {}) {
    if (globalThis.fetch) return fetch(url, options);
    if (!globalThis.Zotero?.HTTP?.request) {
      throw new Error("fetch is not available and Zotero.HTTP.request missing");
    }
    const res = await Zotero.HTTP.request(options.method || "GET", url, {
      headers: options.headers || {}
    });
    return {
      ok: res.status >= 200 && res.status < 300,
      status: res.status,
      async json() {
        return JSON.parse(res.responseText);
      }
    };
  }

  async function readTextFile(path) {
    const Z = getZotero();
    const charsets = ["UTF-8", "windows-1254", "ISO-8859-1"];
    if (Z?.File?.getContentsAsync) {
      for (const charset of charsets) {
        try {
          const text = await Z.File.getContentsAsync(path, charset);
          if (typeof text === "string") return text;
        } catch (e) {}
      }
    }
    try {
      const { IOUtils } = ChromeUtils.importESModule("resource://gre/modules/IOUtils.sys.mjs");
      return await IOUtils.readUTF8(path);
    } catch (e) {
      log("Failed to read CSV file", e);
      return null;
    }
  }

  function detectDelimiter(headerLine) {
    const delimiters = [",", ";", "\t"];
    let best = ",";
    let bestScore = -1;
    for (const d of delimiters) {
      const score = headerLine.split(d).length;
      if (score > bestScore) {
        bestScore = score;
        best = d;
      }
    }
    return best;
  }

  function parseCSVLine(line, delimiter = ",") {
    const out = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === "\"") {
        if (inQuotes && line[i + 1] === "\"") {
          cur += "\"";
          i += 1;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === delimiter && !inQuotes) {
        out.push(cur);
        cur = "";
      } else {
        cur += ch;
      }
    }
    out.push(cur);
    return out;
  }

  function resetSJRCache() {
    sjrCache = null;
    sjrCacheLoaded = false;
  }

  function getSJRPath() {
    return getPref(PREFS.sjrCsvPath);
  }

  function setSJRPath(path) {
    setPref(PREFS.sjrCsvPath, normalizePath(path) || "");
    resetSJRCache();
  }

  function promptCSVPath(win) {
    try {
      const entered = win?.prompt?.(t("csvPathPrompt"), getSJRPath() || "");
      return normalizePath(entered);
    } catch (e) {
      log("Manual CSV path prompt failed", e);
      return null;
    }
  }

  async function pickSJRCSVFile(win) {
    try {
      const { FilePicker } = ChromeUtils.importESModule(
        "chrome://zotero/content/modules/filePicker.mjs"
      );
      const fp = new FilePicker();
      fp.init(win, t("csvPickerTitle"), fp.modeOpen);
      fp.appendFilter(t("csvFilterLabel"), "*.csv");
      fp.appendFilters(fp.filterAll);
      const rv = await fp.show();
      if (rv === fp.returnOK) return normalizePath(fp.file);
      return promptCSVPath(win);
    } catch (e) {
      log("Modern CSV file picker failed, trying legacy picker", e);
    }

    try {
      const nsIFilePicker = Components.interfaces.nsIFilePicker;
      const fp = Components.classes["@mozilla.org/filepicker;1"].createInstance(nsIFilePicker);
      fp.init(win, t("csvPickerTitle"), nsIFilePicker.modeOpen);
      fp.appendFilter(t("csvFilterLabel"), "*.csv");
      const rv =
        typeof fp.open === "function"
          ? await new Promise((resolve) => fp.open(resolve))
          : fp.show();
      if (rv === nsIFilePicker.returnOK) return normalizePath(fp.file);
    } catch (e) {
      log("Legacy CSV file picker failed", e);
    }
    return promptCSVPath(win);
  }

  async function loadSJRData() {
    if (sjrCacheLoaded) return sjrCache;
    sjrCacheLoaded = true;
    const path = getSJRPath();
    if (!path) return null;
    const text = await readTextFile(path);
    if (!text) return null;
    const lines = text.split(/\r?\n/).filter(Boolean);
    if (!lines.length) return null;
    const delimiter = detectDelimiter(lines[0]);
    const header = parseCSVLine(lines[0], delimiter).map((h) => h.trim().toLowerCase());
    const issnIdx = header.findIndex((h) => h === "issn" || h === "issn1" || h === "issn 1");
    const eissnIdx = header.findIndex((h) => h === "e-issn" || h === "eissn");
    const quartileIdx = header.findIndex(
      (h) => h === "best quartile" || h === "quartile" || h.includes("quartile")
    );
    if (quartileIdx === -1) return null;
    const map = new Map();
    for (let i = 1; i < lines.length; i++) {
      const row = parseCSVLine(lines[i], delimiter);
      const q = row[quartileIdx]?.trim();
      if (!q) continue;
      const issn = issnIdx >= 0 ? row[issnIdx]?.trim() : "";
      const eissn = eissnIdx >= 0 ? row[eissnIdx]?.trim() : "";
      for (const key of extractISSNCandidates(issn)) map.set(key, q);
      for (const key of extractISSNCandidates(eissn)) map.set(key, q);
    }
    sjrCache = map;
    log(`Local CSV map loaded (${map.size} ISSN keys)`);
    return sjrCache;
  }

  async function getQuartileForISSN(issnOrList) {
    const map = await loadSJRData();
    if (!map) return null;
    const list = Array.isArray(issnOrList) ? issnOrList : [issnOrList];
    for (const value of list) {
      for (const key of extractISSNCandidates(value)) {
        const q = map.get(key);
        if (q) return q;
      }
    }
    return null;
  }

  function normalizeObjectKey(key) {
    return String(key).toLowerCase().replace(/[^a-z0-9]/g, "");
  }

  function primitiveValue(value) {
    if (value === null || value === undefined) return null;
    if (typeof value === "string" || typeof value === "number") return value;
    if (typeof value === "object" && "$" in value) return primitiveValue(value.$);
    if (typeof value === "object" && "_" in value) return primitiveValue(value._);
    return null;
  }

  function findDeepValue(obj, aliases) {
    const wanted = new Set(aliases.map(normalizeObjectKey));
    const seen = new Set();
    const visit = (node) => {
      if (!node || typeof node !== "object" || seen.has(node)) return null;
      seen.add(node);
      if (Array.isArray(node)) {
        for (const child of node) {
          const found = visit(child);
          if (found !== null && found !== undefined && found !== "") return found;
        }
        return null;
      }
      for (const [key, value] of Object.entries(node)) {
        if (wanted.has(normalizeObjectKey(key))) {
          const primitive = primitiveValue(value);
          if (primitive !== null && primitive !== undefined && primitive !== "") return primitive;
        }
      }
      for (const value of Object.values(node)) {
        const found = visit(value);
        if (found !== null && found !== undefined && found !== "") return found;
      }
      return null;
    };
    return visit(obj);
  }

  function toNumber(value) {
    if (value === null || value === undefined || value === "") return null;
    const n = Number(String(value).replace(",", ".").replace(/[^0-9.\-]/g, ""));
    return Number.isFinite(n) ? n : null;
  }

  function cleanQuartile(value) {
    if (!value) return null;
    const text = String(value).trim().toUpperCase();
    const match = text.match(/Q[1-4]/);
    return match ? match[0] : text;
  }

  async function fetchOpenAlex(doi) {
    const url = `https://api.openalex.org/works/https://doi.org/${encodeURIComponent(doi)}`;
    const res = await doFetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const sourceId = data?.primary_location?.source?.id || null;
    const citations = typeof data.cited_by_count === "number" ? data.cited_by_count : null;
    const issn =
      data?.host_venue?.issn_l ||
      data?.primary_location?.source?.issn_l ||
      (Array.isArray(data?.host_venue?.issn) ? data.host_venue.issn[0] : null) ||
      (Array.isArray(data?.primary_location?.source?.issn)
        ? data.primary_location.source.issn[0]
        : null);
    return { citations, sourceId, issn };
  }

  async function fetchOpenAlexVenue(sourceId) {
    if (!sourceId) return null;
    const url = sourceId.replace("https://openalex.org/", "https://api.openalex.org/sources/");
    const res = await doFetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const citedBy = data?.cited_by_count;
    const worksCount = data?.works_count;
    const issn = data?.issn_l || (Array.isArray(data?.issn) ? data.issn[0] : null);
    if (typeof citedBy === "number" && typeof worksCount === "number" && worksCount > 0) {
      return { citedBy, worksCount, ratio: citedBy / worksCount, issn };
    }
    return { issn };
  }

  async function fetchCrossrefMeta(doi) {
    const url = `https://api.crossref.org/works/${encodeURIComponent(doi)}`;
    const res = await doFetch(url, {
      headers: {
        "User-Agent": `Zotero-Med-Impact/${VERSION} (mailto:you@example.com)`
      }
    });
    if (!res.ok) return null;
    const data = await res.json();
    const count = data?.message?.["is-referenced-by-count"];
    const issnList = Array.isArray(data?.message?.ISSN) ? data.message.ISSN : [];
    return {
      citations: typeof count === "number" ? count : null,
      issnList
    };
  }

  async function resolveISSNCandidatesForItem(item) {
    const out = [];
    const itemISSN = getItemISSN(item);
    if (itemISSN) out.push(itemISSN);
    try {
      const extra = item.getField?.("extra");
      if (extra) out.push(extra);
    } catch (e) {}

    const doi = getCleanDOI(item);
    if (!doi) {
      return [...new Set(out.flatMap(extractISSNCandidates))];
    }

    try {
      const openAlex = await fetchOpenAlex(doi);
      if (openAlex?.issn) out.push(openAlex.issn);
      if (openAlex?.sourceId) {
        const venue = await fetchOpenAlexVenue(openAlex.sourceId);
        if (venue?.issn) out.push(venue.issn);
      }
    } catch (e) {
      log("ISSN resolve via OpenAlex failed", e);
    }

    try {
      const crossref = await fetchCrossrefMeta(doi);
      if (crossref?.issnList?.length) out.push(...crossref.issnList);
    } catch (e) {
      log("ISSN resolve via Crossref failed", e);
    }

    return [...new Set(out.flatMap(extractISSNCandidates))];
  }

  async function fetchJCRMetrics(issnCandidates) {
    const apiKey = getPref(PREFS.clarivateApiKey);
    if (!apiKey) return null;
    for (const issn of issnCandidates) {
      const formatted = formatISSN(issn);
      const url = `${JCR_API_BASE}/journals?issn=${encodeURIComponent(formatted)}`;
      try {
        const res = await doFetch(url, {
          headers: {
            Accept: "application/json",
            "X-ApiKey": apiKey
          }
        });
        if (!res.ok) {
          log(`JCR request failed for ${formatted}: HTTP ${res.status}`);
          continue;
        }
        const data = await res.json();
        const impactFactor = toNumber(
          findDeepValue(data, [
            "impactFactor",
            "journalImpactFactor",
            "jif",
            "jcrImpactFactor"
          ])
        );
        const quartile = cleanQuartile(
          findDeepValue(data, ["quartile", "jifQuartile", "jcrQuartile", "bestQuartile"])
        );
        const year = findDeepValue(data, ["year", "jifYear", "editionYear", "metricYear"]);
        if (impactFactor !== null || quartile) {
          return { source: "JCR", issn: formatted, impactFactor, quartile, year };
        }
      } catch (e) {
        log(`JCR request failed for ${formatted}`, e);
      }
    }
    return null;
  }

  async function fetchScopusMetrics(issnCandidates) {
    const apiKey = getPref(PREFS.scopusApiKey);
    if (!apiKey) return null;
    const instToken = getPref(PREFS.scopusInstToken);
    for (const issn of issnCandidates) {
      const formatted = formatISSN(issn);
      const url = `${SCOPUS_SERIAL_TITLE_BASE}/${encodeURIComponent(
        formatted
      )}?view=CITESCORE&httpAccept=application/json`;
      try {
        const headers = {
          Accept: "application/json",
          "X-ELS-APIKey": apiKey
        };
        if (instToken) headers["X-ELS-Insttoken"] = instToken;
        const res = await doFetch(url, { headers });
        if (!res.ok) {
          log(`Scopus request failed for ${formatted}: HTTP ${res.status}`);
          continue;
        }
        const data = await res.json();
        const citeScore = toNumber(
          findDeepValue(data, [
            "citeScore",
            "citescore",
            "citeScoreCurrentMetric",
            "citeScoreTracker"
          ])
        );
        const sjr = toNumber(findDeepValue(data, ["SJR", "sjr"]));
        const snip = toNumber(findDeepValue(data, ["SNIP", "snip"]));
        const quartile = cleanQuartile(
          findDeepValue(data, ["quartile", "citeScoreQuartile", "scopusQuartile"])
        );
        const year = findDeepValue(data, ["year", "citeScoreYear", "metricYear"]);
        if (citeScore !== null || sjr !== null || snip !== null || quartile) {
          return { source: "Scopus", issn: formatted, citeScore, sjr, snip, quartile, year };
        }
      } catch (e) {
        log(`Scopus request failed for ${formatted}`, e);
      }
    }
    return null;
  }

  function getTagValue(item, prefix) {
    const tags = item.getTags?.() || [];
    for (const tag of tags) {
      const tagText = typeof tag === "string" ? tag : tag.tag;
      if (tagText?.startsWith(prefix)) return tagText.slice(prefix.length);
    }
    return "";
  }

  function getImpactValue(item) {
    return (
      getTagValue(item, TAGS.jcrIF) ||
      getTagValue(item, TAGS.scopusCiteScore) ||
      getTagValue(item, TAGS.scopusSJR) ||
      getTagValue(item, TAGS.openAlexImpact) ||
      ""
    );
  }

  function removeTagsWithPrefix(item, prefix) {
    if (!item.removeTag) return;
    const tags = item.getTags?.() || [];
    for (const tag of tags) {
      const tagText = typeof tag === "string" ? tag : tag.tag;
      if (tagText?.startsWith(prefix)) {
        try {
          item.removeTag(tagText);
        } catch (e) {
          log(`Failed to remove tag ${tagText}`, e);
        }
      }
    }
  }

  async function setItemTags(item, pairs) {
    for (const [prefix, value] of pairs) {
      if (value === null || value === undefined || value === "") continue;
      removeTagsWithPrefix(item, prefix);
      item.addTag(`${prefix}${value}`);
    }
    await item.saveTx();
  }

  async function fetchAndTag(item) {
    const doi = getCleanDOI(item);
    const tagPairs = [];
    const issnCandidates = [];
    let openAlexSourceId = null;

    if (doi) {
      try {
        const openAlex = await fetchOpenAlex(doi);
        if (openAlex?.citations !== null && openAlex?.citations !== undefined) {
          tagPairs.push([TAGS.citations, openAlex.citations]);
        }
        if (openAlex?.issn) issnCandidates.push(openAlex.issn);
        openAlexSourceId = openAlex?.sourceId || null;
      } catch (e) {
        log("OpenAlex fetch failed", e);
      }

      try {
        const crossref = await fetchCrossrefMeta(doi);
        if (crossref?.issnList?.length) issnCandidates.push(...crossref.issnList);
        if (!tagPairs.some(([prefix]) => prefix === TAGS.citations) && crossref?.citations !== null) {
          tagPairs.push([TAGS.citations, crossref.citations]);
        }
      } catch (e) {
        log("Crossref fetch failed", e);
      }
    }

    if (openAlexSourceId) {
      try {
        const venue = await fetchOpenAlexVenue(openAlexSourceId);
        if (venue?.issn) issnCandidates.push(venue.issn);
        if (venue?.ratio) {
          tagPairs.push([TAGS.openAlexImpact, venue.ratio.toFixed(2)]);
        }
      } catch (e) {
        log("OpenAlex venue fetch failed", e);
      }
    }

    const itemISSN = getItemISSN(item);
    if (itemISSN) issnCandidates.push(itemISSN);
    try {
      const extra = item.getField?.("extra");
      if (extra) issnCandidates.push(extra);
    } catch (e) {}

    const normalizedISSNs = [...new Set(issnCandidates.flatMap(extractISSNCandidates))];

    const jcr = await fetchJCRMetrics(normalizedISSNs);
    if (jcr) {
      tagPairs.push([TAGS.metricSource, "JCR"]);
      tagPairs.push([TAGS.jcrIF, jcr.impactFactor]);
      tagPairs.push([TAGS.jcrQuartile, jcr.quartile]);
      tagPairs.push([TAGS.metricYear, jcr.year]);
      if (jcr.quartile) tagPairs.push([TAGS.quartile, `JCR ${jcr.quartile}`]);
    }

    const scopus = await fetchScopusMetrics(normalizedISSNs);
    if (scopus) {
      if (!jcr) tagPairs.push([TAGS.metricSource, "Scopus"]);
      tagPairs.push([TAGS.scopusCiteScore, scopus.citeScore]);
      tagPairs.push([TAGS.scopusQuartile, scopus.quartile]);
      tagPairs.push([TAGS.scopusSJR, scopus.sjr]);
      tagPairs.push([TAGS.scopusSNIP, scopus.snip]);
      if (scopus.year && !jcr?.year) tagPairs.push([TAGS.metricYear, scopus.year]);
      if (!jcr?.quartile && scopus.quartile) tagPairs.push([TAGS.quartile, `Scopus ${scopus.quartile}`]);
    }

    if (!jcr?.quartile && !scopus?.quartile) {
      const localQuartile = await getQuartileForISSN(normalizedISSNs);
      if (localQuartile) {
        tagPairs.push([TAGS.metricSource, "Local CSV"]);
        tagPairs.push([TAGS.quartile, localQuartile]);
      }
    }

    if (tagPairs.length) {
      await setItemTags(item, tagPairs);
    }
  }

  async function applyLocalQuartileToItem(item) {
    const issnCandidates = await resolveISSNCandidatesForItem(item);
    const quartile = await getQuartileForISSN(issnCandidates);
    if (!quartile) return false;
    await setItemTags(item, [
      [TAGS.metricSource, "Local CSV"],
      [TAGS.quartile, quartile]
    ]);
    return true;
  }

  async function runOnSelectedItems(worker, progressKey) {
    const Z = getZotero();
    const win = Z.getMainWindow?.() || globalThis.window;
    const zp = win?.Zotero?.getActiveZoteroPane?.();
    const items = zp?.getSelectedItems?.() || [];
    const progress = new Z.ProgressWindow({ closeOnClick: true });
    progress.changeHeadline(t("progressTitle"));
    progress.show();
    let updated = 0;
    for (let i = 0; i < items.length; i++) {
      progress.changeHeadline(t(progressKey, { current: i + 1, total: items.length }));
      if ((await worker(items[i])) !== false) updated += 1;
    }
    progress.changeHeadline(t("progressDoneUpdated", { updated }));
  }

  function promptAndSetPref(win, prefKey, promptKey, name) {
    const current = getPref(prefKey);
    const entered = win?.prompt?.(t(promptKey), current || "");
    if (entered === null || entered === undefined) return;
    const value = String(entered).trim();
    setPref(prefKey, value);
    showAlert(win, value ? "alertPrefSaved" : "alertPrefCleared", { name });
  }

  function showApiStatus(win) {
    showAlert(win, "alertApiStatus", {
      clarivate: getPref(PREFS.clarivateApiKey) ? t("yes") : t("no"),
      scopus: getPref(PREFS.scopusApiKey) ? t("yes") : t("no"),
      instToken: getPref(PREFS.scopusInstToken) ? t("yes") : t("no"),
      csv: getSJRPath() ? t("yes") : t("no")
    });
  }

  function clearApiSettings(win) {
    setPref(PREFS.clarivateApiKey, "");
    setPref(PREFS.scopusApiKey, "");
    setPref(PREFS.scopusInstToken, "");
    showAlert(win, "alertApiCleared");
  }

  function injectItemMenuOnce(win) {
    const menu = win?.document?.getElementById("zotero-itemmenu");
    if (!menu) return false;
    if (win.document.getElementById(ITEM_MENU_ID)) return true;
    const doc = win.document;
    const sep = doc.createXULElement("menuseparator");
    sep.setAttribute("id", ITEM_MENU_SEP_ID);
    const item = doc.createXULElement("menuitem");
    item.setAttribute("id", ITEM_MENU_ID);
    item.setAttribute("label", t("contextFetch"));
    item.addEventListener("command", async () => {
      try {
        await runOnSelectedItems(fetchAndTag, "progressFetching");
      } catch (e) {
        log("Item menu command failed", e);
      }
    });
    menu.appendChild(sep);
    menu.appendChild(item);
    return true;
  }

  function ensureItemMenu() {
    const Z = getZotero();
    const win = Z?.getMainWindow?.() || globalThis.window;
    if (!win) return;
    if (injectItemMenuOnce(win)) return;
    let attempts = 0;
    const tryLater = () => {
      attempts += 1;
      if (injectItemMenuOnce(win)) return;
      if (attempts < 10) win.setTimeout(tryLater, 500);
    };
    win.setTimeout(tryLater, 500);
  }

  function registerMenu() {
    const Z = getZotero();
    if (!Z?.MenuManager) {
      log("MenuManager missing - Zotero not ready?");
      return;
    }

    toolsMenuId = Z.MenuManager.registerMenu({
      menuID: "zotero-med-impact-tools",
      pluginID,
      target: "main/menubar/tools",
      menus: [
        {
          menuType: "menuitem",
          onShowing: (event, context) => applyMenuLabel(context, t("toolsFetch")),
          onCommand: async () => runOnSelectedItems(fetchAndTag, "progressFetching")
        },
        {
          menuType: "menuitem",
          onShowing: (event, context) => applyMenuLabel(context, t("toolsApplyCsvQuartile")),
          onCommand: async () => runOnSelectedItems(applyLocalQuartileToItem, "progressQuartile")
        },
        { menuType: "separator" },
        {
          menuType: "menuitem",
          onShowing: (event, context) => applyMenuLabel(context, t("toolsPickCsv")),
          onCommand: async () => {
            const win = Z.getMainWindow?.() || globalThis.window;
            const path = await pickSJRCSVFile(win);
            if (!path) return;
            if (!/\.csv$/i.test(path)) {
              showAlert(win, "alertInvalidCsv");
              return;
            }
            const text = await readTextFile(path);
            if (!text) {
              showAlert(win, "alertCsvReadFailed");
              return;
            }
            setSJRPath(path);
            showAlert(win, "alertCsvSet", { path });
          }
        },
        {
          menuType: "menuitem",
          onShowing: (event, context) => applyMenuLabel(context, t("toolsShowCsv")),
          onCommand: () => {
            const win = Z.getMainWindow?.() || globalThis.window;
            const path = getSJRPath();
            showAlert(win, path ? "alertCsvPath" : "alertCsvNotSet", path ? { path } : null);
          }
        },
        {
          menuType: "menuitem",
          onShowing: (event, context) => applyMenuLabel(context, t("toolsClearCsv")),
          onCommand: () => {
            const win = Z.getMainWindow?.() || globalThis.window;
            setSJRPath("");
            showAlert(win, "alertCsvCleared");
          }
        },
        { menuType: "separator" },
        {
          menuType: "menuitem",
          onShowing: (event, context) => applyMenuLabel(context, t("toolsSetClarivate")),
          onCommand: () => {
            const win = Z.getMainWindow?.() || globalThis.window;
            promptAndSetPref(win, PREFS.clarivateApiKey, "promptClarivate", "Clarivate WoS/JCR API Key");
          }
        },
        {
          menuType: "menuitem",
          onShowing: (event, context) => applyMenuLabel(context, t("toolsSetScopus")),
          onCommand: () => {
            const win = Z.getMainWindow?.() || globalThis.window;
            promptAndSetPref(win, PREFS.scopusApiKey, "promptScopus", "Elsevier Scopus API Key");
          }
        },
        {
          menuType: "menuitem",
          onShowing: (event, context) => applyMenuLabel(context, t("toolsSetScopusInstToken")),
          onCommand: () => {
            const win = Z.getMainWindow?.() || globalThis.window;
            promptAndSetPref(win, PREFS.scopusInstToken, "promptScopusInstToken", "Elsevier InstToken");
          }
        },
        {
          menuType: "menuitem",
          onShowing: (event, context) => applyMenuLabel(context, t("toolsShowApiStatus")),
          onCommand: () => showApiStatus(Z.getMainWindow?.() || globalThis.window)
        },
        {
          menuType: "menuitem",
          onShowing: (event, context) => applyMenuLabel(context, t("toolsClearApiSettings")),
          onCommand: () => clearApiSettings(Z.getMainWindow?.() || globalThis.window)
        }
      ]
    });
  }

  function unregisterMenu() {
    const Z = getZotero();
    if (toolsMenuId && Z?.MenuManager) {
      Z.MenuManager.unregisterMenu(toolsMenuId);
    }
    toolsMenuId = null;
  }

  async function registerColumn() {
    const Z = getZotero();
    if (!Z?.ItemTreeManager?.registerColumn) return;
    const columns = [
      ["medImpactQuartile", t("columnQuartile"), (item) => getTagValue(item, TAGS.quartile)],
      ["medImpactJcrIF", t("columnJcrIF"), (item) => getTagValue(item, TAGS.jcrIF)],
      ["medImpactJcrQuartile", t("columnJcrQuartile"), (item) => getTagValue(item, TAGS.jcrQuartile)],
      [
        "medImpactScopusCiteScore",
        t("columnScopusCiteScore"),
        (item) => getTagValue(item, TAGS.scopusCiteScore)
      ],
      [
        "medImpactScopusQuartile",
        t("columnScopusQuartile"),
        (item) => getTagValue(item, TAGS.scopusQuartile)
      ],
      ["medImpactSJR", t("columnSJR"), (item) => getTagValue(item, TAGS.scopusSJR)],
      ["medImpactFactor", t("columnImpact"), getImpactValue],
      ["medImpactMetricSource", t("columnMetricSource"), (item) => getTagValue(item, TAGS.metricSource)]
    ];
    for (const [dataKey, label, dataProvider] of columns) {
      const key = await Z.ItemTreeManager.registerColumn({
        dataKey,
        label,
        pluginID,
        enabledTreeIDs: ["main"],
        dataProvider
      });
      columnKeys.push(key);
    }
  }

  async function unregisterColumn() {
    const Z = getZotero();
    if (Z?.ItemTreeManager?.unregisterColumn) {
      for (const key of columnKeys) {
        await Z.ItemTreeManager.unregisterColumn(key);
      }
    }
    columnKeys = [];
  }

  return {
    async init({ rootURI: initRootURI } = {}) {
      rootURI = initRootURI || rootURI;
      log("init() called");
      let Z = getZotero();
      if (!Z) Z = await waitForZotero();
      if (!Z) {
        log("Zotero is not available after waiting for main window.");
        return;
      }
      if (Z.initializationPromise) await Z.initializationPromise;
      if (Z.uiReadyPromise) await Z.uiReadyPromise;
      loadFTL();
      registerMenu();
      await registerColumn();
      ensureItemMenu();
      log("init() completed");
    },

    async shutdown() {
      unregisterMenu();
      await unregisterColumn();
    }
  };
})();
