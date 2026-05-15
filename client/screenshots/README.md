# Screenshots Reference Set

This folder stores visual references used as north-star input for the workspace redesign.

Scope:
- Opportunity workspace screenshots under `/licitaciones`.
- Manual CSV upload flow screenshots.
- Diagnostic snapshots used during troubleshooting.

Rules for OpenSpec Phase 0:
- Screenshots are directional UI references, not data contracts.
- Any element shown here must be classified in:
  - `openspec/changes/redesign-opportunity-and-ingestion-workspaces/data-availability-audit.md`
- If a screenshot element is not source-backed, it must be marked as unavailable (`Sin dato`) or deferred.

Primary captures in this folder:
- `licitaciones-playwright-smoke.png`
- `manual-00-*.png`, `manual-01-*.png`, `manual-02-*.png`, `manual-03-*.png`
- `upload-01-*.png` to `upload-07-*.png`
- `upload-shell-01-*.png` to `upload-shell-04-*.png`

Diagnostic artifacts:
- `diagnose-upload-flow.mjs`, `diagnose-upload-flow.png`
- `inspect-workflow.mjs`
- `manual-upload-smoke.mjs`

Usage note:
- Keep this folder append-only for evidence.
- Do not treat screenshot text/labels as implementation truth without backend/API contract confirmation.
