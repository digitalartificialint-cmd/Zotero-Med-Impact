# Zotero Med-Impact v0.4.1

Tag: `zoteromedimpact-v0.4.1`

This patch release fixes the Zotero item right-click context menu behavior.

## Fixed

- Removed direct DOM/XUL injection into Zotero's internal `zotero-itemmenu`.
- Added item context menu entries through Zotero's official `MenuManager` target: `main/library/item`.
- Prevents the plugin from blocking Zotero's native right-click menu.

## Included

- `Fetch Journal Metrics` in the item context menu
- `Apply Local CSV Quartile to Selected Items` in the item context menu
- Existing Tools menu commands remain available
- API provider settings from `v0.4.0` remain unchanged

## Package

XPI file:

```text
zotero-med-impact/zotero-med-impact-0.4.1.xpi
```

## Compatibility

- Zotero 8.0+
