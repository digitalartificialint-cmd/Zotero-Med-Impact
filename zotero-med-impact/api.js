/* Main logic for Zotero Med-Impact */

var ZoteroMedImpact = (() => {
  let toolsMenuId = null;
  let columnKey = null;
  let impactColumnKey = null;
  const pluginID = "zotero-med-impact@local";
  const menuID = "zotero-med-impact-menu";
  const JCR_API_KEY = ""; // Optional: add Clarivate JCR API key here
  const JCR_API_BASE = "https://api.clarivate.com/apis/wos-jcr/v1";
  const QUARTILE_TAG_PREFIX = "Quartile: ";
  const CITATIONS_TAG_PREFIX = "Citations: ";
  const IMPACT_TAG_PREFIX = "Impact Factor (JCR): ";
  const OPENALEX_IMPACT_TAG_PREFIX = "Journal Impact (OpenAlex ratio): ";
  const SJR_PREF_KEY = "extensions.zotero-med-impact.sjrCsvPath";
  const ITEM_MENU_ID = "zotero-med-impact-itemmenu";
  const ITEM_MENU_SEP_ID = "zotero-med-impact-sep";
  const ITEM_MENU_PREF_KEY = "extensions.zotero-med-impact.enableItemMenu";
  let sjrCache = null;
  let sjrCacheLoaded = false;

  let rootURI = null;

  function getZotero() {
    return globalThis.Zotero || null;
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
    if (!win?.MozXULElement?.insertFTLIfNeeded || !rootURI) {
      log("FTL not loaded (missing MozXULElement or rootURI)");
      return;
    }
    const locale = Z?.locale || "en-US";
    const primary = `${rootURI}locale/${locale}/zotero-med-impact.ftl`;
    win.MozXULElement.insertFTLIfNeeded(primary);
    if (locale !== "en-US") {
      const fallback = `${rootURI}locale/en-US/zotero-med-impact.ftl`;
      win.MozXULElement.insertFTLIfNeeded(fallback);
    }
    log(`FTL loaded for locale ${locale}`);
  }

  function getItemISSN(item) {
    try {
      const issn = item.getField?.("ISSN");
      return issn ? String(issn).trim() : null;
    } catch (e) {
      return null;
    }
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
    const normalized = [];
    for (const m of matches) {
      normalized.push(m.replace(/[^0-9X]/g, ""));
    }
    if (normalized.length) {
      return [...new Set(normalized)];
    }
    const fallback = String(value).split(/[;,/\\|\s]+/).map((s) => s.replace(/[^0-9X]/gi, "").toUpperCase());
    const clean = fallback.filter((s) => s.length === 8);
    return [...new Set(clean)];
  }

  function normalizePath(pathLike) {
    if (!pathLike) return null;
    if (typeof pathLike === "string") {
      const t = pathLike.trim();
      return t || null;
    }
    if (typeof pathLike?.path === "string") {
      const t = pathLike.path.trim();
      return t || null;
    }
    try {
      const t = String(pathLike).trim();
      if (!t || t === "[object Object]") return null;
      return t;
    } catch (e) {
      return null;
    }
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
    item.setAttribute("class", "menuitem-iconic");
    item.setAttribute("label", "Impact Factor Getir");
    item.addEventListener("command", async () => {
      try {
        const zp = win.Zotero?.getActiveZoteroPane?.();
        const items = zp?.getSelectedItems?.() || [];
        const progress = new win.Zotero.ProgressWindow({ closeOnClick: true });
        progress.changeHeadline("Zotero Med-Impact");
        progress.show();
        let i = 0;
        for (const it of items) {
          i += 1;
          progress.changeHeadline(`Metrikler alınıyor (${i}/${items.length})`);
          await fetchAndTag(it);
        }
        progress.changeHeadline("Tamamlandı");
      } catch (e) {
        log("Item menu command failed", e);
      }
    });
    menu.appendChild(sep);
    menu.appendChild(item);
    log("Item menu injected");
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
      if (attempts < 10) {
        win.setTimeout(tryLater, 500);
      } else {
        log("Item menu injection failed after retries");
      }
    };
    win.setTimeout(tryLater, 500);
  }

  function isItemMenuEnabled() {
    try {
      const Z = getZotero();
      return Z?.Prefs?.get?.(ITEM_MENU_PREF_KEY) === true;
    } catch (e) {
      return false;
    }
  }

  function resetSJRCache() {
    sjrCache = null;
    sjrCacheLoaded = false;
  }

  function getSJRPath() {
    const Z = getZotero();
    return Z?.Prefs?.get?.(SJR_PREF_KEY) || "";
  }

  function setSJRPath(path) {
    const Z = getZotero();
    Z?.Prefs?.set?.(SJR_PREF_KEY, normalizePath(path) || "");
    resetSJRCache();
  }

  function promptCSVPath(win) {
    try {
      const current = getSJRPath();
      const entered = win?.prompt?.("Quartile CSV dosya yolunu girin", current || "");
      if (!entered) return null;
      const path = String(entered).trim();
      return path || null;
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
      fp.init(win, "Quartile CSV Dosyası Seç", fp.modeOpen);
      fp.appendFilter("CSV Files", "*.csv");
      fp.appendFilters(fp.filterAll);
      const rv = await fp.show();
      if (rv === fp.returnOK) {
        return normalizePath(fp.file);
      }
      return promptCSVPath(win);
    } catch (e) {
      log("CSV file picker failed", e);
      return promptCSVPath(win);
    }
  }


  async function doFetch(url, options) {
    if (globalThis.fetch) return fetch(url, options);
    if (!globalThis.Zotero?.HTTP?.request) {
      throw new Error("fetch is not available and Zotero.HTTP.request missing");
    }
    const res = await Zotero.HTTP.request("GET", url, { headers: options?.headers || {} });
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
          if (typeof text === "string") {
            return text;
          }
        } catch (e) {}
      }
    }
    try {
      const { IOUtils } = ChromeUtils.importESModule("resource://gre/modules/IOUtils.sys.mjs");
      return await IOUtils.readUTF8(path);
    } catch (e) {
      log("Failed to read SJR CSV file", e);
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

  async function loadSJRData() {
    if (sjrCacheLoaded) return sjrCache;
    sjrCacheLoaded = true;
    const Z = getZotero();
    const path = Z?.Prefs?.get?.(SJR_PREF_KEY);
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
      for (const key of extractISSNCandidates(issn)) {
        map.set(key, q);
      }
      for (const key of extractISSNCandidates(eissn)) {
        map.set(key, q);
      }
    }
    sjrCache = map;
    log(`SJR map loaded (${map.size} ISSN key)`);
    return sjrCache;
  }

  async function getQuartileForISSN(issnOrList) {
    if (!issnOrList) return null;
    const map = await loadSJRData();
    if (!map) return null;
    const list = Array.isArray(issnOrList) ? issnOrList : [issnOrList];
    for (const value of list) {
      const candidates = extractISSNCandidates(value);
      for (const key of candidates) {
        const q = map.get(key);
        if (q) return q;
      }
    }
    return null;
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
    return { type: "openalex", citations, sourceId, issn };
  }

  async function fetchOpenAlexVenue(sourceId) {
    if (!sourceId) return null;
    const url = sourceId.replace("https://openalex.org/", "https://api.openalex.org/sources/");
    const res = await doFetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const citedBy = data?.cited_by_count;
    const worksCount = data?.works_count;
    if (typeof citedBy === "number" && typeof worksCount === "number" && worksCount > 0) {
      const ratio = citedBy / worksCount;
      const issn = data?.issn_l || (Array.isArray(data?.issn) ? data.issn[0] : null);
      return {
        type: "venue",
        citedBy,
        worksCount,
        ratio,
        issn
      };
    }
    return null;
  }

  async function fetchJCRImpactFactor(issn) {
    if (!JCR_API_KEY || !issn) return null;
    const url = `${JCR_API_BASE}/journals?issn=${encodeURIComponent(issn)}`;
    const res = await doFetch(url, {
      headers: {
        "X-ApiKey": JCR_API_KEY
      }
    });
    if (!res.ok) return null;
    const data = await res.json();
    const impact = data?.data?.[0]?.metrics?.impactFactor;
    if (typeof impact === "number") {
      return { type: "impact_factor", value: impact };
    }
    return null;
  }

  async function fetchCrossrefMeta(doi) {
    const url = `https://api.crossref.org/works/${encodeURIComponent(doi)}`;
    const res = await doFetch(url, {
      headers: {
        "User-Agent": "Zotero-Med-Impact/0.3.13 (mailto:you@example.com)"
      }
    });
    if (!res.ok) return null;
    const data = await res.json();
    const count = data?.message?.["is-referenced-by-count"];
    const issnList = Array.isArray(data?.message?.ISSN) ? data.message.ISSN : [];
    return {
      citations: typeof count === "number" ? count : null,
      issn: issnList[0] || null,
      issnList
    };
  }

  async function addTagToItem(item, tagText) {
    item.addTag(tagText);
    await item.saveTx();
  }

  function getCleanDOI(item) {
    const raw = item.getField("DOI");
    if (!raw) return null;
    if (globalThis.Zotero?.Utilities?.cleanDOI) {
      return Zotero.Utilities.cleanDOI(raw);
    }
    return raw.trim();
  }

  function getTagValue(item, prefix) {
    const tags = item.getTags?.() || [];
    for (const tag of tags) {
      const t = typeof tag === "string" ? tag : tag.tag;
      if (t?.startsWith(prefix)) {
        return t.slice(prefix.length);
      }
    }
    return null;
  }

  function getImpactValue(item) {
    return (
      getTagValue(item, IMPACT_TAG_PREFIX) ||
      getTagValue(item, OPENALEX_IMPACT_TAG_PREFIX) ||
      ""
    );
  }

  async function resolveISSNCandidatesForItem(item) {
    const out = [];
    const itemISSN = getItemISSN(item);
    if (itemISSN) {
      out.push(itemISSN);
    }
    try {
      const extra = item.getField?.("extra");
      if (extra) {
        out.push(extra);
      }
    } catch (e) {}

    const doi = getCleanDOI(item);
    if (doi) {
      try {
        const openAlex = await fetchOpenAlex(doi);
        if (openAlex?.issn) {
          out.push(openAlex.issn);
        }
        if (openAlex?.sourceId) {
          const venue = await fetchOpenAlexVenue(openAlex.sourceId);
          if (venue?.issn) {
            out.push(venue.issn);
          }
        }
      } catch (e) {
        log("ISSN resolve via OpenAlex failed", e);
      }
      try {
        const crossref = await fetchCrossrefMeta(doi);
        if (crossref?.issnList?.length) {
          out.push(...crossref.issnList);
        }
      } catch (e) {
        log("ISSN resolve via Crossref failed", e);
      }
    }

    const normalized = [];
    for (const v of out) {
      normalized.push(...extractISSNCandidates(v));
    }
    return [...new Set(normalized)];
  }

  async function fetchAndTag(item) {
    const doi = getCleanDOI(item);
    if (!doi) return;

    let citations = null;
    let crossrefMeta = null;
    let openAlexSourceId = null;
    let openAlexISSN = null;
    try {
      const openAlex = await fetchOpenAlex(doi);
      if (openAlex?.citations !== null) {
        citations = openAlex.citations;
      }
      openAlexSourceId = openAlex?.sourceId;
      openAlexISSN = openAlex?.issn || null;
    } catch (e) {
      log("OpenAlex fetch failed", e);
    }

    if (citations === null) {
      try {
        crossrefMeta = await fetchCrossrefMeta(doi);
        if (typeof crossrefMeta?.citations === "number") {
          citations = crossrefMeta.citations;
        }
      } catch (e) {
        log("Crossref fetch failed", e);
      }
    }

    if (citations !== null) {
      await addTagToItem(item, `${CITATIONS_TAG_PREFIX}${citations}`);
    }

    let venueISSN = null;
    if (openAlexSourceId) {
      try {
        const venue = await fetchOpenAlexVenue(openAlexSourceId);
        if (venue) {
          await addTagToItem(item, `Journal Cited-by: ${venue.citedBy}`);
          await addTagToItem(item, `Journal Works: ${venue.worksCount}`);
          await addTagToItem(item, `${OPENALEX_IMPACT_TAG_PREFIX}${venue.ratio.toFixed(2)}`);
          venueISSN = venue.issn || null;
        }
      } catch (e) {
        log("OpenAlex venue fetch failed", e);
      }
    }

    const rawISSNCandidates = [];
    const itemISSN = getItemISSN(item);
    if (openAlexISSN) rawISSNCandidates.push(openAlexISSN);
    if (venueISSN) rawISSNCandidates.push(venueISSN);
    if (crossrefMeta?.issnList?.length) rawISSNCandidates.push(...crossrefMeta.issnList);
    if (itemISSN) rawISSNCandidates.push(itemISSN);
    try {
      const extra = item.getField?.("extra");
      if (extra) rawISSNCandidates.push(extra);
    } catch (e) {}

    if (rawISSNCandidates.length) {
      try {
        const quartile = await getQuartileForISSN(rawISSNCandidates);
        if (quartile) {
          await addTagToItem(item, `${QUARTILE_TAG_PREFIX}${quartile}`);
        }
      } catch (e) {
        log("Quartile lookup failed", e);
      }
    }

    const jcrISSN = openAlexISSN || venueISSN || crossrefMeta?.issn || itemISSN || null;
    if (jcrISSN) {
      try {
        const jcr = await fetchJCRImpactFactor(jcrISSN);
        if (jcr) {
          await addTagToItem(item, `${IMPACT_TAG_PREFIX}${jcr.value}`);
        }
      } catch (e) {
        log("JCR fetch failed", e);
      }
    }
  }

  async function applyQuartileToItem(item) {
    const candidates = await resolveISSNCandidatesForItem(item);
    if (!candidates.length) return false;
    const quartile = await getQuartileForISSN(candidates);
    if (!quartile) return false;
    await addTagToItem(item, `${QUARTILE_TAG_PREFIX}${quartile}`);
    return true;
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
          onShowing: (event, context) => {
            applyMenuLabel(context, "Impact Factor Getir (Seçili Kayıt)");
          },
          onCommand: async () => {
            const win = Z.getMainWindow?.() || Z.getMainWindow?.();
            const zp = win?.Zotero?.getActiveZoteroPane?.();
            const items = zp?.getSelectedItems?.() || [];
            const progress = new Zotero.ProgressWindow({ closeOnClick: true });
            progress.changeHeadline("Zotero Med-Impact");
            progress.show();
            let i = 0;
            for (const item of items) {
              i += 1;
              progress.changeHeadline(`Metrikler alınıyor (${i}/${items.length})`);
              await fetchAndTag(item);
            }
            progress.changeHeadline("Tamamlandı");
          }
        },
        {
          menuType: "menuitem",
          onShowing: (event, context) => {
            applyMenuLabel(context, "Seçili Kayıtlara Quartile Uygula");
          },
          onCommand: async () => {
            const win = Z.getMainWindow?.() || Z.getMainWindow?.();
            const zp = win?.Zotero?.getActiveZoteroPane?.();
            const items = zp?.getSelectedItems?.() || [];
            const progress = new Zotero.ProgressWindow({ closeOnClick: true });
            progress.changeHeadline("Zotero Med-Impact");
            progress.show();
            let i = 0;
            let updated = 0;
            for (const item of items) {
              i += 1;
              progress.changeHeadline(`Quartile uygulanıyor (${i}/${items.length})`);
              if (await applyQuartileToItem(item)) {
                updated += 1;
              }
            }
            progress.changeHeadline(`Tamamlandı (${updated} kayıt güncellendi)`);
          }
        },
        {
          menuType: "separator"
        },
        {
          menuType: "menuitem",
          onShowing: (event, context) => {
            applyMenuLabel(context, "Quartile CSV Dosyası Seç");
          },
          onCommand: async () => {
            const win = Z.getMainWindow?.() || globalThis.window;
            const path = await pickSJRCSVFile(win);
            if (!path) return;
            if (!/\.csv$/i.test(path)) {
              Zotero.alert(
                win,
                "Zotero Med-Impact",
                "Seçilen dosya CSV değil. Lütfen .csv dosyası seçin (.xls/.xlsx desteklenmez)."
              );
              return;
            }
            const text = await readTextFile(path);
            if (!text) {
              Zotero.alert(
                win,
                "Zotero Med-Impact",
                "CSV dosyası okunamadı. Dosya kodlamasını UTF-8 yapın ve tekrar deneyin."
              );
              return;
            }
            setSJRPath(path);
            Zotero.alert(win, "Zotero Med-Impact", `Quartile CSV dosyası ayarlandı:\n${path}`);
          }
        },
        {
          menuType: "menuitem",
          onShowing: (event, context) => {
            applyMenuLabel(context, "Quartile CSV Yolunu Göster / Seç");
          },
          onCommand: async () => {
            const win = Z.getMainWindow?.() || globalThis.window;
            const path = getSJRPath();
            if (!path) {
              const selectedPath = await pickSJRCSVFile(win);
              if (!selectedPath) return;
              if (!/\.csv$/i.test(selectedPath)) {
                Zotero.alert(
                  win,
                  "Zotero Med-Impact",
                  "Seçilen dosya CSV değil. Lütfen .csv dosyası seçin (.xls/.xlsx desteklenmez)."
                );
                return;
              }
              const text = await readTextFile(selectedPath);
              if (!text) {
                Zotero.alert(
                  win,
                  "Zotero Med-Impact",
                  "CSV dosyası okunamadı. Dosya kodlamasını UTF-8 yapın ve tekrar deneyin."
                );
                return;
              }
              setSJRPath(selectedPath);
              Zotero.alert(win, "Zotero Med-Impact", `Quartile CSV dosyası ayarlandı:\n${selectedPath}`);
              return;
            }
            Zotero.alert(
              win,
              "Zotero Med-Impact",
              path ? `Ayarlı CSV yolu:\n${path}` : "Quartile CSV dosyası henüz seçilmedi."
            );
          }
        },
        {
          menuType: "menuitem",
          onShowing: (event, context) => {
            applyMenuLabel(context, "Quartile CSV Ayarını Temizle");
          },
          onCommand: () => {
            const win = Z.getMainWindow?.() || globalThis.window;
            setSJRPath("");
            Zotero.alert(win, "Zotero Med-Impact", "Quartile CSV ayarı temizlendi.");
          }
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
    columnKey = await Z.ItemTreeManager.registerColumn({
      dataKey: "medImpactQuartile",
      label: "Quartile",
      pluginID,
      enabledTreeIDs: ["main"],
      dataProvider: (item) => {
        return getTagValue(item, QUARTILE_TAG_PREFIX) || "";
      }
    });

    impactColumnKey = await Z.ItemTreeManager.registerColumn({
      dataKey: "medImpactFactor",
      label: "Impact Factor",
      pluginID,
      enabledTreeIDs: ["main"],
      dataProvider: (item) => {
        return getImpactValue(item);
      }
    });
  }

  async function unregisterColumn() {
    const Z = getZotero();
    if (columnKey && Z?.ItemTreeManager?.unregisterColumn) {
      await Z.ItemTreeManager.unregisterColumn(columnKey);
    }
    if (impactColumnKey && Z?.ItemTreeManager?.unregisterColumn) {
      await Z.ItemTreeManager.unregisterColumn(impactColumnKey);
    }
    columnKey = null;
    impactColumnKey = null;
  }

  return {
    async init({ rootURI: initRootURI } = {}) {
      rootURI = initRootURI || rootURI;
      log("init() called");
      // Ensure Zotero is initialized
      let Z = getZotero();
      if (!Z) Z = await waitForZotero();
      if (!Z) {
        log("Zotero is not available after waiting for main window.");
        return;
      }
      log("Zotero available, registering menus/columns");
      if (Z.initializationPromise) {
        await Z.initializationPromise;
      }
      if (Z.uiReadyPromise) {
        await Z.uiReadyPromise;
      }
      registerMenu();
      await registerColumn();
      ensureItemMenu();
      log("init() completed");
    },

    async shutdown() {
      unregisterMenu();
      await unregisterColumn();
      try {
      } catch (e) {}
    }
  };
})();
