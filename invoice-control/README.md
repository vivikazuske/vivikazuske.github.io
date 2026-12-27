# Invoice Control

Reconcile incoming invoices against approved purchase orders, identify exceptions and prepare records for human review.

[Open interactive workspace](https://vivikazuske.github.io/invoice-control/)

## Implemented workflow

- Capture invoice and approved order
- Compare references & amounts
- Review exceptions
- Export review queue

A variance above the chosen tolerance, missing PO or repeated invoice ID triggers an exception. Approval is blocked until the underlying exception is resolved.

Editable synthetic records, live filtered KPIs, chart, diagnostics, browser-local persistence, activity log and CSV export. The [shared browser implementation](../demo-assets/workspace.js) uses deterministic rules. No third-party services or live AI. This is an independently developed portfolio demonstrator, not a reconstruction of a client system. Production integrations, secure shared storage and identity/access controls are outside the scope.
