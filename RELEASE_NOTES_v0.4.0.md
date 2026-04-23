# Zotero Med-Impact v0.4.0

Tag: `zoteromedimpact-v0.4.0`

This release adds API provider settings and expands Zotero Med-Impact beyond local CSV quartile mapping.

## Added

- Clarivate WoS/JCR API key setting
- Elsevier Scopus API key setting
- Optional Elsevier InstToken setting
- API settings status viewer
- API settings clear command
- Provider priority flow: `JCR -> Scopus -> Local CSV -> OpenAlex/Crossref`
- New Zotero columns:
- `Quartile`
- `JCR IF`
- `JCR Q`
- `CiteScore`
- `Scopus Q`
- `SJR`
- `Impact / Metric`
- `Metric Source`

## Improved

- Local CSV quartile mapping remains available as a fallback.
- OpenAlex/Crossref continue to resolve DOI, citation count, and ISSN candidates.
- Turkish and English UI labels were refreshed for the new journal metrics workflow.

## Package

XPI file:

```text
zotero-med-impact/zotero-med-impact-0.4.0.xpi
```

## Compatibility

- Zotero 8.0+

## Notes

Clarivate and Elsevier metrics require valid provider access. API availability depends on the user's institutional subscription and provider permissions.
