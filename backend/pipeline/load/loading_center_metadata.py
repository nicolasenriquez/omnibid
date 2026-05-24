from __future__ import annotations

from datetime import UTC, datetime
from typing import Any


def _utc_now_iso() -> str:
    return datetime.now(UTC).isoformat()


def _dict_any(value: Any) -> dict[str, Any]:
    return value if isinstance(value, dict) else {}


def _copy_metadata(metadata: dict[str, Any] | None) -> dict[str, Any]:
    return dict(metadata or {})


def resolve_source_lane(source_kind: str) -> str:
    normalized = source_kind.strip().lower()
    if normalized == "manual_csv":
        return "manual_csv"
    if normalized in {"api_snapshot", "mercado_publico_api"}:
        return "mercado_publico_api"
    if normalized.startswith("api_"):
        return "mercado_publico_api"
    return normalized


def seed_load_unit_metadata(
    *,
    metadata: dict[str, Any] | None,
    source_lane: str,
    status: str,
    phase: str,
    started_at: str | None = None,
) -> dict[str, Any]:
    next_metadata = _copy_metadata(metadata)
    loading_center = _dict_any(next_metadata.get("loading_center"))
    now_iso = started_at or _utc_now_iso()
    loading_center.update(
        {
            "source_lane": source_lane,
            "status": status,
            "phase": phase,
            "last_transition_at": now_iso,
        }
    )
    loading_center.setdefault("events", [])
    loading_center.setdefault("artifacts", [])
    next_metadata["loading_center"] = loading_center
    return next_metadata


def append_load_unit_event(
    *,
    metadata: dict[str, Any] | None,
    event_type: str,
    status: str,
    phase: str,
    source_lane: str,
    message: str | None = None,
    severity: str = "info",
    metrics: dict[str, Any] | None = None,
    created_at: str | None = None,
) -> dict[str, Any]:
    next_metadata = seed_load_unit_metadata(
        metadata=metadata,
        source_lane=source_lane,
        status=status,
        phase=phase,
        started_at=created_at,
    )
    loading_center = _dict_any(next_metadata.get("loading_center"))
    events = loading_center.get("events")
    event_entries: list[dict[str, Any]]
    if isinstance(events, list):
        event_entries = [dict(item) for item in events if isinstance(item, dict)]
    else:
        event_entries = []
    event_entries.append(
        {
            "event_type": event_type,
            "status": status,
            "phase": phase,
            "source_lane": source_lane,
            "severity": severity,
            "message": message,
            "metrics": dict(metrics or {}),
            "created_at": created_at or _utc_now_iso(),
        }
    )
    loading_center["events"] = event_entries
    loading_center["status"] = status
    loading_center["phase"] = phase
    loading_center["last_transition_at"] = created_at or _utc_now_iso()
    if status in {"completed", "completed_with_warnings", "completed_noop"}:
        loading_center["last_success_at"] = created_at or _utc_now_iso()
    next_metadata["loading_center"] = loading_center
    return next_metadata


def append_load_artifact(
    *,
    metadata: dict[str, Any] | None,
    artifact_kind: str,
    artifact_ref: str,
    artifact_hash_sha256: str | None = None,
    artifact_meta: dict[str, Any] | None = None,
    created_at: str | None = None,
) -> dict[str, Any]:
    next_metadata = _copy_metadata(metadata)
    loading_center = _dict_any(next_metadata.get("loading_center"))
    artifacts = loading_center.get("artifacts")
    artifact_entries: list[dict[str, Any]]
    if isinstance(artifacts, list):
        artifact_entries = [dict(item) for item in artifacts if isinstance(item, dict)]
    else:
        artifact_entries = []
    artifact_entries.append(
        {
            "artifact_kind": artifact_kind,
            "artifact_ref": artifact_ref,
            "artifact_hash_sha256": artifact_hash_sha256,
            "artifact_meta": dict(artifact_meta or {}),
            "created_at": created_at or _utc_now_iso(),
        }
    )
    loading_center["artifacts"] = artifact_entries
    next_metadata["loading_center"] = loading_center
    return next_metadata


def set_contract_result_snapshot(
    *,
    metadata: dict[str, Any] | None,
    source_lane: str,
    contract_version: str,
    state: str,
    warnings: list[dict[str, Any]] | None = None,
    blockers: list[dict[str, Any]] | None = None,
    details: dict[str, Any] | None = None,
    updated_at: str | None = None,
) -> dict[str, Any]:
    next_metadata = _copy_metadata(metadata)
    loading_center = _dict_any(next_metadata.get("loading_center"))
    loading_center["contract_result"] = {
        "source_lane": source_lane,
        "contract_version": contract_version,
        "state": state,
        "warnings": list(warnings or []),
        "blockers": list(blockers or []),
        "details": dict(details or {}),
        "updated_at": updated_at or _utc_now_iso(),
    }
    next_metadata["loading_center"] = loading_center
    return next_metadata
