# Inventory Control

Compare physical stock counts with inventory records, prioritize discrepancies and maintain a reviewable adjustment record.

[Open interactive workspace](https://vivikazuske.github.io/inventory-control/)

## Implemented workflow

- Capture stock count
- Compare with register
- Prioritize discrepancies
- Export reconciliation

Any count discrepancy or stock below its reorder level is flagged. Reviewing a discrepancy requires a note; the source count is never silently overwritten.

Editable synthetic records, live filtered KPIs, chart, diagnostics, browser-local persistence, activity log and CSV export. The [shared browser implementation](../demo-assets/workspace.js) uses deterministic rules. No third-party services or live AI. This is an independently developed portfolio demonstrator, not a reconstruction of a client system. Production integrations, secure shared storage and identity/access controls are outside the scope.
