# Proposal: Add Loading Center Ingestion Control Plane

## Why

Omnibid already has two ingestion lanes that converge toward Raw, Normalized, Silver, and opportunity read models:

- monthly CSV loading from ChileCompra Datos Abiertos for historical/bulk data
- Mercado Publico API sync for current Publicada opportunities, rolling refresh, detail enrichment, snapshots, canonicalization, and replay

These lanes serve different moments of the same procurement lifecycle. The API lane keeps the platform fresh while licitaciones are open/Publicada day to day. The monthly CSV lane fills the historical and post-close record, including licitaciones and ordenes de compra after later lifecycle information becomes available.

Both lanes have useful primitives today, including `source_files`, `source_checkpoints`, `pipeline_runs`, `pipeline_run_steps`, `ingestion_batches`, `pipeline_jobs`, `ingestion_units`, `api_source_request`, `api_source_payload`, and `mercado_publico_notice_snapshot`.

The gap is that these are still separate entry points, not one operator-facing Centro de Carga. Monthly CSV is also under-hardened for an operational loading center: progress is embedded in run config, processing still uses FastAPI background execution, duplicate hash checks do not explain business overlap, and generic failure messages do not give operators enough phase-specific diagnostics.

This change adds a unified Loading Center control plane over the existing lanes. It hardens Monthly CSV and Mercado Publico API execution without creating a third ingestion stack.

## What Changes

- Add a shared Centro de Carga / Loading Center domain model for source lanes, load units, artifacts, contract results, one unified job history, a dedicated append-only event timeline, readiness, and reconciliation warnings, while allowing the first implementation slice to ship read-only if needed.
- Expose replay as a top-level job-table action, not only inside job detail, while keeping the same safe-state checks.
- Harden Monthly CSV loading with versioned contracts, richer preflight reports, artifact/business duplicate separation, durable job/event semantics, structured failures, and explicit readiness.
- Expose Mercado Publico API execution through safe operator preflight for active discovery, rolling window, detail-by-codigo, daily refresh, and refresh-only replay.
- Preserve the API Publicadas semantics:
  - `CodigoEstado = 5` classifies returned records as Publicada.
  - `estado=activas` is the primary current Publicadas discovery query.
  - rolling windows use `DDMMAAAA` date contracts and local filtering fallback.
  - `codigo={CodigoExterno}` is the selective detail lookup.
- Add read-only analyst readiness and source-freshness indicators across CSV and API, with API budget remaining and only actionable failed jobs shown as top-level operational summary cards, while source-lane cards also show their own actionable failed-job counts and `Saludable / Degradado / Bloqueado` labels, and while keeping `completed_noop` loads visible in audit history as `Sin cambios` and still replayable without treating them as source freshness updates or as the last mutating CSV load.
- Present job detail audit context first: source artifact and lineage before operational metrics.
- Add a first-class warning-only Reconciliacion section for API-only notices, CSV-only notices, status conflicts, duplicate business keys, stale Publicadas, and missing API details; reconciliation does not block readiness in the first slice.
- Make lifecycle coverage explicit as a first-class operational summary card so operators see API freshness and monthly CSV completeness as complementary signals, not competing sources.
- Preserve lifecycle-aware availability semantics: missing offers, adjudication, or purchase orders for an open/Publicada licitacion are `lifecycle_pending` facts, not ingestion failures or mere detail gaps.
- Keep API discovery records visible for analyst review even when detail enrichment is missing, with `detail_status` and enrichment-candidate warnings.
- Treat duplicate Monthly CSV file hashes as auditable `completed_noop` load units when dataset type matches.
- Treat Monthly CSV business-key overlap as a warning in the first slice, while missing or malformed required keys remain blockers.
- Use `Publicadas / Activas` as the user-facing business label while keeping `estado=activas` and `CodigoEstado=5` as internal API semantics.
- Preserve the existing `/ingesta` operator surface and expose `/centro-carga` as the user-facing alias so the operator experience stays unified instead of split-brain.
- Add documentation updates for domain vocabulary, source boundaries, Monthly CSV runbook behavior, API runbook behavior, `CHANGELOG.md`, and validation.

## Scope

In scope:

- Manual monthly CSV loading for `licitacion` and `orden_compra` datasets.
- Mercado Publico API notice ingestion for active/Publicadas discovery, rolling-window refresh, detail enrichment, daily refresh, and refresh-only replay.
- Backend routes under the existing operations/manual-upload backend surface where possible, with one unified job history and lane filters, and explicit permission to reuse existing routers if that avoids duplication.
- Frontend route for Centro de Carga as an alias over the existing ingestion center.
- Default job-table ordering by latest activity first, not latest success.
- Shared load-unit, event, artifact, contract-result, readiness, and warning abstractions, with events stored in a dedicated append-only table.
- Source-specific adapters that reuse existing ingestion and API pipelines.
- Monthly CSV contract preflight with delimiter, encoding, required/missing/unknown columns, row count, file hash, duplicate file hash status, coverage estimate, business overlap warnings, sanitized samples, warnings, and blockers.
- API preflight with ticket status, budget, lock scope, state mapping, request estimate, off-hour warning, and replay availability.
- Structured failure semantics with `error_code`, `public_message`, `internal_message` where safe, `failed_phase`, `retryable`, and `diagnostic_ref`.
- Tests for preflight, submit, idempotency, duplicate detection, budget protection, retry/replay, redaction, event timelines, and failure states.
- Documentation and OpenSpec updates.

Out of scope:

- Predictive scoring, win probability, recommendation scores, forecasts, or future outcome fields in Silver.
- Replacement of CSV historical ingestion with API ingestion.
- Full automated cross-source reconciliation or conflict resolution.
- Purchase-order API ingestion.
- Automated scheduled production GitHub Actions changes.
- Permanent deletion of loaded data from the UI.
- Multi-user RBAC beyond current app assumptions.
- Arbitrary upstream API query builders controlled by the frontend.
- Scraping Mercado Publico web pages.

## Capabilities

### New Capabilities

- `loading-center`: unified operator-facing control plane for source-aware preflight, submit, monitor, retry, cancel, replay, audit, readiness, and warnings.
- `manual-csv-loading-hardening`: Monthly CSV contract preflight, artifact/business idempotency reporting, durable events, and structured failure semantics.
- `publicadas-operator-control`: safe Mercado Publico API preflight and execution controls for current Publicadas discovery, rolling refresh, detail enrichment, and replay.
- `ingestion-readiness`: analyst-facing freshness, load health, detail coverage, and warning indicators across source lanes.

### Modified Capabilities

- `mp-publicada-contract`: extends Publicada semantics into Loading Center API preflight and readiness without changing existing opportunity compatibility.
- `api-request-budget`: extends durable budget enforcement into operator-facing preflight and detail enrichment planning.
- `opportunity-workspace`: may consume readiness and source-view indicators without adding mutation workflows.
- `operations`: may provide shared job list/detail/event surfaces where existing operational routes are sufficient.

### Removed Capabilities

None.

## Design Constraints

- Do not create a parallel ingestion stack.
- Reuse the existing manual CSV lane and Mercado Publico API lane.
- Reuse `pipeline_jobs`, `ingestion_units`, `source_checkpoints`, `PipelineRun`, `PipelineRunStep`, `SourceFile`, `IngestionBatch`, `api_source_request`, `api_source_payload`, and `mercado_publico_notice_snapshot` before adding new persistence.
- Preserve Raw -> Normalized -> Silver boundaries.
- Monthly CSV remains historical/bulk; API remains current/delta.
- Preflight must not mutate Raw, Normalized, or Silver records.
- Reconciliation is warning/readiness context in this change, not automatic conflict resolution.
- Neither source lane is primary across all time: API is preferred for current open/Publicada freshness, while monthly CSV is preferred for historical/post-close completeness.
- Keep API tickets secret and redacted from frontend payloads, logs, safe URLs, and canonical hashes.
- Enforce API budget and source-specific constraints before execution.
- Keep all final UI labels in Spanish, including a friendly label like `Aún no liberado` for `lifecycle_pending` while preserving `pending_detail` as a separate enrichment gap.

## Risks

- A broad Loading Center can turn into a refactor if adapters do not wrap existing lanes narrowly.
- FastAPI background tasks are not durable enough for production-grade long-running CSV loads.
- Manual CSV schema drift can corrupt downstream models if contracts are not versioned.
- File-hash idempotency can be mistaken for business-key idempotency.
- API request limits can be exhausted if UI actions are not preflight-gated.
- CSV and API records can converge downstream with different lifecycle timing if reconciliation warnings do not explain freshness versus post-close completeness.
- Readiness can create false alarms if it treats not-yet-public lifecycle facts as load failures.
- Exposing operator controls in the frontend can accidentally imply production authorization semantics that the app does not yet have.

## Rollout

1. Define Loading Center domain vocabulary, statuses, phases, contracts, and reuse mapping to existing operational tables.
2. Harden Monthly CSV preflight and submit behind a load-unit adapter.
3. Add append-only event timelines and structured failure payloads for CSV first.
4. Wrap Mercado Publico API modes with preflight, budget, lock, state mapping, and replay visibility.
5. Add backend `/loading-center` sources, contracts, readiness, jobs, events, preflight, submit, retry, cancel, and replay endpoints.
6. Add Centro de Carga UI with operational summary, source selector, preflight reports, job table, job detail timeline, contracts/limits, and warning-only reconciliation.
7. Validate with Docker-first backend gates, manual CSV tests, API smoke/dry-run tests, frontend checks, and Docker smoke where available.

## Open Questions
