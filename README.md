# Zotero Med-Impact

Zotero Med-Impact is a Zotero 8–10 extension for enriching medical literature records with DOI-based citation data, journal metrics, and quartile labels.

## Features

- Fetches DOI-based citation counts via OpenAlex/Crossref
- Supports Clarivate WoS/JCR API key input for JCR journal metrics
- Supports Elsevier Scopus API key input and optional InstToken
- Keeps local CSV quartile mapping as a fallback
- Adds custom Zotero columns for `Quartile`, `JCR IF`, `JCR Q`, `CiteScore`, `Scopus Q`, `SJR`, `Impact / Metric`, and `Metric Source`
- Includes Turkish and English UI text

## Provider Priority

The extension attempts to enrich selected items in this order:

1. Clarivate WoS/JCR API, if configured
2. Elsevier Scopus Serial Title API, if configured
3. Local CSV quartile file, if configured
4. OpenAlex/Crossref DOI metadata for citation count and ISSN resolution

## API Settings

Open Zotero `Tools` and use:

- `Set Clarivate WoS/JCR API Key`
- `Set Elsevier Scopus API Key`
- `Set Elsevier InstToken (Optional)`
- `Show API Settings Status`
- `Clear API Settings`

API keys are stored locally in Zotero preferences.

## Local CSV Fallback

The CSV file should include at least one ISSN column and a quartile column.

Supported header names include:

- `issn`, `issn1`, `issn 1`
- `e-issn`, `eissn`
- `best quartile`, `quartile`

Example:

```csv
Title,ISSN,E-ISSN,Best Quartile
Journal A,1234-5678,8765-4321,Q1
Journal B,1111-2222,,Q2
```

## Build

```bash
cd zotero-med-impact
zip -r zotero-med-impact-0.4.19.xpi bootstrap.js README.md manifest.json api.js clinical-app assets locale -x "*.DS_Store" -x "__MACOSX"
```

## Compatibility

- Zotero 8.0 – 10.0.x (tested target: Zotero 10.0.9)

## Disclaimer

This project is not affiliated with Zotero, Clarivate, Elsevier, OpenAlex, or Crossref. API access depends on each provider's license and access terms.
