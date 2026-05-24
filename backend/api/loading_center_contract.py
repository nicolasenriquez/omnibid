from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

LoadingCenterSourceLane = Literal["manual_csv", "mercado_publico_api"]
SourceLaneHealthLabel = Literal["Saludable", "Degradado", "Bloqueado"]

LoadUnitStatus = Literal[
    "draft",
    "preflight_passed",
    "preflight_failed",
    "queued",
    "running",
    "completed",
    "completed_noop",
    "completed_with_warnings",
    "failed",
    "cancel_requested",
    "cancelled",
    "retry_scheduled",
    "dead_letter",
]

LoadUnitPhase = Literal[
    "preflight",
    "queued",
    "staging",
    "raw_ingest",
    "api_request",
    "api_snapshot",
    "normalized",
    "silver",
    "reconciliation_check",
    "finalizing",
    "completed",
    "failed",
]

LoadUnitEventType = Literal[
    "preflight_passed",
    "preflight_failed",
    "queued",
    "started",
    "staging_started",
    "staging_completed",
    "raw_ingest_started",
    "raw_ingest_completed",
    "api_request_started",
    "api_request_completed",
    "api_snapshot_started",
    "api_snapshot_completed",
    "normalized_started",
    "normalized_completed",
    "silver_started",
    "silver_completed",
    "reconciliation_warning",
    "finalizing_started",
    "completed",
    "completed_noop",
    "completed_with_warnings",
    "failed",
    "cancel_requested",
    "cancelled",
    "retry_scheduled",
    "replay_started",
    "replay_completed",
]

ContractResultState = Literal["passed", "warning", "blocked"]
ContractIssueSeverity = Literal["warning", "blocker"]

ManualCsvDuplicateArtifactStatus = Literal[
    "none",
    "same_dataset_duplicate",
    "conflicting_dataset_duplicate",
]

ManualCsvBusinessOverlapStatus = Literal[
    "none",
    "overlap_warning",
    "missing_required_keys_blocker",
]

MercadoPublicoApiMode = Literal[
    "active_discovery",
    "rolling_window",
    "detail_by_codigo",
    "daily_refresh",
    "refresh_only_replay",
]


class SourceLaneDefinition(BaseModel):
    model_config = ConfigDict(extra="forbid")

    sourceLane: LoadingCenterSourceLane
    lifecycleRole: str
    supportedModes: tuple[str, ...]
    executionAllowed: bool
    constraints: dict[str, Any] = Field(default_factory=dict)


class SourceLaneHealthCard(BaseModel):
    model_config = ConfigDict(extra="forbid")

    sourceLane: LoadingCenterSourceLane
    healthLabel: SourceLaneHealthLabel
    lastSuccessfulAt: str | None
    actionableFailedJobCount: int


class ContractIssue(BaseModel):
    model_config = ConfigDict(extra="forbid")

    code: str
    severity: ContractIssueSeverity
    message: str
    field: str | None = None
    metadata: dict[str, Any] = Field(default_factory=dict)


class ContractResultBase(BaseModel):
    model_config = ConfigDict(extra="forbid")

    sourceLane: LoadingCenterSourceLane
    contractVersion: str
    state: ContractResultState
    warnings: list[ContractIssue]
    blockers: list[ContractIssue]
    metadata: dict[str, Any] = Field(default_factory=dict)


class ManualCsvContractResult(ContractResultBase):
    datasetType: str
    detectedEncoding: str | None
    detectedDelimiter: str | None
    requiredColumns: list[str]
    missingColumns: list[str]
    unknownColumns: list[str]
    rowCount: int
    fileHashSha256: str
    duplicateArtifactStatus: ManualCsvDuplicateArtifactStatus
    businessOverlapStatus: ManualCsvBusinessOverlapStatus


class MercadoPublicoApiContractResult(ContractResultBase):
    mode: MercadoPublicoApiMode
    estimatedRequests: int
    remainingDailyBudget: int
    lockAvailable: bool
    replayAvailable: bool
    stateMapping: dict[str, str]
