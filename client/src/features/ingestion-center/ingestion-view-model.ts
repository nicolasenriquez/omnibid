import { formatCount, formatDate } from "@/src/lib/formatters/opportunities";
import type {
  ApiDiagnosticsData,
  IncidenciasData,
  LogsMonitoringData,
  PayloadLogData,
  PipelineRunSummary,
} from "@/src/types/operations";

export const INGESTA_ALLOWED_MUTATIONS = [
  "Seleccionar CSV",
  "Validar preflight",
  "Procesar archivo staged",
  "Polling de job",
] as const;

export const INGESTA_UNAVAILABLE_ACTIONS = [
  "Programar ejecuciones",
  "Notas operativas",
  "Descargas no respaldadas",
  "Orquestación API",
] as const;

export const API_DIAGNOSTICS_KPI_LABELS = {
  apiCallCount: "Llamadas API",
  lastHttpStatus: "Último status HTTP",
  rateLimitDay: "Rate limit del día",
} as const;

export const API_DIAGNOSTICS_FIELDS: (keyof ApiDiagnosticsData)[] = [
  "apiCallCount",
  "lastHttpStatus",
  "rateLimitDay",
] as const;

export function formatApiDiagnosticsValue(
  field: keyof ApiDiagnosticsData,
  data: ApiDiagnosticsData | null,
): string {
  if (!data || data[field] === null || data[field] === undefined) {
    return "Sin dato";
  }
  if (field === "rateLimitDay") {
    return formatDate(data[field] as string);
  }
  return formatCount(data[field] as number);
}

export const LOGS_MONITORING_ROWS = [
  {
    key: "logStream",
    label: "Log en vivo",
    unavailableLabel: "Sin dato — requiere endpoint de log stream",
  },
  {
    key: "activeErrors",
    label: "Errores activos",
    unavailableLabel: "Sin dato — requiere endpoint DataQualityIssue con ventana de tiempo definida",
  },
  {
    key: "exportLogs",
    label: "Exportar logs",
    unavailableLabel: "Sin dato — requiere endpoint de exportación de logs",
  },
  {
    key: "workerStatus",
    label: "Worker activo",
    unavailableLabel: "Sin dato — visibilidad de runtime no implementada",
  },
  {
    key: "queueState",
    label: "Archivos en cola",
    unavailableLabel: "Sin dato — visibilidad de runtime no implementada",
  },
] as const;

export function formatLogsMonitoringValue(
  key: (typeof LOGS_MONITORING_ROWS)[number]["key"],
  data: LogsMonitoringData | null,
): { value: string; isUnavailable: boolean } {
  if (!data) {
    const row = LOGS_MONITORING_ROWS.find((r) => r.key === key);
    return { value: row?.unavailableLabel ?? "Sin dato", isUnavailable: true };
  }
  switch (key) {
    case "logStream":
      return data.logStreamAvailable
        ? { value: "Disponible", isUnavailable: false }
        : { value: LOGS_MONITORING_ROWS[0].unavailableLabel, isUnavailable: true };
    case "activeErrors":
      if (data.activeErrorsCount === null) {
        return { value: LOGS_MONITORING_ROWS[1].unavailableLabel, isUnavailable: true };
      }
      return {
        value: `${formatCount(data.activeErrorsCount)} ${data.activeErrorsWindowLabel ?? ""}`.trim(),
        isUnavailable: false,
      };
    case "exportLogs":
      return data.exportLogsAvailable
        ? { value: "Disponible", isUnavailable: false }
        : { value: LOGS_MONITORING_ROWS[2].unavailableLabel, isUnavailable: true };
    case "workerStatus":
      return { value: LOGS_MONITORING_ROWS[3].unavailableLabel, isUnavailable: true };
    case "queueState":
      return { value: LOGS_MONITORING_ROWS[4].unavailableLabel, isUnavailable: true };
    default:
      return { value: "Sin dato", isUnavailable: true };
  }
}

export const PAYLOAD_LOG_UNAVAILABLE_LABEL =
  "Sin dato — requiere endpoint de inspección de api_source_payload";

export const PAYLOAD_LOG_DISALLOWED_ACTIONS = [
  "Reejecutar",
  "Reprocesar",
  "Retry",
] as const;

export function formatPayloadLogValue(data: PayloadLogData | null): {
  value: string;
  isUnavailable: boolean;
} {
  if (!data || !data.payloadViewAvailable) {
    return { value: PAYLOAD_LOG_UNAVAILABLE_LABEL, isUnavailable: true };
  }
  return { value: "Disponible", isUnavailable: false };
}

export const INCIDENCIAS_UNAVAILABLE_LABEL =
  "Sin dato — requiere endpoint DataQualityIssue con ventana de tiempo definida";

export function formatIncidenciasValue(data: IncidenciasData | null): {
  value: string;
  isUnavailable: boolean;
} {
  if (!data || data.incidentCount === null) {
    return { value: INCIDENCIAS_UNAVAILABLE_LABEL, isUnavailable: true };
  }
  const window = data.incidentWindowLabel ?? "";
  return {
    value: `${formatCount(data.incidentCount)} ${window}`.trim(),
    isUnavailable: false,
  };
}

export const OPERATOR_NOTES_UNAVAILABLE_LABEL =
  "Sin dato — requiere campo operator_notes en pipeline_runs";

export const LATENCIA_UNAVAILABLE_LABEL =
  "Sin dato — requiere modelo de timing en api_source_request";

export const PHASE_6_MUST_BE_UNAVAILABLE_SIGNALS = [
  "Log en vivo — sin endpoint",
  "Worker activo — sin runtime visibility",
  "Latencia — sin modelo de timing",
  "Retry — sin contrato de orquestación",
  "Replay — sin contrato de orquestación",
  "Reproceso — sin contrato de orquestación",
  "Creación de endpoints — sin contrato",
  "Edición de programación — sin contrato",
  "Notas operativas — sin campo operator_notes",
] as const;

export function runWindowLabel(limit: number, runs: PipelineRunSummary[]): string {
  if (runs.length === 0) {
    return `Últimas ${limit} ejecuciones (sin datos)`;
  }
  const dates = runs
    .map((run) => run.started_at)
    .filter((value): value is string => Boolean(value))
    .sort((left, right) => right.localeCompare(left));
  if (dates.length === 0) {
    return `Últimas ${limit} ejecuciones`;
  }
  const newest = dates[0];
  const oldest = dates[dates.length - 1];
  return `Últimas ${formatCount(runs.length)} ejecuciones · rango visible ${formatDate(oldest)} -> ${formatDate(newest)}`;
}
