# Task 1.1 Persistence Inspection Baseline

Date: 2026-05-24
Scope: `ingestion_units`, `pipeline_jobs`, `source_checkpoints`, `PipelineRun`, `PipelineRunStep`, `SourceFile`, `IngestionBatch`

## Files Inspected

- `backend/models/ingestion_jobs.py`
- `backend/models/operational.py`
- `alembic/versions/202605071200_ingestion_queue_foundation.py`

## Reuse-Ready Primitives

### `source_checkpoints`

- Source lane markers available: `source_kind`, `dataset_type`
- Source artifact linkage available: `source_file_id`, `storage_uri`, `payload_hash_sha256`, `file_size_bytes`
- Lifecycle timing available: `created_at`, `updated_at`, `consumed_at`
- Flexible metadata channel available: `checkpoint_meta`

Reuse decision: keep as canonical staged-source checkpoint record for both lanes.

### `pipeline_jobs`

- Queue orchestration fields available: `status`, `priority`, `attempts`, `max_attempts`, `available_at`, `locked_at`
- Failure summary field available: `error_message`
- Input payload channel available: `payload`
- Checkpoint linkage available: `source_checkpoint_id`

Reuse decision: keep as queue/job control primitive for load-unit execution.

### `ingestion_units`

- Unit lineage links available: `job_id`, `source_checkpoint_id`, `source_file_id`
- Source classification available: `source_kind`, `dataset_type`
- Raw-ingest metrics available: `raw_inserted_rows`, `raw_duplicate_rows`
- Flexible metadata channel available: `metadata` JSONB
- Unit timing available: `created_at`, `finished_at`, `updated_at`

Reuse decision: keep as base durable load-unit record.

### `PipelineRun` + `PipelineRunStep`

- Existing run-level status/timing available in `pipeline_runs`
- Existing step-level status/timing + row counters available in `pipeline_run_steps`
- Existing run config/stats JSON channels available: `config`, `run_parameters_json`, `run_stats_json`

Reuse decision: keep for detailed pipeline lineage and phase progress.

### `SourceFile` + `IngestionBatch`

- Source artifact identity and immutable hash available in `source_files`
- Batch lineage and row counters available in `ingestion_batches`

Reuse decision: keep as source artifact and batch lineage primitives.

## Contract Gaps Identified

- No dedicated append-only event timeline table for cross-lane operator history.
- No explicit shared source-lane health-card projection model (`Saludable/Degradado/Bloqueado`).
- No normalized contract-result payload shape shared by CSV/API preflight.

## Decision for Next Tasks

- Task 1.2: define shared Loading Center domain constants and contract-result models.
- Task 1.3+: add persistence only for missing primitives (event timeline first), keep existing operational tables as primary lineage backbone.

## Task 1.6 Migration/ORM Decision

- Newly required persistence for this slice is fully covered by existing JSON metadata channels:
  - `ingestion_units.metadata`
  - `source_files.source_meta`
  - `source_checkpoints.checkpoint_meta`
- Therefore this slice adds no new SQL table/column and no new ORM entity.
- Dedicated table migration for `load_unit_events` remains a future expansion option if query/perf/audit constraints exceed JSON-event capabilities.
