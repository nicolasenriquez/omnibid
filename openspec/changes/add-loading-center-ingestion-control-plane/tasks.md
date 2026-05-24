# Tasks

## 1. Domain and persistence

- [x] 1.1 Inspect existing migrations/models for `ingestion_units`, `pipeline_jobs`, `source_checkpoints`, `PipelineRun`, `PipelineRunStep`, `SourceFile`, and `IngestionBatch`.
  Notes: prefer reusing existing operational tables if they satisfy the load-unit contract.
  Notes: inspection baseline and reuse decisions documented in `openspec/changes/add-loading-center-ingestion-control-plane/persistence-inspection-1.1.md`.
- [x] 1.2 Define Loading Center source lanes, load-unit statuses, phases, event types, and contract-result shapes.
    Notes: include lifecycle roles: API as current/delta Publicadas lane, Monthly CSV as historical/post-close completeness lane; update `CONTEXT.md` only if domain vocabulary is resolved for future product use.
    Notes: source-lane health cards should show `Saludable / Degradado / Bloqueado`, last successful timestamp, and actionable failed-job count.
    Notes: shared contract models added in `backend/api/loading_center_contract.py` with unit coverage in `tests/unit/test_loading_center_contract_models.py`.
- [x] 1.3 Add or extend load-unit persistence for shared source-lane status.
  Notes: add new tables only for missing primitives that cannot fit existing `pipeline_jobs` or `ingestion_units`.
  Notes: `backend/pipeline/load/loading_center_metadata.py` now persists lane/status/phase under `ingestion_units.metadata` and `backend/pipeline/orchestration/worker.py` writes status transitions through that shared shape.
- [x] 1.4 Add append-only load-unit events.
  Notes: use a dedicated append-only `load_unit_events` table unless an equivalent append-only table already exists; the event timeline must support both Monthly CSV and Mercado Publico API loads.
  Notes: this slice uses append-only `loading_center.events[]` entries inside persisted `ingestion_units.metadata` as the equivalent event timeline channel before dedicated-table expansion.
- [x] 1.5 Add load artifact and contract-result storage if existing metadata fields are insufficient.
  Notes: reuse `source_files.source_meta`, `source_checkpoints.checkpoint_meta`, and request/payload metadata where safe.
  Notes: artifact + contract snapshots now persist through `append_load_artifact` / `set_contract_result_snapshot` in manual CSV source metadata (`backend/api/routers/manual_uploads.py`) and checkpoint metadata (`backend/pipeline/load/checkpoints.py`).
- [x] 1.6 Add Alembic migration and ORM models only for newly required persistence.
  Notes: keep revision ids within the repo's Alembic length rule.
  Notes: no new SQL persistence primitive required in this slice; decision documented in `openspec/changes/add-loading-center-ingestion-control-plane/persistence-inspection-1.1.md` under Task 1.6.
- [x] 1.7 Add unit tests for load-unit status transitions and event append behavior.
  Notes: added focused coverage in `tests/unit/test_loading_center_worker_status_transitions.py` and `tests/unit/test_loading_center_persistence_metadata.py` (status transitions + append-only event behavior).

## 2. Monthly CSV adapter

- [ ] 2.1 Wrap existing manual CSV preflight in a Loading Center service.
  Notes: preserve `/uploads/procurement-csv/preflight` compatibility where needed.
- [ ] 2.2 Return versioned CSV contract results.
  Notes: include dataset type, contract version, detected encoding, delimiter, required columns, missing columns, unknown columns, row count, file hash, warnings, and blockers.
- [ ] 2.3 Preserve Monthly CSV lifecycle role for `licitacion` and `orden_compra`.
  Notes: treat CSV as historical/post-close completeness, not as a fallback for day-to-day API freshness.
- [ ] 2.4 Add coverage and business-overlap warnings.
  Notes: distinguish file-hash duplicate, source-row duplicate, and business-key overlap; business-key overlap warns in the first slice unless required keys are missing or malformed.
- [ ] 2.5 Normalize dataset naming and folder patterns.
  Notes: prevent `orden_compra` versus `orden-compra` drift between profiling, staging, ingestion, and contracts.
- [ ] 2.6 Convert manual submit into a load-unit-backed job.
  Notes: keep current `SourceFile`, `PipelineRun`, `PipelineRunStep`, and `IngestionBatch` lineage.
- [ ] 2.7 Emit load-unit events for staging, raw, normalized, silver, finalizing, completed, and failed.
  Notes: do not rely only on progress embedded in `PipelineRun.config`.
- [ ] 2.8 Replace generic failure-only responses with structured error payloads.
  Notes: include `error_code`, `public_message`, safe `internal_message`, `failed_phase`, `retryable`, and `diagnostic_ref`.
- [ ] 2.9 Add tests for duplicate hash, invalid dataset type, naming drift, missing columns, business-key overlap, lifecycle role metadata, successful load, and failed load.
  Notes: include duplicate same-dataset `completed_noop` and duplicate conflicting-dataset blocker cases.

## 3. Mercado Publico API adapter

- [ ] 3.1 Wrap active-discovery, rolling-window, detail-by-codigo, daily-refresh, and refresh-only replay modes.
  Notes: reuse the existing Mercado Publico API lane; do not create parallel request execution.
- [ ] 3.2 Add API preflight endpoint with budget, lock, ticket, state mapping, request-estimate, and replay validation.
- [ ] 3.3 Preserve Publicadas semantics in operator preflight.
  Notes: `Publicadas / Activas` is the user-facing label; `estado=activas` is current discovery; `CodigoEstado=5` is response classification.
- [ ] 3.4 Preserve API lifecycle role in preflight/readiness.
  Notes: treat API as current/delta lane for daily Publicadas freshness, not a historical bulk source; missing offers/adjudication/OC on Publicada records are lifecycle-pending, not load failures.
- [ ] 3.5 Ensure `ticket` is never returned in frontend payloads.
- [ ] 3.6 Expose remaining daily request budget in Loading Center status.
- [ ] 3.7 Emit load-unit events for request, payload, snapshot, canonicalization, Silver postprocess, completed, and failed.
- [ ] 3.8 Add tests for disabled API, missing ticket, budget exceeded, dry-run/preflight, state mapping, lifecycle role metadata, redaction, and refresh-only replay.
  Notes: include discovery-only Publicadas remaining visible with missing/incomplete detail status.

## 4. Backend API routes

- [ ] 4.1 Add `backend/api/routers/loading_center.py` or extend existing manual-upload/operations routes if that is less duplicative.
- [ ] 4.2 Register the router in `backend/main.py`.
- [ ] 4.3 Implement `GET /loading-center/sources`.
- [ ] 4.4 Implement `GET /loading-center/contracts`.
- [ ] 4.5 Implement `GET /loading-center/readiness`.
- [ ] 4.6 Implement `GET /loading-center/jobs`.
  Notes: this is one unified job list across both lanes with lane/status/date/mode filters, not separate CSV and API tables.
- [ ] 4.7 Implement `GET /loading-center/jobs/{load_unit_id}`.
- [ ] 4.8 Implement `GET /loading-center/jobs/{load_unit_id}/events`.
- [ ] 4.9 Implement source-specific preflight and submit endpoints.
- [ ] 4.10 Implement retry, cancel, and replay endpoints with safe state checks.
  Notes: if the first implementation slice is read-only, keep these endpoints contract-defined and gate execution behind state checks until the operator flow is ready.

## 5. Frontend Centro de Carga

- [ ] 5.1 Add route `client/app/centro-carga`.
  Notes: keep `/ingesta` intact and expose `/centro-carga` as the alias so operators do not end up with two separate ingestion workflows.
- [ ] 5.2 Add source selector for `CSV mensual` and `API Mercado Publico`.
- [ ] 5.3 Add Monthly CSV preflight panel.
  Notes: show contract version, missing columns, duplicate artifact status, business overlap, warnings, and blockers.
- [ ] 5.4 Add API preflight panel.
  Notes: show `Publicadas / Activas` as the mode label and keep `estado=activas` plus `CodigoEstado=5` in technical detail/help surfaces only.
- [ ] 5.5 Add jobs table with filters by source, status, and date.
  Notes: expose replay as a top-level row action with the same safe-state checks as job detail.
  Notes: default ordering should be latest activity first, not latest success.
- [ ] 5.6 Add job detail drawer/page with event timeline and metrics.
  Notes: show source artifact and lineage context before metrics; operators should audit provenance first and counters second.
- [ ] 5.7 Add readiness cards for analyst-facing trust.
  Notes: `completed_noop` is audit-visible but does not advance freshness; show no-op history separately from source freshness.
  Notes: operational summary should separate the last mutating CSV load from the last no-op CSV load.
  Notes: lifecycle coverage should be a first-class operational summary card separate from readiness.
  Notes: API budget remaining should be a top-level operational summary card, not only an API preflight detail.
  Notes: failed jobs requiring action should also be a top-level operational summary card, but resolved failures should not count.
  Notes: use `Sin cambios` as the UI label for `completed_noop`.
  Notes: `completed_noop` rows should still support replay under the same safe-state checks when replayable.
- [ ] 5.8 Show lifecycle-pending versus ingestion-failed availability distinctly.
  Notes: use `lifecycle_pending` for unreleased procurement facts and `pending_detail` for enrichment gaps; avoid false alerts for missing offers, adjudication, competitors, or purchase orders on still-Publicada licitaciones.
  Notes: use Spanish-facing labels such as `Aún no liberado` for `lifecycle_pending` and `Pendiente de detalle` for `pending_detail`.
- [ ] 5.9 Add reconciliation warning panel as read-only initial scope.
- [ ] 5.10 Ensure all final UI labels are Spanish.

## 6. Documentation

- [ ] 6.1 Update ingestion architecture docs with the Loading Center boundary.
- [ ] 6.2 Update Mercado Publico API runbook with UI-driven execution notes and Publicadas semantics.
- [ ] 6.3 Add or update Monthly CSV loading runbook.
  Notes: document preflight, contract results, duplicate handling, business overlap, structured failures, and replay/retry posture.
- [ ] 6.4 Add domain vocabulary to `CONTEXT.md` only if the terms are resolved as product language.
  Notes: use terms such as Centro de Carga, Source Lane, Load Unit, Artifact, Promotion, Replay, Reconciliation, and Readiness.
- [ ] 6.5 Update `CHANGELOG.md` with a concise user-facing summary of the Loading Center change.
- [ ] 6.6 Add an ADR only if the team decides a hard-to-reverse tradeoff.
  Notes: examples include durable worker versus FastAPI background tasks, or new load-unit tables versus existing `ingestion_units`.

## 7. Validation

- [ ] 7.1 Run backend lint/type/test gates.
  Notes: Docker-first commands: `rtk just lint`, `rtk just type`, and `rtk just test-unit`.
- [ ] 7.2 Run Monthly CSV preflight and submit tests.
- [ ] 7.3 Run Mercado Publico API smoke/dry-run tests.
  Notes: Docker-first command: `rtk just mp-api-smoke`.
- [ ] 7.4 Run Loading Center route tests.
- [ ] 7.5 Run frontend type/lint tests if UI is included.
  Notes: use pnpm/Corepack-backed commands or repo wrappers; never use `npm` in `client/`.
- [ ] 7.6 Run Docker smoke path if runtime behavior changed.
  Notes: Docker-first command: `rtk just docker-smoke`.
- [ ] 7.7 Document any blocked checks with exact command and failure.
