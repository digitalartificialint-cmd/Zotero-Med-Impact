# Zotero Med-Impact v0.4.19

Compatibility release for Zotero 10. No new features; metric, quartile, tagging, column, API and context-menu behavior is unchanged from v0.4.18.

## What's New in v0.4.19

- Added Zotero 10.0.x compatibility: `strict_max_version` updated from `9.0.*` to `10.0.*`.
- Reviewed the code against APIs removed or changed in Zotero 10 (`getSelectedLibraryID`, `getSelectedCollection`, `collectionTreeRow`, `CookieSandbox`, `fulltextWord`, `HTTP.download`). The add-on uses none of them, so no functional code changes were needed.
- Zotero 8 and 9 remain supported (`strict_min_version: 8.0`).

## Installation

1. Download `zotero-med-impact-0.4.19.xpi` from this GitHub Release.
2. In Zotero, open `Tools > Add-ons`.
3. Click the gear icon and choose `Install Add-on From File...`.
4. Select `zotero-med-impact-0.4.19.xpi` and restart Zotero if asked.

## Compatibility

- Zotero 8.0 – 10.0.x
- Zotero 11 (beta, Firefox 153 base) is not yet supported.

## Release Asset

- `zotero-med-impact-0.4.19.xpi`
