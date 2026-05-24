# Design: Loading Center Ingestion Control Plane

## Context

Omnibid has two source lanes:

- Manual CSV from ChileCompra Datos Abiertos for historical/bulk ingestion.
- Mercado Publico API for current/delta Publicada notices, rolling refresh, detail enrichment, snapshots, canonicalization, and replay.

The two lanes are different entry points into the same procurement lifecycle, not competing sources for the same moment. API calls keep current open/Publicada opportunities fresh day to day. Monthly CSV loads provide broader historical and post-close coverage, including licitaciones and ordenes de compra after later information is released.

The existing repo already models most of the lower-level primitives needed for a Loading Center:

- `source_files`
- `source_checkpoints`
- `pipeline_runs`
- `pipeline_run_steps`
- `ingestion_batches`
- `pipeline_jobs`
- `ingestion_units`
- `api_source_request`
- `api_source_payload`
- `mercado_publico_notice_snapshot`
- `mercado_publico_notice_item_snapshot`

The existing manual CSV router has `/uploads/procurement-csv/preflight`, `/process`, and `/jobs/{job_id}`. It stages files, computes hash/row count, checks duplicate file hashes, creates `SourceFile`, `PipelineRun`, `PipelineRunStep`, and `IngestionBatch`, then runs Raw and Normalized/Silver processing. The current design stores progress in run config and uses FastAPI background execution in the router path.

The existing Mercado Publico API lane already has stronger operational contracts: request/payload persistence, snapshot materialization, budget enforcement, locks, redacted ticket handling, active/rolling/detail/daily modes, and refresh-only replay.

This change adds one control plane over both lanes. It should not invent a third ingestion stack.

## Goals

- Give operators and bidding analysts one place to understand ingestion health.
- Harden Monthly CSV before canonical mutation.
- Make source constraints explicit before execution.
- Preserve lineage and existing data contracts.
- Make progress, failure, retry, replay, and readiness visible.
- Prevent accidental overuse of the Mercado Publico API.
- Prevent silent CSV/API source conflicts.
- Allow the first implementation slice to ship read-only if operational safety or sequencing requires it, without removing submit/retry/cancel/replay from the control-plane contract.

## Non-Goals

- Do not introduce predictive scoring fields in Silver.
- Do not replace historical CSV ingestion with API ingestion.
- Do not implement full automated cross-source reconciliation.
- Do not expose API tickets or secrets.
- Do not add arbitrary server file path execution.
- Do not design production IAM or RBAC until the repo has an actual authorization model.
- Do not mutate opportunity read APIs except through existing downstream refresh paths.

## Domain Model

### Loading Center

The operator-facing control plane for ingestion work.

### Source Lane

One input family with its own constraints. Supported values:

- `manual_csv`
- `mercado_publico_api`

Source-lane health cards SHALL show the lane health label (`Saludable`, `Degradado`, or `Bloqueado`), last successful timestamp, and actionable failed-job count for that lane.

### Load Unit

A durable work item representing one ingestion execution.

The core load unit SHALL reuse existing `ingestion_units` and related operational rows where possible. The append-only event timeline SHALL be additive when existing tables do not model it already.

Examples:

- one staged CSV file
- one API active-discovery request
- one rolling-window API sync
- one detail-by-codigo batch
- one replay from persisted snapshots

Recommended fields:

- `id`
- `source_lane`
- `source_kind`
- `dataset_type`
- `mode`
- `status`
- `phase`
- `idempotency_key`
- `natural_key`
- `requested_by`
- `created_at`
- `started_at`
- `finished_at`
- `source_file_id`
- `pipeline_run_id`
- `api_request_id`
- `parent_load_unit_id`
- `retry_count`
- `error_code`
- `error_summary`
- `error_detail`
- `metadata`

### Load Unit Event

Append-only event timeline for a load unit.

This change SHALL use a dedicated append-only `load_unit_events` table if the existing operational tables do not already provide one.

Recommended fields:

- `id`
- `load_unit_id`
- `event_type`
- `phase`
- `severity`
- `message`
- `metrics`
- `created_at`

### Load Artifact

Immutable source evidence.

Manual CSV examples:

- staged file path
- original filename
- canonical filename
- file size
- file hash
- row count
- contract result

API examples:

- canonical request params without ticket
- safe URL with ticket redacted
- request hash
- payload hash
- snapshot count
- rate-limit day

### Contract Result

Validation output for a preflight. It contains warnings and blockers and is safe to show to operators.

### Readiness

Whether the platform is safe to expose data to analysts after a load. Readiness summarizes contract status, source freshness, failed loads, API budget warnings, Silver refresh state, and reconciliation warnings.

`completed_noop` load units are audit-visible but do not advance source freshness. Only loads that mutate Raw, Normalized, or Silver should update freshness indicators.

Operational summary SHALL distinguish the last mutating CSV load from the last no-op CSV load, so the freshness card only reflects data-changing loads.

The user-facing label for `completed_noop` SHOULD be `Sin cambios`.

`completed_noop` load units SHALL remain replayable under the same safe-state checks as other load units.

Operational summary SHALL also surface remaining API budget as a top-level card, not only inside API preflight.

Operational summary SHALL also surface only actionable failed jobs as a top-level card, so urgent triage is visible without opening the job table and resolved failures do not add noise.

### Reconciliation

Cross-source comparison between CSV and API records. In this change it is warning-only and does not resolve conflicts automatically.

Reconciliation SHALL NOT block readiness in the first slice. It is a diagnostic surface for lifecycle skew, overlap, and lineage differences, not an ingestion-failure gate.

### Lifecycle Coverage

How the platform represents the full public procurement timeline across source lanes:

- API lane: current/open/Publicada discovery, rolling freshness, selective detail enrichment, replay from snapshots.
- Monthly CSV lane: historical/monthly completeness, licitaciones, ordenes de compra, and later post-close procurement facts where available.

Readiness should show whether current freshness and historical/post-close completeness are both healthy for analyst use. It must distinguish missing data caused by normal lifecycle timing from missing data caused by ingestion failure.

Lifecycle coverage SHALL be a first-class operational summary card separate from readiness. It compares the current/delta API lane and the historical/post-close CSV lane so operators can see the lifecycle split at a glance.

Lifecycle-pending facts SHALL use a distinct availability state (`lifecycle_pending`) rather than reusing `pending_detail`, which is reserved for records the API discovered but has not fully enriched yet.

The user-facing Spanish label for `lifecycle_pending` SHOULD be `Aún no liberado`. `pending_detail` remains `Pendiente de detalle`.

For an open/Publicada licitacion, missing offers, adjudication, competitors, or purchase orders are lifecycle-pending facts. They should not be reported as CSV or API load failures. Once the lifecycle advances and monthly CSV data is available, the Loading Center can surface whether those post-close facts have arrived through the historical lane.

## Status Model

Allowed load-unit statuses:

- `draft`
- `preflight_passed`
- `preflight_failed`
- `queued`
- `running`
- `completed`
- `completed_noop`
- `completed_with_warnings`
- `failed`
- `cancel_requested`
- `cancelled`
- `retry_scheduled`
- `dead_letter`

Allowed phases:

- `preflight`
- `queued`
- `staging`
- `raw_ingest`
- `api_request`
- `api_snapshot`
- `normalized`
- `silver`
- `reconciliation_check`
- `finalizing`
- `completed`
- `failed`

## Manual CSV Behavior

Manual CSV preflight must stage and validate a file without mutating Raw, Normalized, or Silver records.

Monthly CSV is the lane for historical and post-close completeness. It must support `licitacion` and `orden_compra` datasets without being treated as a fallback for API freshness.

Manual CSV contract result should include:

- dataset type
- contract version
- detected encoding
- detected delimiter
- required columns
- missing columns
- unknown columns
- row count
- file hash
- duplicate file hash status
- business-key overlap estimate
- estimated month/year coverage
- existing DB coverage overlap
- sanitized sample rows
- warnings
- blockers

Manual CSV submit must:

1. create a load unit
2. create or reuse `SourceFile`
3. create `PipelineRun`
4. create `PipelineRunStep`
5. create `IngestionBatch`
6. run registered Raw ingest
7. run Normalized build
8. run Silver postprocess where applicable
9. emit load-unit events
10. return durable job status

Duplicate handling must distinguish:

- artifact-level idempotency: `file_hash_sha256`
- row-level idempotency: source row hash where available
- business-key idempotency: official codes such as `codigo_externo`, `codigo_item`, or `codigo_oc`

Duplicate policy:

- same file hash with same dataset type creates an auditable no-op load unit and does not mutate Raw, Normalized, or Silver
- same file hash with different dataset type is a blocker
- new file hash with business-key overlap is a warning in the first slice
- missing or malformed required business keys are blockers

Failure payloads must include:

- `error_code`
- `public_message`
- `internal_message` when safe
- `failed_phase`
- `retryable`
- `diagnostic_ref`

## Mercado Publico API Behavior

API preflight must validate:

- API lane enabled
- ticket configured
- selected mode is supported
- target date/window/code list is valid
- estimated requests fit remaining budget
- lock scope is available or already running
- state mapping is explicit
- replay availability when mode is refresh-only

Supported modes:

- `active_discovery`
- `rolling_window`
- `detail_by_codigo`
- `daily_refresh`
- `refresh_only_replay`

Publicadas semantics:

- `CodigoEstado = 5` classifies returned records as Publicada.
- `estado=activas` is the primary current discovery query.
- rolling-window discovery uses `DDMMAAAA` dates.
- `fecha=DDMMAAAA&estado=publicada` may be used only after contract validation.
- fallback rolling-window behavior is `fecha=DDMMAAAA` plus local `CodigoEstado == 5` filtering.
- detail enrichment uses `codigo={CodigoExterno}` and does not require date.

The user-facing business label is `Publicadas / Activas`. The UI should not expose `estado=5` as an operator concept. Internally, discovery uses `estado=activas` and response classification uses `CodigoEstado=5` or `Estado=Publicada`.

The ticket must never be exposed in frontend payloads, logs, hashes, or safe URLs.

The API lane is the current/delta lane. It must not be treated as an unlimited historical loader or as a replacement for monthly CSV.

For API-derived Publicada records, downstream availability should remain lifecycle-aware. Missing offers, adjudication, competitors, or purchase orders should be exposed as pending/not-yet-public where the source contract supports that meaning.

Discovery-only Publicada records remain visible for analyst review. Missing detail enrichment should set `detail_status` to missing or incomplete and make the record an enrichment candidate, not hide the record.

## Backend API

Add or extend a router:

```text
backend/api/routers/loading_center.py
```

Recommended endpoints:

- `GET /loading-center/sources`
- `GET /loading-center/contracts`
- `GET /loading-center/readiness`
- `GET /loading-center/jobs`
- `GET /loading-center/jobs/{load_unit_id}`
- `GET /loading-center/jobs/{load_unit_id}/events`
- `POST /loading-center/manual-csv/preflight`
- `POST /loading-center/manual-csv/{file_token}/submit`
- `POST /loading-center/mercado-publico/preflight`
- `POST /loading-center/mercado-publico/submit`
- `POST /loading-center/jobs/{load_unit_id}/retry`
- `POST /loading-center/jobs/{load_unit_id}/cancel`
- `POST /loading-center/jobs/{load_unit_id}/replay`

If existing operations or manual-upload routes already satisfy job list/detail contracts, extend them instead of duplicating behavior.

The job history SHALL be unified across both source lanes and filtered by lane, status, date, and mode rather than split into separate CSV and API tables.

Replay SHALL be exposed as a top-level job-table action and still enforce the same safe-state checks as the job-detail replay action.

The job table SHALL default to latest activity first, so failures, retries, cancels, and no-op outcomes remain visible without extra filtering.

## Frontend UI

Add route:

```text
client/app/centro-carga
```

The existing `/ingesta` surface remains the operator entry point already in the repo; `/centro-carga` is the user-facing alias and should reuse the same underlying center instead of becoming a separate workflow.

Recommended sections:

- `Resumen Operacional`
- `Nueva Carga`
- `Trabajos de Carga`
- `Detalle del Trabajo`
- `Reconciliacion`
- `Contratos y Limites`

`Detalle del Trabajo` should present the source artifact and lineage context before operational metrics so operators can audit provenance first and counters second.

All visible UI labels should be Spanish.

## Observability

Every load unit should emit structured events with:

- source lane
- dataset type
- mode
- status
- phase
- rows processed
- rows inserted
- rows updated
- rows rejected
- notices seen
- snapshots upserted
- API requests used
- duration
- error code
- retryable flag

## Security

- Never expose API ticket.
- Redact sensitive request params.
- Do not allow frontend to override request budget.
- Do not allow arbitrary API URLs.
- Do not allow arbitrary server file paths.
- Validate upload size before staging.
- Validate dataset type before processing.
- Treat replay as a mutation because it refreshes downstream tables.

## Migration Strategy

This change should be additive.

1. Reuse `ingestion_units`, `pipeline_jobs`, and `source_checkpoints` if they satisfy the load-unit contract.
2. Add a dedicated `load_unit_events` table for the operator timeline if no equivalent append-only table already exists.
3. Reuse `PipelineRun`, `PipelineRunStep`, `SourceFile`, `IngestionBatch`, `api_source_request`, `api_source_payload`, and `mercado_publico_notice_snapshot`.
4. Do not rewrite existing ingestion scripts in the first slice.
5. Wrap existing behavior behind source adapters.

## Open Questions

None.
