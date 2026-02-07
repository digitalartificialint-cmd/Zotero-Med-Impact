[README.md](https://github.com/user-attachments/files/25150983/README.md)
# Zotero Med-Impact

Zotero Med-Impact is a Zotero 8 extension that helps medical researchers enrich library records with journal-level and article-level impact signals in seconds.

It can fetch citation-related metrics via DOI, apply quartile tags from your own CSV dataset, and display impact data directly in custom Zotero columns.

## Why Zotero Med-Impact

Literature screening is faster when impact indicators are visible inside your workflow.  
Zotero Med-Impact keeps everything inside Zotero so you do not need to switch between multiple tools while reviewing papers.

## Features

- Fetches metrics for selected items from Zotero Tools menu
- Reads DOI and queries OpenAlex/Crossref
- Tags records with citation count and impact-related values
- Supports quartile mapping (`Q1`, `Q2`, `Q3`, `Q4`) from external CSV
- Adds custom library columns: `Impact Factor`, `Quartile`
- Compatible with Zotero `8.0+` bootstrap extension architecture

## Requirements

- Zotero `8.0+`
- macOS/Windows/Linux
- Internet access for OpenAlex/Crossref requests
- Optional quartile CSV file for local quartile mapping

## Installation

1. Download the latest `.xpi` release.
2. In Zotero, open `Tools -> Plugins`.
3. Click the gear icon and choose `Install Plugin From File...`.
4. Select the downloaded `.xpi`.
5. Restart Zotero.

## Usage

### 1) Fetch impact metrics

1. Select one or more items in your Zotero library.
2. Open `Tools -> Impact Factor Getir (Seçili Kayıt)`.
3. The plugin fetches DOI-based data and writes tags to items.

### 2) Load quartile CSV

1. Open `Tools -> Quartile CSV Dosyası Seç`.
2. Choose your `.csv` file.
3. Open `Tools -> Seçili Kayıtlara Quartile Uygula`.
4. Quartile tags are applied to selected records.

## Expected CSV Format

The CSV must include a quartile column and at least one ISSN field.

Supported header variants include:

- `issn`, `issn1`, `issn 1`
- `e-issn`, `eissn`
- `best quartile`, `quartile`

Example:

```csv
Title,ISSN,E-ISSN,Best Quartile
Journal A,1234-5678,8765-4321,Q1
Journal B,1111-2222,,Q2
```

## Build `.xpi` From Source

From project root:

```bash
cd zotero-med-impact
zip -r ../zotero-med-impact-<version>.xpi . -x "*.DS_Store" -x "__MACOSX"
```

## Project Structure

```text
zotero-med-impact/
  manifest.json
  bootstrap.js
  api.js
  locale/
  assets/
```

## Troubleshooting

- Quartile column is empty: confirm DOI/ISSN metadata exists and CSV contains matching ISSN values.
- Quartile still missing: re-run `Seçili Kayıtlara Quartile Uygula` after selecting items.
- CSV cannot be read: check file permissions, save as UTF-8, and use `.csv` (not `.xls/.xlsx`).

## Disclaimer

This plugin is an independent community tool and is not affiliated with Zotero, Clarivate, OpenAlex, or Crossref.
