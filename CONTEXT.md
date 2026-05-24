# Domain Context

## Centro de Carga

Operator-facing control plane for ingestion work. It coordinates source preflight, submit, monitor, retry, cancel, replay, audit, readiness, and warnings.

## Source Lane

Input family with its own lifecycle role and constraints.

- `mercado_publico_api`: current/delta lane for daily open/Publicada discovery, rolling refresh, selective detail enrichment, and snapshot replay.
- `manual_csv`: historical/post-close lane for monthly licitaciones and ordenes de compra completeness.

Source-lane health cards use the UI labels `Saludable`, `Degradado`, and `Bloqueado`.

## Load Unit

Durable executable ingestion work item, such as one staged CSV file, one API active discovery run, one rolling-window sync, one detail-by-codigo batch, or one replay from persisted snapshots.

## Load Unit Event

Append-only timeline entry for a load unit. Events capture operator-visible state changes and metrics without replacing the core load unit row.

## Lifecycle Coverage

How Omnibid covers the public procurement timeline across source lanes. API freshness covers open/Publicada opportunities day to day. Monthly CSV completeness covers historical and later post-close facts such as awards, competitors/offers when available, and purchase orders.

## Lifecycle-Pending Data

Facts that are absent because the public procurement process has not released them yet. For Publicada licitaciones, missing offers, adjudication, competitors, or purchase orders are not ingestion failures by default.

## Detail Status

API enrichment state for a Publicada licitacion. Discovery-only records remain visible for analyst review; missing or incomplete detail marks the record as degraded and eligible for enrichment.

## Opportunity Availability

Field-family-specific lifecycle visibility shared by the Loading Center and opportunity workspace. Use the same vocabulary across both surfaces:

- `available`
- `not_yet_public`
- `lifecycle_pending`
- `not_applicable`
- `pending_detail`
- `not_reported_by_source`
- `pipeline_missing`

`lifecycle_pending` means the procurement process has not released the fact yet. It is distinct from `pending_detail`, which means the source has discovered the notice but detail enrichment is still incomplete.

Suggested UI label for `lifecycle_pending`: `Aún no liberado`.

## Publicadas / Activas

User-facing business label for current API discovery of open Publicada opportunities. Internally, discovery uses `estado=activas`; record classification uses `CodigoEstado=5` or `Estado=Publicada`.

## Duplicate Artifact

Same uploaded source artifact, identified by file hash. Same hash and same dataset type becomes an auditable no-op load unit. Same hash with different dataset type is a blocker.

Suggested UI label for `completed_noop`: `Sin cambios`.

`Sin cambios` rows remain replayable under the same safe-state checks when replayable.

## Business-Key Overlap

New file artifact whose official business keys already exist in loaded data. In the first Loading Center slice this is a warning, not a blocker, unless required keys are missing or malformed.

## Readiness

Whether loaded data is safe for analyst use. Readiness considers source freshness, contract status, load failures, API budget, Silver refresh state, lifecycle-pending facts, and warning-only reconciliation signals.

## Reconciliation

Cross-source comparison between CSV and API records. Reconciliation surfaces warnings and lineage differences; it does not automatically choose a winner unless a later decision defines source-priority rules.
