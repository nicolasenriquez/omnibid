from __future__ import annotations

from backend.api.loading_center_contract import (
    ManualCsvContractResult,
    MercadoPublicoApiContractResult,
    SourceLaneHealthCard,
)


def test_source_lane_health_card_accepts_spanish_health_labels() -> None:
    payload = SourceLaneHealthCard.model_validate(
        {
            "sourceLane": "manual_csv",
            "healthLabel": "Saludable",
            "lastSuccessfulAt": "2026-05-24T12:00:00+00:00",
            "actionableFailedJobCount": 0,
        }
    )
    assert payload.sourceLane == "manual_csv"
    assert payload.healthLabel == "Saludable"


def test_manual_csv_contract_result_parses_expected_shape() -> None:
    payload = ManualCsvContractResult.model_validate(
        {
            "sourceLane": "manual_csv",
            "contractVersion": "manual_csv.v1",
            "state": "warning",
            "warnings": [
                {
                    "code": "business_overlap_detected",
                    "severity": "warning",
                    "message": "Business keys overlap with prior monthly dataset.",
                    "field": "codigo_externo",
                    "metadata": {"overlapCount": 12},
                }
            ],
            "blockers": [],
            "datasetType": "licitacion",
            "detectedEncoding": "utf-8",
            "detectedDelimiter": ";",
            "requiredColumns": ["Codigo", "CodigoExterno"],
            "missingColumns": [],
            "unknownColumns": ["Foo"],
            "rowCount": 1500,
            "fileHashSha256": "a" * 64,
            "duplicateArtifactStatus": "none",
            "businessOverlapStatus": "overlap_warning",
            "metadata": {"coverageMonth": "2026-04"},
        }
    )
    assert payload.state == "warning"
    assert payload.businessOverlapStatus == "overlap_warning"


def test_api_contract_result_parses_expected_shape() -> None:
    payload = MercadoPublicoApiContractResult.model_validate(
        {
            "sourceLane": "mercado_publico_api",
            "contractVersion": "mp_api.v1",
            "state": "passed",
            "warnings": [],
            "blockers": [],
            "mode": "rolling_window",
            "estimatedRequests": 220,
            "remainingDailyBudget": 1900,
            "lockAvailable": True,
            "replayAvailable": False,
            "stateMapping": {
                "discoveryModeLabel": "Publicadas / Activas",
                "queryParam": "estado=activas",
                "responseClassifier": "CodigoEstado=5",
            },
        }
    )
    assert payload.mode == "rolling_window"
    assert payload.remainingDailyBudget == 1900
