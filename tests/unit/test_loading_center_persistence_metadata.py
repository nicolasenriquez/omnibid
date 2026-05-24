from __future__ import annotations

from backend.pipeline.load.loading_center_metadata import (
    append_load_artifact,
    append_load_unit_event,
    resolve_source_lane,
    seed_load_unit_metadata,
    set_contract_result_snapshot,
)


def test_resolve_source_lane_maps_api_kinds_to_api_lane() -> None:
    assert resolve_source_lane("manual_csv") == "manual_csv"
    assert resolve_source_lane("api_snapshot") == "mercado_publico_api"
    assert resolve_source_lane("mercado_publico_api") == "mercado_publico_api"


def test_seed_and_append_event_persists_loading_center_status() -> None:
    seeded = seed_load_unit_metadata(
        metadata={"worker_id": "w-1"},
        source_lane="manual_csv",
        status="running",
        phase="queued",
        started_at="2026-05-24T12:00:00+00:00",
    )
    payload = append_load_unit_event(
        metadata=seeded,
        event_type="completed",
        status="completed",
        phase="completed",
        source_lane="manual_csv",
        message="done",
        created_at="2026-05-24T12:05:00+00:00",
    )
    loading_center = payload["loading_center"]
    assert loading_center["source_lane"] == "manual_csv"
    assert loading_center["status"] == "completed"
    assert loading_center["phase"] == "completed"
    assert loading_center["last_success_at"] == "2026-05-24T12:05:00+00:00"
    assert len(loading_center["events"]) >= 1


def test_artifact_and_contract_snapshots_are_stored_together() -> None:
    payload = append_load_artifact(
        metadata={},
        artifact_kind="manual_csv_staged_file",
        artifact_ref="/tmp/manual.csv",
        artifact_hash_sha256="a" * 64,
        artifact_meta={"dataset_type": "licitacion"},
        created_at="2026-05-24T12:00:00+00:00",
    )
    payload = set_contract_result_snapshot(
        metadata=payload,
        source_lane="manual_csv",
        contract_version="manual_csv.v1",
        state="passed",
        warnings=[],
        blockers=[],
        details={"row_count": 10},
        updated_at="2026-05-24T12:01:00+00:00",
    )
    loading_center = payload["loading_center"]
    assert loading_center["artifacts"][0]["artifact_kind"] == "manual_csv_staged_file"
    assert loading_center["contract_result"]["contract_version"] == "manual_csv.v1"
    assert loading_center["contract_result"]["state"] == "passed"


def test_event_append_behavior_is_append_only() -> None:
    first = append_load_unit_event(
        metadata={},
        event_type="started",
        status="running",
        phase="queued",
        source_lane="manual_csv",
        message="start",
        created_at="2026-05-24T12:00:00+00:00",
    )
    second = append_load_unit_event(
        metadata=first,
        event_type="failed",
        status="failed",
        phase="failed",
        source_lane="manual_csv",
        message="boom",
        created_at="2026-05-24T12:01:00+00:00",
    )
    events = second["loading_center"]["events"]
    assert len(events) == 2
    assert events[0]["event_type"] == "started"
    assert events[1]["event_type"] == "failed"
