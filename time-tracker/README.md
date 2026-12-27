# Project Time Studio

Capture billable and non-billable work, review conflicting sessions, understand project allocation and export a timesheet.

[Open interactive workspace](https://vivikazuske.github.io/time-tracker/)

## Implemented workflow

- Log working session
- Validate time ranges
- Review project allocation
- Export timesheet

Each session must end after it starts. Overlapping entries on the same day are rejected. Time is tracked locally, not synchronized to payroll.

Editable synthetic records, live filtered KPIs, chart, diagnostics, browser-local persistence, activity log and CSV export. The [shared browser implementation](../demo-assets/workspace.js) uses deterministic rules. No third-party services or live AI. This is an independently developed portfolio demonstrator, not a reconstruction of a client system. Production integrations, secure shared storage and identity/access controls are outside the scope.
