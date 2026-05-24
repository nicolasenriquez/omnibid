from __future__ import annotations

from datetime import UTC, datetime
from uuid import uuid4

from backend.pipeline.load.loading_center_metadata import append_load_unit_event
from backend.pipeline.orchestration import worker


class _FakeUnit:
    def __init__(self, *, source_kind: str, metadata_json: dict[str, object]) -> None:
        self.id = uuid4()
        self.source_kind = source_kind
        self.metadata_json = metadata_json
        self.status = "started"
        self.finished_at = None
        self.updated_at = None


class _FakeSession:
    def __init__(self, unit: _FakeUnit) -> None:
        self._unit = unit

    def get(self, _model: object, _pk: object) -> _FakeUnit:
        return self._unit


def test_mark_ingestion_unit_completed_appends_event_and_sets_terminal_state() -> None:
    seeded = append_load_unit_event(
        metadata={"seed": True},
        event_type="started",
        status="running",
        phase="queued",
        source_lane="manual_csv",
        message="started",
        created_at="2026-05-24T12:00:00+00:00",
    )
    unit = _FakeUnit(source_kind="manual_csv", metadata_json=seeded)
    session = _FakeSession(unit)
    finished_at = datetime(2026, 5, 24, 12, 10, tzinfo=UTC)

    worker.mark_ingestion_unit_completed(
        session,
        ingestion_unit_id=unit.id,
        metadata_patch={"processed_rows": 123},
        finished_at=finished_at,
    )

    assert unit.status == "completed"
    assert unit.finished_at == finished_at
    assert unit.updated_at == finished_at
    assert unit.metadata_json["processed_rows"] == 123
    events = unit.metadata_json["loading_center"]["events"]
    assert events[-1]["event_type"] == "completed"
    assert events[-1]["phase"] == "completed"
    assert events[-1]["status"] == "completed"


def test_mark_ingestion_unit_failed_appends_error_event_and_sets_failed_state() -> None:
    seeded = append_load_unit_event(
        metadata={},
        event_type="started",
        status="running",
        phase="queued",
        source_lane="mercado_publico_api",
        message="started",
        created_at="2026-05-24T12:00:00+00:00",
    )
    unit = _FakeUnit(source_kind="api_snapshot", metadata_json=seeded)
    session = _FakeSession(unit)
    failed_at = datetime(2026, 5, 24, 12, 11, tzinfo=UTC)

    worker.mark_ingestion_unit_failed(
        session,
        ingestion_unit_id=unit.id,
        error_message="upstream timeout",
        failed_at=failed_at,
    )

    assert unit.status == "failed"
    assert unit.finished_at == failed_at
    assert unit.updated_at == failed_at
    events = unit.metadata_json["loading_center"]["events"]
    assert events[-1]["event_type"] == "failed"
    assert events[-1]["phase"] == "failed"
    assert events[-1]["status"] == "failed"
    assert events[-1]["severity"] == "error"
    assert events[-1]["message"] == "upstream timeout"
