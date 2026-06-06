# Zotero Med-Impact v0.4.18

Zotero Med-Impact is a Zotero 8/9 compatible bibliometrics and journal metrics add-on. It enriches selected Zotero items with citation counts, journal metrics, quartile data, and custom item-list columns by using DOI, ISSN, and journal title metadata.

This release is a compatibility release for Zotero 9. It does not add new features and does not change the existing metric, quartile, tagging, column, API, or context-menu behavior from v0.4.17.

## What's New in v0.4.18

- Added Zotero 9.0.x compatibility in the add-on manifest.
- Updated add-on version from `0.4.17` to `0.4.18`.
- Updated `strict_max_version` from `8.*` to `9.0.*`.
- Preserved all stable v0.4.17 behavior.

## Installation

1. Download `zotero-med-impact-0.4.18.xpi` from this GitHub Release.
2. Open Zotero.
3. Go to `Tools > Add-ons`.
4. Click the gear icon and choose `Install Add-on From File...`.
5. Select `zotero-med-impact-0.4.18.xpi`.
6. Restart Zotero if Zotero asks for a restart.

## Main Features

- Fetches article-level citation information by DOI using OpenAlex and Crossref.
- Uses Clarivate WoS/JCR API data when a JCR API key is configured.
- Uses Elsevier Scopus Serial Title data when a Scopus API key is configured.
- Uses a local SCImago/CSV quartile file as the standard open-source fallback source.
- Adds two item right-click menu commands:
  - `Dergi Metriklerini Getir`
  - `Quartile Uygula`
- Adds metric, CSV, SCImago, and API settings commands under Zotero `Tools`.
- Adds custom Zotero item-list columns:
  - `Quartile`
  - `JCR IF`
  - `JCR Q`
  - `CiteScore`
  - `Scopus Q`
  - `SJR`
  - `Impact / Metrik`
  - `Metrik Kaynağı`
- Includes Turkish and English locale files.

## Right-Click Menu Usage

Select one or more Zotero items, then right-click in the item list.

`Dergi Metriklerini Getir`:

- Resolves DOI, ISSN, and journal metadata for selected items.
- Calls the available metric sources according to the configured settings.
- Writes citation, journal metric, source, and quartile information as Zotero tags.
- Example tags:
  - `Citations: 132`
  - `Journal Impact (OpenAlex ratio): 36.28`
  - `Journal Works: 336015`
  - `Metric Source: Local CSV`
  - `Quartile: Q1`
  - `JCR Impact Factor: ...`
  - `Scopus CiteScore: ...`

`Quartile Uygula`:

- Applies only the preferred quartile information to selected items.
- Uses the configured API/CSV availability without changing the general API flow.
- Useful when you only want fast quartile tagging.

The right-click menu keeps the v0.4.17 duplicate-protection behavior. Repeated right-clicks should not create duplicate menu entries.

## Tools Menu

`Dergi Metriklerini Getir (Seçili Kayıt)`:

- Runs the same metric-fetching workflow available from the item right-click menu.

`Seçili Kayıtlara Yerel CSV Quartile Uygula`:

- Applies local CSV quartile information to the currently selected items.

`SCImago Quartile Güncelle`:

- Opens the SCImago export URL in the default browser:
  - https://www.scimagojr.com/journalrank.php?out=xls
- The add-on does not automatically download the file.
- The user downloads the file manually.

`Quartile CSV Dosyası Seç`:

- Lets the user choose the manually downloaded SCImago/CSV file.
- Saves the selected file path locally in Zotero preferences.
- This is the standard file-selection workflow. There is no separate `SCImago Quartile Dosyası Seç` command.

`Quartile CSV Yolunu Göster`:

- Shows the currently configured CSV file path.

`Quartile CSV Ayarını Temizle`:

- Clears the saved CSV file path from Zotero preferences.

`Clarivate WoS/JCR API Anahtarı Gir`:

- Saves the Clarivate API key locally in Zotero preferences.

`Elsevier Scopus API Anahtarı Gir`:

- Saves the Elsevier/Scopus API key locally in Zotero preferences.

`Elsevier InstToken Gir (Opsiyonel)`:

- Saves the optional Elsevier InstToken value for institutional access workflows.

`API Ayar Durumunu Göster`:

- Shows whether Clarivate, Scopus, InstToken, and CSV settings are configured.

`API Ayarlarını Temizle`:

- Clears saved Clarivate, Scopus, and InstToken values.

## Data Source Priority

The add-on uses available data sources in this general order:

1. DOI metadata is resolved through OpenAlex and Crossref.
2. If a Clarivate/JCR API key is configured, JCR metrics are requested.
3. If an Elsevier/Scopus API key is configured, Scopus metrics are requested.
4. If a local SCImago/CSV file is configured, it is used as the open-source quartile fallback.
5. The preferred quartile is written to Zotero tags and custom columns according to the existing v0.4.17 logic.

## SCImago CSV Download and Import

1. In Zotero, click `Tools > SCImago Quartile Güncelle`.
2. Your browser opens:
   - https://www.scimagojr.com/journalrank.php?out=xls
3. Download the SCImago file manually.
4. In Zotero, click `Tools > Quartile CSV Dosyası Seç`.
5. Select the downloaded SCImago/CSV file.
6. Use `Quartile Uygula` or `Dergi Metriklerini Getir` on selected Zotero items.

The CSV file should contain at least one ISSN-like column and one quartile-like column.

Supported ISSN header examples:

- `issn`
- `issn1`
- `issn 1`
- `e-issn`
- `eissn`

Supported quartile header examples:

- `best quartile`
- `quartile`

Example:

```csv
Title,ISSN,E-ISSN,Best Quartile
Journal A,1234-5678,8765-4321,Q1
Journal B,1111-2222,,Q2
```

## API Keys

### Clarivate WoS/JCR

Used for:

- JCR Impact Factor
- JCR Quartile
- Web of Science/JCR journal metrics

Where to get access:

- Clarivate Developer Portal: https://developer.clarivate.com/
- Web of Science APIs: https://developer.clarivate.com/apis/wos

General steps:

1. Sign in to the Clarivate Developer Portal.
2. Create/register an application if required.
3. Request API access according to your institutional subscription.
4. Enter the API key in Zotero via `Tools > Clarivate WoS/JCR API Anahtarı Gir`.

Clarivate access usually depends on institutional subscription and approval.

### Elsevier Scopus

Used for:

- Scopus CiteScore
- Scopus Quartile
- SJR
- SNIP
- Scopus Serial Title metadata

Where to get access:

- Elsevier Developer Portal: https://dev.elsevier.com/
- Scopus API documentation: https://dev.elsevier.com/documentation/ScopusAPI
- API authentication documentation: https://dev.elsevier.com/tecdoc_api_authentication.html

General steps:

1. Sign in to the Elsevier Developer Portal.
2. Request an API key.
3. Make sure Scopus access is available for your institution/account.
4. Enter the API key in Zotero via `Tools > Elsevier Scopus API Anahtarı Gir`.
5. If your institution requires an InstToken, enter it via `Tools > Elsevier InstToken Gir (Opsiyonel)`.

### OpenAlex

Used for:

- DOI lookup
- Article citation count
- Source/journal metadata
- ISSN resolution

Documentation:

- OpenAlex API: https://developers.openalex.org/api-reference/introduction
- Rate limits/authentication: https://docs.openalex.org/how-to-use-the-api/rate-limits-and-authentication

This add-on does not currently expose a separate OpenAlex API key setting. OpenAlex is used through the built-in DOI lookup flow.

### Crossref

Used for:

- DOI metadata
- ISSN metadata
- Publication metadata validation
- Crossref `is-referenced-by-count`

Documentation:

- Crossref REST API: https://www.crossref.org/documentation/retrieve-metadata/rest-api/

Crossref is used as an auxiliary DOI and ISSN metadata source.

## Privacy and Local Storage

- API keys are stored locally in Zotero preferences.
- The selected CSV file path is stored locally in Zotero preferences.
- The add-on does not send API keys to GitHub or to an add-on-owned server.
- Network requests are made only to the relevant provider services: Clarivate, Elsevier, OpenAlex, and Crossref.

## Compatibility Notes

- Tested package target: Zotero 8 and Zotero 9.0.x.
- `strict_min_version`: `8.0`
- `strict_max_version`: `9.0.*`
- No behavior changes were made to:
  - `ensureItemMenu()`
  - `_registerToolsMenu()`
  - `registerColumn()`
  - `fetchAndTag()`
  - `applyPreferredQuartileToItem()`
  - `resolvePreferredQuartileData()`

## Validation

- `api.js` JavaScript syntax check passed.
- `bootstrap.js` JavaScript syntax check passed.
- XPI manifest check passed with version `0.4.18` and Zotero max version `9.0.*`.
- User runtime check confirmed the add-on works correctly before release.
