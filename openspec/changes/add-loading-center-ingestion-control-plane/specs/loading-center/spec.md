# loading-center Specification

## ADDED Requirements

### Requirement: Source-aware Loading Center

The system SHALL expose a Loading Center that lists supported source lanes, their lifecycle roles, and their operational constraints.

Supported source lanes SHALL include:

- `manual_csv`
- `mercado_publico_api`

#### Scenario: Operator views source lanes

- GIVEN the operator opens the Loading Center
- WHEN the frontend requests available sources
- THEN the backend returns each source lane, supported modes, lifecycle role, current health, constraints, and whether execution is currently allowed
- AND each source-lane card SHALL show the lane status, last successful timestamp, and actionable failed-job count
- AND each source-lane card SHALL use the health labels `Saludable`, `Degradado`, or `Bloqueado`

### Requirement: Complementary lifecycle lanes

The system SHALL treat Monthly CSV and Mercado Publico API as complementary lanes across the procurement lifecycle.

#### Scenario: Operator reviews lane roles

- GIVEN the operator opens the Loading Center
- WHEN source lane metadata is returned
- THEN `mercado_publico_api` is described as the current/delta lane for open/Publicada discovery and refresh
- AND `manual_csv` is described as the historical/post-close lane for monthly licitaciones and ordenes de compra completeness
- AND neither lane is described as globally primary over the other

### Requirement: Manual CSV preflight

The system SHALL validate manual CSV files before creating canonical records.

#### Scenario: Valid CSV preflight

- GIVEN an operator uploads a supported CSV file
- WHEN the preflight endpoint receives the file
- THEN the system stages the file
- AND computes file hash, size, canonical filename, row count, and dataset type
- AND validates the dataset contract version
- AND returns detected encoding, delimiter, required columns, missing columns, unknown columns, warnings, and blockers
- AND does not mutate Raw, Normalized, or Silver records

#### Scenario: Duplicate file hash

- GIVEN a staged CSV has a hash already registered in `source_files`
- AND the duplicate source file has the same dataset type
- WHEN preflight completes
- THEN the response SHALL include the duplicate source file reference
- AND submit SHALL create an auditable no-op load unit with status `completed_noop`
- AND submit SHALL NOT mutate Raw, Normalized, or Silver records

#### Scenario: Duplicate file hash with conflicting dataset type

- GIVEN a staged CSV has a hash already registered in `source_files`
- AND the duplicate source file has a different dataset type
- WHEN preflight completes
- THEN the response SHALL include a blocking contract result
- AND submit SHALL NOT be allowed

#### Scenario: Business overlap differs from file hash

- GIVEN a staged CSV has a new file hash
- AND its business keys overlap with records already loaded
- WHEN preflight completes
- THEN the response SHALL report the business-key overlap separately from artifact duplicate status
- AND the system SHALL NOT describe the file as a duplicate artifact
- AND submit SHALL remain allowed unless required keys are missing or malformed

### Requirement: Manual CSV submit

The system SHALL process a preflighted manual CSV as a durable load unit.

#### Scenario: Submit valid preflight

- GIVEN a manual CSV preflight passed
- WHEN the operator submits the file
- THEN the system creates a load unit
- AND creates or reuses `SourceFile`
- AND creates `PipelineRun`, `PipelineRunStep`, and `IngestionBatch`
- AND runs Raw ingestion
- AND runs Normalized/Silver build
- AND emits load-unit events for each phase
- AND returns job status with progress and metrics

### Requirement: Manual CSV event timeline

The system SHALL persist append-only events for Monthly CSV load progress.

#### Scenario: CSV load emits events

- GIVEN a Monthly CSV load is submitted
- WHEN the load moves through staging, raw ingestion, normalization, Silver refresh, finalization, or failure
- THEN the system SHALL persist a load-unit event with phase, severity, message, metrics, and timestamp

### Requirement: Structured failure semantics

The system SHALL classify failures with machine-readable and operator-readable fields.

Failure payloads SHALL include:

- `error_code`
- `public_message`
- `internal_message` when safe
- `failed_phase`
- `retryable`
- `diagnostic_ref`

#### Scenario: Manual CSV processing fails

- GIVEN a Monthly CSV load fails during processing
- WHEN the operator opens job detail
- THEN the backend returns the failed phase, retryability, diagnostic reference, and safe public message
- AND the response SHALL NOT only return a generic processing failure message

### Requirement: Mercado Publico API preflight

The system SHALL validate API execution plans before requesting upstream data.

#### Scenario: API rolling-window preflight

- GIVEN an operator selects Mercado Publico API rolling-window mode
- WHEN the operator provides target date and window
- THEN the system validates API enablement, ticket configuration, state mapping, request budget, estimated request count, and lock scope
- AND returns warnings and blockers
- AND does not call the upstream API unless explicitly marked as dry-run-safe

### Requirement: Mercado Publico API submit

The system SHALL execute Mercado Publico API modes through existing API ingestion services.

Supported modes SHALL include:

- `active_discovery`
- `rolling_window`
- `detail_by_codigo`
- `daily_refresh`
- `refresh_only_replay`

#### Scenario: Submit API active discovery

- GIVEN API preflight passed
- WHEN the operator submits active discovery
- THEN the system creates a load unit
- AND executes the existing active discovery lane
- AND persists request ledger, payload archive, and notice snapshots
- AND redacts ticket values from all public surfaces
- AND emits load-unit events and metrics

### Requirement: Publicadas API semantics

The Loading Center SHALL distinguish Mercado Publico query mode from response classification.

#### Scenario: Current Publicadas discovery

- GIVEN the operator selects current Publicadas discovery
- WHEN the system builds the upstream API request
- THEN the request uses `estado=activas`
- AND returned records are classified as Publicada when `CodigoEstado == 5` or normalized `Estado == Publicada`

#### Scenario: User-facing Publicadas label

- GIVEN the frontend renders the current Publicadas API mode
- WHEN it labels the mode for operators or analysts
- THEN it SHALL use `Publicadas / Activas`
- AND it SHALL NOT expose `estado=5` as the user-facing mode label

### Requirement: API request budget protection

The system SHALL enforce the official daily request limit and internal configured budget.

#### Scenario: Budget exceeded

- GIVEN the estimated API request count exceeds the remaining budget
- WHEN preflight runs
- THEN the system returns a blocking contract result
- AND submit is not allowed

### Requirement: Replay from persisted artifacts

The system SHALL allow replay from persisted artifacts without re-uploading or re-fetching data.

#### Scenario: API refresh-only replay

- GIVEN persisted API snapshots exist for the selected target window
- WHEN the operator submits refresh-only replay
- THEN the system skips upstream API calls
- AND re-runs canonicalization and Silver postprocess
- AND records lineage to the original artifacts

### Requirement: Job monitoring

The system SHALL expose job list, job detail, and job event timeline endpoints.

#### Scenario: Operator opens job detail

- GIVEN a load unit exists
- WHEN the frontend requests job detail
- THEN the backend returns status, phase, source lane, source artifact, contract result, metrics, error details, retryability, and event timeline
- AND the frontend SHALL present source artifact and lineage context before operational metrics

#### Scenario: Replay is available from the job table

- GIVEN a load unit exists and is replayable
- WHEN the operator views the job table
- THEN the replay action SHALL be visible from the table row
- AND it SHALL enforce the same safe-state checks as the detail view

#### Scenario: Job table defaults to latest activity

- GIVEN multiple load units exist across both lanes
- WHEN the job table loads
- THEN the most recent activity SHALL appear first
- AND successful runs SHALL NOT hide more recent failures or retries

### Requirement: Analyst readiness

The system SHALL expose readiness indicators for bidding analysts.

Readiness SHALL include:

- last successful manual CSV load
- last successful API refresh
- lifecycle coverage by source lane
- stale source warnings
- failed load warnings
- API budget warnings
- CSV/API reconciliation warnings where available

#### Scenario: Operator sees readiness indicators

- GIVEN at least one source lane has data or warnings
- WHEN the readiness endpoint is requested
- THEN the system SHALL return source-lane readiness indicators
- AND the response SHALL distinguish freshness, lifecycle coverage, budget, and actionable failures

### Requirement: Lifecycle coverage summary

The system SHALL expose lifecycle coverage as a first-class operational summary card.

#### Scenario: Operator views lifecycle coverage

- GIVEN data exists in at least one source lane
- WHEN the operational summary is rendered
- THEN the system SHALL show lifecycle coverage by source lane
- AND it SHALL separate current/delta API freshness from historical/post-close CSV completeness

### Requirement: API budget summary

The system SHALL expose remaining API budget as a top-level operational summary card.

#### Scenario: Operator sees remaining budget

- GIVEN the API lane is enabled
- WHEN the operational summary is rendered
- THEN the remaining API budget SHALL be visible without opening the preflight panel

### Requirement: Failed jobs summary

The system SHALL expose failed jobs requiring action as a top-level operational summary card.

#### Scenario: Operator sees jobs requiring action

- GIVEN one or more load units are failed and actionable
- WHEN the operational summary is rendered
- THEN the system SHALL surface the failed jobs requiring action without requiring a table scan

#### Scenario: Resolved failures do not count

- GIVEN a failed load unit is already auto-retrying or otherwise resolved
- WHEN the failed jobs summary is calculated
- THEN that load unit SHALL NOT be counted as requiring action

#### Scenario: No-op load does not advance freshness

- GIVEN a Monthly CSV load completes with status `completed_noop`
- WHEN readiness is calculated
- THEN the source freshness indicator SHALL remain unchanged
- AND the no-op run SHALL remain visible in audit/history views
- AND the UI SHALL label the outcome as `Sin cambios`

#### Scenario: No-op load remains replayable

- GIVEN a Monthly CSV load completes with status `completed_noop`
- WHEN the operator views the job table or job detail
- THEN the replay action SHALL remain available if the load is replayable
- AND replay SHALL use the same safe-state checks as other load units

#### Scenario: Operational summary separates no-op and mutating loads

- GIVEN a Monthly CSV no-op exists after a previous mutating CSV load
- WHEN the operational summary is rendered
- THEN the last successful CSV load SHALL refer to the last mutating load
- AND the last no-op CSV load SHALL be shown separately

#### Scenario: Analyst sees stale or partial data

- GIVEN the latest CSV load failed or the latest API refresh is stale
- WHEN the readiness endpoint is requested
- THEN the system SHALL return a warning that identifies the affected source lane and reason

#### Scenario: Publicada lifecycle facts are not yet public

- GIVEN an API-derived licitacion is still Publicada
- AND offers, adjudication, competitors, or purchase orders are absent
- WHEN readiness is calculated
- THEN the system SHALL classify those facts as `lifecycle_pending` where supported by the source contract
- AND it SHALL NOT classify the absence as `pending_detail`
- AND it SHALL NOT classify the absence as a CSV or API ingestion failure

#### Scenario: Lifecycle-pending differs from pending detail

- GIVEN the API discovered a Publicada licitacion
- AND detail-by-codigo enrichment has not completed
- WHEN the availability labels are calculated
- THEN notice facts with no released lifecycle data SHALL use `lifecycle_pending`
- AND enrichment gaps for discovered fields SHALL use `pending_detail`

#### Scenario: UI labels remain Spanish and distinct

- GIVEN the frontend renders availability labels
- WHEN a lifecycle-pending state is shown
- THEN it SHALL use a Spanish-friendly label such as `Aún no liberado`
- AND `pending_detail` SHALL remain `Pendiente de detalle`

#### Scenario: Discovery-only Publicada is reviewable

- GIVEN a Publicada licitacion was discovered through the API lane
- AND detail-by-codigo enrichment has not run or is incomplete
- WHEN the analyst list is requested
- THEN the licitacion SHALL remain visible
- AND the response SHALL expose missing or incomplete detail status
- AND the record SHALL be eligible for detail enrichment

### Requirement: Reconciliation warnings

The system SHALL surface cross-source warnings without automatically resolving conflicts.
The system SHALL NOT block readiness in the first slice because of reconciliation warnings.

#### Scenario: API and CSV disagree on a notice status

- GIVEN an API-derived notice and CSV-derived notice share the same official code
- AND their source statuses differ
- WHEN readiness or reconciliation warnings are requested
- THEN the system SHALL report a warning with both source lanes and lineage references
- AND it SHALL NOT silently overwrite one source with the other
- AND it SHALL NOT block readiness in the first slice

### Requirement: Silver guardrails

The Loading Center SHALL NOT introduce predictive business fields into Silver.

Forbidden Silver fields include:

- `*_score`
- `*_probability`
- `future_*`
- `forecast_*`
- `win_probability`
- `recommendation_score`

#### Scenario: Migration attempts to add predictive field

- GIVEN a migration or model change adds a forbidden Silver field
- WHEN validation runs
- THEN the validation SHALL fail
