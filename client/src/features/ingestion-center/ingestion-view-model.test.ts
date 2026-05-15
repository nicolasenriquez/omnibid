import { describe, expect, it } from "vitest";

import {
  API_DIAGNOSTICS_FIELDS,
  API_DIAGNOSTICS_KPI_LABELS,
  INCIDENCIAS_UNAVAILABLE_LABEL,
  INGESTA_ALLOWED_MUTATIONS,
  INGESTA_UNAVAILABLE_ACTIONS,
  LATENCIA_UNAVAILABLE_LABEL,
  LOGS_MONITORING_ROWS,
  OPERATOR_NOTES_UNAVAILABLE_LABEL,
  PAYLOAD_LOG_DISALLOWED_ACTIONS,
  PAYLOAD_LOG_UNAVAILABLE_LABEL,
  PHASE_6_MUST_BE_UNAVAILABLE_SIGNALS,
  formatApiDiagnosticsValue,
  formatIncidenciasValue,
  formatLogsMonitoringValue,
  formatPayloadLogValue,
  runWindowLabel,
} from "@/src/features/ingestion-center/ingestion-view-model";
import type { ApiDiagnosticsData, IncidenciasData, LogsMonitoringData, PayloadLogData, PipelineRunSummary } from "@/src/types/operations";

function makeRun(id: string, startedAt: string | null): PipelineRunSummary {
  return {
    id,
    run_key: `run-${id}`,
    dataset_type: "licitacion",
    status: "success",
    started_at: startedAt,
    finished_at: startedAt,
    source_file_id: null,
  };
}

describe("ingestion center contract", () => {
  it("keeps only CSV upload mutations enabled in v1", () => {
    expect(INGESTA_ALLOWED_MUTATIONS).toEqual([
      "Seleccionar CSV",
      "Validar preflight",
      "Procesar archivo staged",
      "Polling de job",
    ]);
  });

  it("keeps orchestration and scheduling actions unavailable", () => {
    expect(INGESTA_UNAVAILABLE_ACTIONS).toEqual([
      "Programar ejecuciones",
      "Notas operativas",
      "Descargas no respaldadas",
      "Orquestación API",
    ]);
  });

  it("builds a bounded runs window label with visible date range", () => {
    const label = runWindowLabel(25, [
      makeRun("1", "2026-05-10T10:00:00Z"),
      makeRun("2", "2026-05-08T10:00:00Z"),
      makeRun("3", "2026-05-09T10:00:00Z"),
    ]);

    expect(label).toContain("Últimas 3 ejecuciones");
    expect(label).toContain("08-05-2026");
    expect(label).toContain("10-05-2026");
  });
});

describe("API diagnostics contract", () => {
  it("defines exactly three KPI fields for the API diagnostics lane", () => {
    expect(API_DIAGNOSTICS_FIELDS).toEqual([
      "apiCallCount",
      "lastHttpStatus",
      "rateLimitDay",
    ]);
    expect(API_DIAGNOSTICS_KPI_LABELS.apiCallCount).toBe("Llamadas API");
    expect(API_DIAGNOSTICS_KPI_LABELS.lastHttpStatus).toBe("Último status HTTP");
    expect(API_DIAGNOSTICS_KPI_LABELS.rateLimitDay).toBe("Rate limit del día");
  });

  it("renders Sin dato when data is null", () => {
    expect(formatApiDiagnosticsValue("apiCallCount", null)).toBe("Sin dato");
    expect(formatApiDiagnosticsValue("lastHttpStatus", null)).toBe("Sin dato");
    expect(formatApiDiagnosticsValue("rateLimitDay", null)).toBe("Sin dato");
  });

  it("renders Sin dato when fields are null", () => {
    const data: ApiDiagnosticsData = {
      apiCallCount: null,
      lastHttpStatus: null,
      rateLimitDay: null,
    };
    expect(formatApiDiagnosticsValue("apiCallCount", data)).toBe("Sin dato");
    expect(formatApiDiagnosticsValue("lastHttpStatus", data)).toBe("Sin dato");
    expect(formatApiDiagnosticsValue("rateLimitDay", data)).toBe("Sin dato");
  });

  it("renders formatted values when data is present", () => {
    const data: ApiDiagnosticsData = {
      apiCallCount: 150,
      lastHttpStatus: 200,
      rateLimitDay: "2026-05-15T12:00:00-04:00",
    };
    expect(formatApiDiagnosticsValue("apiCallCount", data)).toBe("150");
    expect(formatApiDiagnosticsValue("lastHttpStatus", data)).toBe("200");
    expect(formatApiDiagnosticsValue("rateLimitDay", data)).toBe("15-05-2026");
  });
});

describe("logs monitoring contract", () => {
  it("defines exactly five log monitoring rows with explicit unavailable labels", () => {
    expect(LOGS_MONITORING_ROWS).toHaveLength(5);
    expect(LOGS_MONITORING_ROWS[0].key).toBe("logStream");
    expect(LOGS_MONITORING_ROWS[0].label).toBe("Log en vivo");
    expect(LOGS_MONITORING_ROWS[1].key).toBe("activeErrors");
    expect(LOGS_MONITORING_ROWS[1].label).toBe("Errores activos");
    expect(LOGS_MONITORING_ROWS[2].key).toBe("exportLogs");
    expect(LOGS_MONITORING_ROWS[2].label).toBe("Exportar logs");
    expect(LOGS_MONITORING_ROWS[3].key).toBe("workerStatus");
    expect(LOGS_MONITORING_ROWS[3].label).toBe("Worker activo");
    expect(LOGS_MONITORING_ROWS[4].key).toBe("queueState");
    expect(LOGS_MONITORING_ROWS[4].label).toBe("Archivos en cola");
  });

  it("renders unavailable state for all rows when data is null", () => {
    for (const row of LOGS_MONITORING_ROWS) {
      const result = formatLogsMonitoringValue(row.key, null);
      expect(result.isUnavailable).toBe(true);
      expect(result.value).toBe(row.unavailableLabel);
    }
  });

  it("renders log stream as unavailable when logStreamAvailable is false", () => {
    const data: LogsMonitoringData = {
      logStreamAvailable: false,
      activeErrorsCount: null,
      activeErrorsWindowLabel: null,
      exportLogsAvailable: false,
      workerAvailable: false,
      queueCount: null,
    };
    const result = formatLogsMonitoringValue("logStream", data);
    expect(result.isUnavailable).toBe(true);
    expect(result.value).toContain("requiere endpoint de log stream");
  });

  it("renders active errors with count and window when available", () => {
    const data: LogsMonitoringData = {
      logStreamAvailable: false,
      activeErrorsCount: 5,
      activeErrorsWindowLabel: "Últimas 24 h",
      exportLogsAvailable: false,
      workerAvailable: false,
      queueCount: null,
    };
    const result = formatLogsMonitoringValue("activeErrors", data);
    expect(result.isUnavailable).toBe(false);
    expect(result.value).toContain("5");
    expect(result.value).toContain("Últimas 24 h");
  });

  it("renders active errors as unavailable when count is null", () => {
    const data: LogsMonitoringData = {
      logStreamAvailable: false,
      activeErrorsCount: null,
      activeErrorsWindowLabel: "Últimas 24 h",
      exportLogsAvailable: false,
      workerAvailable: false,
      queueCount: null,
    };
    const result = formatLogsMonitoringValue("activeErrors", data);
    expect(result.isUnavailable).toBe(true);
    expect(result.value).toContain("requiere endpoint DataQualityIssue");
  });

  it("renders export logs as unavailable when exportLogsAvailable is false", () => {
    const data: LogsMonitoringData = {
      logStreamAvailable: true,
      activeErrorsCount: 3,
      activeErrorsWindowLabel: "Últimas 24 h",
      exportLogsAvailable: false,
      workerAvailable: false,
      queueCount: null,
    };
    const result = formatLogsMonitoringValue("exportLogs", data);
    expect(result.isUnavailable).toBe(true);
    expect(result.value).toContain("requiere endpoint de exportación de logs");
  });

  it("always renders worker status as unavailable — no runtime visibility", () => {
    const data: LogsMonitoringData = {
      logStreamAvailable: true,
      activeErrorsCount: 5,
      activeErrorsWindowLabel: "Últimas 24 h",
      exportLogsAvailable: true,
      workerAvailable: true,
      queueCount: 10,
    };
    const result = formatLogsMonitoringValue("workerStatus", data);
    expect(result.isUnavailable).toBe(true);
    expect(result.value).toBe("Sin dato — visibilidad de runtime no implementada");
  });

  it("always renders queue state as unavailable — no runtime visibility", () => {
    const data: LogsMonitoringData = {
      logStreamAvailable: true,
      activeErrorsCount: 5,
      activeErrorsWindowLabel: "Últimas 24 h",
      exportLogsAvailable: true,
      workerAvailable: true,
      queueCount: 10,
    };
    const result = formatLogsMonitoringValue("queueState", data);
    expect(result.isUnavailable).toBe(true);
    expect(result.value).toBe("Sin dato — visibilidad de runtime no implementada");
  });
});

describe("payload/log/reproceso contract", () => {
  it("renders unavailable when data is null", () => {
    const result = formatPayloadLogValue(null);
    expect(result.isUnavailable).toBe(true);
    expect(result.value).toBe(PAYLOAD_LOG_UNAVAILABLE_LABEL);
  });

  it("renders unavailable when payloadViewAvailable is false", () => {
    const data: PayloadLogData = { payloadViewAvailable: false };
    const result = formatPayloadLogValue(data);
    expect(result.isUnavailable).toBe(true);
    expect(result.value).toBe(PAYLOAD_LOG_UNAVAILABLE_LABEL);
  });

  it("renders available when payloadViewAvailable is true", () => {
    const data: PayloadLogData = { payloadViewAvailable: true };
    const result = formatPayloadLogValue(data);
    expect(result.isUnavailable).toBe(false);
    expect(result.value).toBe("Disponible");
  });

  it("disallows replay, reprocess, and retry actions", () => {
    expect(PAYLOAD_LOG_DISALLOWED_ACTIONS).toEqual([
      "Reejecutar",
      "Reprocesar",
      "Retry",
    ]);
  });
});

describe("incidencias contract", () => {
  it("renders unavailable when data is null", () => {
    const result = formatIncidenciasValue(null);
    expect(result.isUnavailable).toBe(true);
    expect(result.value).toBe(INCIDENCIAS_UNAVAILABLE_LABEL);
  });

  it("renders unavailable when incidentCount is null", () => {
    const data: IncidenciasData = {
      incidentCount: null,
      incidentWindowLabel: "Últimas 24 h",
    };
    const result = formatIncidenciasValue(data);
    expect(result.isUnavailable).toBe(true);
    expect(result.value).toBe(INCIDENCIAS_UNAVAILABLE_LABEL);
  });

  it("renders incident count with window label when available", () => {
    const data: IncidenciasData = {
      incidentCount: 7,
      incidentWindowLabel: "Últimas 24 h",
    };
    const result = formatIncidenciasValue(data);
    expect(result.isUnavailable).toBe(false);
    expect(result.value).toBe("7 Últimas 24 h");
  });

  it("renders incident count without window when label is null", () => {
    const data: IncidenciasData = {
      incidentCount: 3,
      incidentWindowLabel: null,
    };
    const result = formatIncidenciasValue(data);
    expect(result.isUnavailable).toBe(false);
    expect(result.value).toBe("3");
  });
});

describe("Phase 6 comprehensive contract — unavailable signals", () => {
  it("enumerates all signals that must be unavailable in Phase 6", () => {
    expect(PHASE_6_MUST_BE_UNAVAILABLE_SIGNALS).toHaveLength(9);
    expect(PHASE_6_MUST_BE_UNAVAILABLE_SIGNALS).toContain("Log en vivo — sin endpoint");
    expect(PHASE_6_MUST_BE_UNAVAILABLE_SIGNALS).toContain("Worker activo — sin runtime visibility");
    expect(PHASE_6_MUST_BE_UNAVAILABLE_SIGNALS).toContain("Latencia — sin modelo de timing");
    expect(PHASE_6_MUST_BE_UNAVAILABLE_SIGNALS).toContain("Retry — sin contrato de orquestación");
    expect(PHASE_6_MUST_BE_UNAVAILABLE_SIGNALS).toContain("Replay — sin contrato de orquestación");
    expect(PHASE_6_MUST_BE_UNAVAILABLE_SIGNALS).toContain("Reproceso — sin contrato de orquestación");
    expect(PHASE_6_MUST_BE_UNAVAILABLE_SIGNALS).toContain("Creación de endpoints — sin contrato");
    expect(PHASE_6_MUST_BE_UNAVAILABLE_SIGNALS).toContain("Edición de programación — sin contrato");
    expect(PHASE_6_MUST_BE_UNAVAILABLE_SIGNALS).toContain("Notas operativas — sin campo operator_notes");
  });

  it("ensures log stream is never accidentally available without endpoint", () => {
    const logStreamRow = LOGS_MONITORING_ROWS.find((r) => r.key === "logStream");
    expect(logStreamRow).toBeDefined();
    expect(logStreamRow!.unavailableLabel).toContain("requiere endpoint");
  });

  it("ensures worker status is never accidentally available without runtime visibility", () => {
    const workerRow = LOGS_MONITORING_ROWS.find((r) => r.key === "workerStatus");
    expect(workerRow).toBeDefined();
    expect(formatLogsMonitoringValue("workerStatus", null).isUnavailable).toBe(true);
    expect(formatLogsMonitoringValue("workerStatus", {
      logStreamAvailable: true,
      activeErrorsCount: 0,
      activeErrorsWindowLabel: null,
      exportLogsAvailable: true,
      workerAvailable: true,
      queueCount: 0,
    }).isUnavailable).toBe(true);
  });

  it("ensures replay/reproceso/retry are never available without orchestration contract", () => {
    expect(PAYLOAD_LOG_DISALLOWED_ACTIONS).toContain("Reejecutar");
    expect(PAYLOAD_LOG_DISALLOWED_ACTIONS).toContain("Reprocesar");
    expect(PAYLOAD_LOG_DISALLOWED_ACTIONS).toContain("Retry");
    expect(formatPayloadLogValue(null).isUnavailable).toBe(true);
    expect(formatPayloadLogValue({ payloadViewAvailable: true }).isUnavailable).toBe(false);
    expect(formatPayloadLogValue({ payloadViewAvailable: true }).value).toBe("Disponible");
  });

  it("ensures latencia is never shown as available without timing model", () => {
    expect(LATENCIA_UNAVAILABLE_LABEL).toContain("requiere modelo de timing");
  });

  it("ensures notas operativas are never shown as available without operator_notes field", () => {
    expect(OPERATOR_NOTES_UNAVAILABLE_LABEL).toContain("requiere campo operator_notes");
    expect(OPERATOR_NOTES_UNAVAILABLE_LABEL).toContain("pipeline_runs");
  });

  it("ensures schedule editing and endpoint creation remain unavailable", () => {
    expect(INGESTA_UNAVAILABLE_ACTIONS).toContain("Programar ejecuciones");
    expect(INGESTA_UNAVAILABLE_ACTIONS).toContain("Orquestación API");
  });
});
