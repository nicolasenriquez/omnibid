"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, CircleAlert, FileSpreadsheet, RefreshCw, Terminal } from "lucide-react";

import {
  fetchManualCsvUploadJob,
  preflightManualCsvUpload,
  processManualCsvUpload,
} from "@/src/lib/api/manual-uploads";
import {
  fetchApiSourceRequestsSummary,
  fetchDatasetsSummary,
  fetchFiles,
  fetchRunDetail,
  fetchRuns,
  fetchSourceFileDetail,
} from "@/src/lib/api/operations";
import { formatCount, formatDate } from "@/src/lib/formatters/opportunities";
import type {
  UploadConsoleEntry,
  UploadJobState,
  UploadPreflightState,
} from "@/src/features/opportunity-workspace/upload-workflow-state";
import { useUploadWorkflowState } from "@/src/features/opportunity-workspace/upload-workflow-state";
import {
  formatDatasetTypeLabel,
  formatFileSize,
  MANUAL_UPLOAD_DATASET_OPTIONS,
  toManualUploadError,
  UPLOAD_CONSOLE_SEED,
} from "@/src/features/opportunity-workspace/workspace-view-model";
import {
  API_DIAGNOSTICS_FIELDS,
  API_DIAGNOSTICS_KPI_LABELS,
  INGESTA_ALLOWED_MUTATIONS,
  INGESTA_UNAVAILABLE_ACTIONS,
  LOGS_MONITORING_ROWS,
  OPERATOR_NOTES_UNAVAILABLE_LABEL,
  PAYLOAD_LOG_DISALLOWED_ACTIONS,
  formatApiDiagnosticsValue,
  formatIncidenciasValue,
  formatLogsMonitoringValue,
  formatPayloadLogValue,
  runWindowLabel,
} from "@/src/features/ingestion-center/ingestion-view-model";
import type { ManualUploadDatasetType } from "@/src/types/manual-uploads";
import type {
  ApiDiagnosticsData,
  DatasetSummaryResponse,
  IncidenciasData,
  LogsMonitoringData,
  PayloadLogData,
  PipelineRunDetail,
  PipelineRunSummary,
  SourceFileDetail,
  SourceFileSummary,
} from "@/src/types/operations";
import {
  Badge,
  Button,
  KpiCard,
  Panel,
  Table,
  TableWrap,
} from "@/src/components/ui";

type RemoteState<T> =
  | { status: "idle" | "loading" }
  | { status: "success"; data: T }
  | { status: "error"; message: string; statusCode: number | null };

function NoDataState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="state-block" role="status">
      <div className="state-block__header">
        <strong>{title}</strong>
      </div>
      <p className="state-block__description">{description}</p>
    </div>
  );
}

function statusTone(status: string): string {
  if (status.includes("success") || status.includes("completed")) {
    return "status-chip status-chip--awarded";
  }
  if (status.includes("failed") || status.includes("error")) {
    return "status-chip status-chip--revoked-or-suspended";
  }
  return "status-chip status-chip--closing-soon";
}

export function IngestionCenter() {
  const [runsState, setRunsState] = useState<RemoteState<PipelineRunSummary[]>>({ status: "loading" });
  const [filesState, setFilesState] = useState<RemoteState<SourceFileSummary[]>>({ status: "loading" });
  const [summaryState, setSummaryState] = useState<RemoteState<DatasetSummaryResponse>>({
    status: "loading",
  });
  const [refreshNonce, setRefreshNonce] = useState(0);
  const [apiDiagnostics, setApiDiagnostics] = useState<ApiDiagnosticsData | null>(null);
  const [logsMonitoringData] = useState<LogsMonitoringData | null>(null);
  const [payloadLogData] = useState<PayloadLogData | null>(null);
  const [incidenciasData] = useState<IncidenciasData | null>(null);
  const [expandedRunId, setExpandedRunId] = useState<string | null>(null);
  const [runDetails, setRunDetails] = useState<Record<string, PipelineRunDetail>>({});
  const [fileDetails, setFileDetails] = useState<Record<string, SourceFileDetail>>({});

  const [uploadDatasetType, setUploadDatasetType] = useState<ManualUploadDatasetType | "">("");
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [isUploadDragActive, setIsUploadDragActive] = useState(false);
  const [uploadPreflightState, setUploadPreflightState] =
    useState<UploadPreflightState>({ status: "idle" });
  const [uploadJobState, setUploadJobState] = useState<UploadJobState>({ status: "idle" });
  const [uploadConsoleEntries, setUploadConsoleEntries] = useState<UploadConsoleEntry[]>([
    UPLOAD_CONSOLE_SEED,
  ]);
  const uploadAbortRef = useRef<AbortController | null>(null);
  const previousUploadPreflightStatus = useRef(uploadPreflightState.status);
  const previousUploadJobStatus = useRef(uploadJobState.status);
  const previousUploadRunningConsoleKey = useRef<string | null>(null);
  const uploadRunningJobId = uploadJobState.status === "running" ? uploadJobState.data.job_id : null;
  const uploadRunningConsoleKey =
    uploadJobState.status === "running"
      ? `${uploadJobState.data.progress.phase}:${Math.floor(uploadJobState.data.progress.percent / 5)}`
      : null;

  const {
    uploadCanValidate,
    uploadJobProgress,
    uploadJobIsActive,
    uploadCanProcess,
    uploadConsoleStatus,
    uploadFlowStage,
    uploadFlowBusy,
    uploadFlowTone,
    uploadFlowHeadline,
    uploadWorkflowSteps,
  } = useUploadWorkflowState({
    uploadDatasetType,
    uploadFile,
    uploadPreflightState,
    uploadJobState,
  });

  useEffect(() => {
    const controller = new AbortController();

    fetchRuns(25, controller.signal)
      .then((data) => setRunsState({ status: "success", data }))
      .catch((error: unknown) =>
        setRunsState({ status: "error", message: error instanceof Error ? error.message : "Error", statusCode: null }),
      );
    fetchFiles(25, controller.signal)
      .then((data) => setFilesState({ status: "success", data }))
      .catch((error: unknown) =>
        setFilesState({ status: "error", message: error instanceof Error ? error.message : "Error", statusCode: null }),
      );
    fetchDatasetsSummary(controller.signal)
      .then((data) => setSummaryState({ status: "success", data }))
      .catch((error: unknown) =>
        setSummaryState({ status: "error", message: error instanceof Error ? error.message : "Error", statusCode: null }),
      );
    fetchApiSourceRequestsSummary(controller.signal)
      .then((data) => setApiDiagnostics(data))
      .catch(() => setApiDiagnostics(null));

    return () => controller.abort();
  }, [refreshNonce]);

  const appendUploadConsoleEntries = useCallback((entries: UploadConsoleEntry[]) => {
    if (entries.length === 0) {
      return;
    }
    setUploadConsoleEntries((current) => {
      const next = [...current];
      for (const entry of entries) {
        const last = next[next.length - 1];
        if (last && last.level === entry.level && last.text === entry.text) {
          continue;
        }
        next.push(entry);
      }
      return next.slice(-12);
    });
  }, []);

  const resetUploadProgress = useCallback(() => {
    uploadAbortRef.current?.abort();
    uploadAbortRef.current = null;
    setUploadPreflightState({ status: "idle" });
    setUploadJobState({ status: "idle" });
  }, []);

  const handleUploadFileSelected = useCallback(
    (file: File | null) => {
      setUploadFile(file);
      resetUploadProgress();
      if (file) {
        appendUploadConsoleEntries([{ level: "info", text: `Archivo seleccionado: ${file.name}` }]);
      }
    },
    [appendUploadConsoleEntries, resetUploadProgress],
  );

  const handleStartPreflight = useCallback(async () => {
    if (!uploadFile || !uploadDatasetType) {
      return;
    }
    uploadAbortRef.current?.abort();
    const controller = new AbortController();
    uploadAbortRef.current = controller;
    setUploadPreflightState({ status: "loading" });
    setUploadJobState({ status: "idle" });

    try {
      const data = await preflightManualCsvUpload(uploadFile, uploadDatasetType, controller.signal);
      setUploadPreflightState({ status: "success", data });
    } catch (error) {
      const normalized = toManualUploadError(error);
      setUploadPreflightState({
        status: "error",
        message: normalized.message,
        statusCode: normalized.statusCode,
      });
    }
  }, [uploadDatasetType, uploadFile]);

  const handleStartProcessing = useCallback(async () => {
    if (uploadPreflightState.status !== "success") {
      return;
    }

    uploadAbortRef.current?.abort();
    const controller = new AbortController();
    uploadAbortRef.current = controller;
    setUploadJobState({ status: "loading" });

    try {
      const data = await processManualCsvUpload(uploadPreflightState.data.file_token, controller.signal);
      setUploadJobState(data.terminal_state ? { status: "success", data } : { status: "running", data });
    } catch (error) {
      const normalized = toManualUploadError(error);
      setUploadJobState({
        status: "error",
        message: normalized.message,
        statusCode: normalized.statusCode,
      });
    }
  }, [uploadPreflightState]);

  useEffect(() => {
    if (previousUploadPreflightStatus.current === uploadPreflightState.status) {
      return;
    }
    previousUploadPreflightStatus.current = uploadPreflightState.status;
    if (uploadPreflightState.status === "loading") {
      queueMicrotask(() => {
        appendUploadConsoleEntries([
          { level: "running", text: "Validando archivo: delimitador, columnas, hash y tamaño." },
        ]);
      });
    }
    if (uploadPreflightState.status === "error") {
      queueMicrotask(() => {
        appendUploadConsoleEntries([
          { level: "error", text: `Validación previa rechazada: ${uploadPreflightState.message}` },
        ]);
      });
    }
    if (uploadPreflightState.status === "success") {
      queueMicrotask(() => {
        appendUploadConsoleEntries([
          {
            level: "done",
            text: `Validación previa completada: ${formatCount(uploadPreflightState.data.row_count)} filas.`,
          },
        ]);
      });
    }
  }, [appendUploadConsoleEntries, uploadPreflightState]);

  useEffect(() => {
    if (previousUploadJobStatus.current === uploadJobState.status) {
      return;
    }
    previousUploadJobStatus.current = uploadJobState.status;
    if (uploadJobState.status === "loading") {
      queueMicrotask(() => {
        appendUploadConsoleEntries([{ level: "running", text: "Procesando archivo…" }]);
      });
    }
    if (uploadJobState.status === "success") {
      queueMicrotask(() => {
        appendUploadConsoleEntries([
          {
            level: "done",
            text: `Proceso completado: ${formatCount(uploadJobState.data.telemetry.processed_rows)} filas.`,
          },
        ]);
      });
    }
    if (uploadJobState.status === "error") {
      queueMicrotask(() => {
        appendUploadConsoleEntries([{ level: "error", text: `Proceso fallido: ${uploadJobState.message}` }]);
      });
    }
  }, [appendUploadConsoleEntries, uploadJobState]);

  useEffect(() => {
    if (uploadJobState.status !== "running" || uploadRunningConsoleKey === null) {
      previousUploadRunningConsoleKey.current = null;
      return;
    }
    if (previousUploadRunningConsoleKey.current === uploadRunningConsoleKey) {
      return;
    }
    previousUploadRunningConsoleKey.current = uploadRunningConsoleKey;
    queueMicrotask(() => {
      appendUploadConsoleEntries([
        {
          level: "running",
          text: `${uploadJobState.data.progress.label}: ${uploadJobState.data.progress.percent}%`,
        },
      ]);
    });
  }, [appendUploadConsoleEntries, uploadJobState, uploadRunningConsoleKey]);

  useEffect(() => {
    if (!uploadRunningJobId) {
      return;
    }
    const controller = new AbortController();
    let stopped = false;
    let timeoutId: number | undefined;
    const scheduleNextPoll = (delayMs: number) => {
      timeoutId = window.setTimeout(() => {
        void pollOnce();
      }, delayMs);
    };
    const pollOnce = async () => {
      if (stopped) {
        return;
      }
      try {
        const data = await fetchManualCsvUploadJob(uploadRunningJobId, controller.signal);
        if (stopped) {
          return;
        }
        if (data.terminal_state) {
          setUploadJobState({ status: "success", data });
          setRunsState({ status: "loading" });
          setFilesState({ status: "loading" });
          setSummaryState({ status: "loading" });
          setRefreshNonce((current) => current + 1);
          return;
        }
        setUploadJobState({ status: "running", data });
        scheduleNextPoll(1800);
      } catch (error) {
        if (stopped || controller.signal.aborted) {
          return;
        }
        const normalized = toManualUploadError(error);
        setUploadJobState({ status: "error", message: normalized.message, statusCode: normalized.statusCode });
      }
    };
    scheduleNextPoll(1500);
    return () => {
      stopped = true;
      controller.abort();
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [uploadRunningJobId]);

  const runs = useMemo(
    () => (runsState.status === "success" ? runsState.data : []),
    [runsState],
  );
  const files = useMemo(
    () => (filesState.status === "success" ? filesState.data : []),
    [filesState],
  );
  const fileById = useMemo(() => new Map(files.map((file) => [file.id, file])), [files]);
  const summaryMeta = summaryState.status === "success" ? summaryState.data.summary_meta : null;
  const totalRawRows =
    summaryState.status === "success"
      ? Object.values(summaryState.data.raw_rows).reduce((sum, value) => sum + value, 0)
      : null;

  const handleToggleRun = useCallback(
    async (run: PipelineRunSummary) => {
      if (expandedRunId === run.id) {
        setExpandedRunId(null);
        return;
      }
      setExpandedRunId(run.id);
      if (!runDetails[run.id]) {
        const detail = await fetchRunDetail(run.id);
        setRunDetails((current) => ({ ...current, [run.id]: detail }));
      }
      if (run.source_file_id && !fileDetails[run.source_file_id]) {
        const detail = await fetchSourceFileDetail(run.source_file_id);
        setFileDetails((current) => ({ ...current, [run.source_file_id!]: detail }));
      }
    },
    [expandedRunId, fileDetails, runDetails],
  );

  return (
    <main className="ingestion-page">
      <section className="ingestion-grid ingestion-grid--kpi">
        <KpiCard
          label="Ejecuciones recientes"
          value={runsState.status === "success" ? formatCount(runs.length) : "Sin dato"}
          helper="GET /runs (ventana acotada)."
          availability={runsState.status === "success" ? "available" : "pending_detail"}
        />
        <KpiCard
          label="Archivos procesados"
          value={filesState.status === "success" ? formatCount(files.length) : "Sin dato"}
          helper="GET /files (ventana acotada)."
          availability={filesState.status === "success" ? "available" : "pending_detail"}
        />
        <KpiCard
          label="Freshness snapshot"
          value={summaryMeta ? `${summaryMeta.snapshot_age_seconds}s` : "Sin dato"}
          helper="GET /datasets/summary."
          availability={summaryState.status === "success" ? "available" : "pending_detail"}
        />
      </section>

      <section className="ingestion-grid ingestion-grid--panels">
        <Panel className="ingestion-panel">
          <h2>Mutaciones permitidas v1</h2>
          {INGESTA_ALLOWED_MUTATIONS.map((label) => (
            <p key={label}>{label}</p>
          ))}
        </Panel>
        <Panel className="ingestion-panel">
          <h2>Fuera de alcance v1</h2>
          {INGESTA_UNAVAILABLE_ACTIONS.map((label) => (
            <p key={label}>{`${label}: Sin dato`}</p>
          ))}
        </Panel>
      </section>

      <Panel className="upload-sheet">
        <header className="upload-sheet__header">
          <div>
            <span className="workspace-kicker">Centro de Ingesta</span>
            <h2 className="section-title">Cargar CSV al flujo</h2>
            <p className="section-subtitle">
              Selecciona Licitaciones u Órdenes de compra, valida y procesa en el servidor.
            </p>
          </div>
        </header>
        <div className="upload-sheet__body">
          <div className="upload-dataset-toggle" role="radiogroup" aria-label="Destino de carga">
            {MANUAL_UPLOAD_DATASET_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={uploadDatasetType === option.value}
                className={
                  uploadDatasetType === option.value
                    ? "upload-dataset-toggle__option upload-dataset-toggle__option--selected"
                    : "upload-dataset-toggle__option"
                }
                onClick={() => {
                  setUploadDatasetType(option.value);
                  resetUploadProgress();
                }}
                disabled={uploadJobIsActive}
              >
                <span>{option.label}</span>
                <small>{option.helper}</small>
              </button>
            ))}
          </div>
          <label
            className={isUploadDragActive ? "upload-dropzone upload-dropzone--active" : "upload-dropzone"}
            onDragEnter={(event) => {
              event.preventDefault();
              setIsUploadDragActive(true);
            }}
            onDragOver={(event) => {
              event.preventDefault();
              setIsUploadDragActive(true);
            }}
            onDragLeave={(event) => {
              event.preventDefault();
              if (event.currentTarget.contains(event.relatedTarget as Node | null)) {
                return;
              }
              setIsUploadDragActive(false);
            }}
            onDrop={(event) => {
              event.preventDefault();
              if (uploadJobIsActive) {
                return;
              }
              setIsUploadDragActive(false);
              handleUploadFileSelected(event.dataTransfer.files[0] ?? null);
            }}
          >
            <input
              className="sr-only"
              type="file"
              accept=".csv,text/csv"
              disabled={uploadJobIsActive}
              onChange={(event) => handleUploadFileSelected(event.target.files?.[0] ?? null)}
            />
            <FileSpreadsheet size={24} aria-hidden="true" />
            <strong>{uploadFile ? uploadFile.name : "Arrastra CSV o haz clic para elegir"}</strong>
            <span>CSV delimitado por <code>;</code>, con validación previa y polling de job.</span>
            {uploadFile ? <small>{formatFileSize(uploadFile.size)}</small> : null}
          </label>

          <section className={`upload-workflow upload-workflow--${uploadFlowStage}`} aria-label="Progreso">
            <div className="upload-workflow__header">
              <div>
                <span className="workspace-mode__label">Flujo</span>
                <strong>{uploadFlowHeadline}</strong>
                <p>Mutaciones permitidas: validar y procesar CSV staged.</p>
              </div>
              <Badge className={`upload-console__status upload-console__status--${uploadFlowTone}`}>
                {uploadFlowBusy ? "En curso" : uploadFlowStage === "success" ? "Listo" : "Preparado"}
              </Badge>
            </div>
            <ol className="upload-workflow__steps">
              {uploadWorkflowSteps.map((step) => (
                <li key={step.key} className={`upload-workflow__step upload-workflow__step--${step.state}`}>
                  <span className="upload-workflow__step-marker" aria-hidden="true" />
                  <div className="upload-workflow__step-body">
                    <div className="upload-workflow__step-copy">
                      <strong>{step.label}</strong>
                      <span>{step.summary}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="upload-console" aria-label="Consola">
            <div className="upload-console__header">
              <span className="upload-console__title">
                <Terminal size={15} aria-hidden="true" />
                Consola de ingesta
              </span>
              <Badge className={`upload-console__status upload-console__status--${uploadConsoleStatus.tone}`}>
                {uploadConsoleStatus.label}
              </Badge>
            </div>
            <ol className="upload-console__lines">
              {uploadConsoleEntries.map((line, index) => (
                <li key={`${index}-${line.level}`} className={`upload-console__line upload-console__line--${line.level}`}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <code>{line.text}</code>
                </li>
              ))}
            </ol>
          </section>

          {uploadJobState.status === "running" && uploadJobProgress ? (
            <div className="upload-progress upload-progress--processing" role="status" aria-busy="true">
              <RefreshCw size={16} aria-hidden="true" className="upload-progress__spinner" />
              <div className="upload-progress__body">
                <div className="upload-progress__meta">
                  <div>
                    <strong>{uploadJobProgress.label}</strong>
                    <span>{uploadJobProgress.detail}</span>
                  </div>
                  <Badge>{`${uploadJobProgress.percent}%`}</Badge>
                </div>
              </div>
            </div>
          ) : null}

          {uploadJobState.status === "success" ? (
            <div className="upload-banner upload-banner--success" role="status">
              <CheckCircle2 size={16} aria-hidden="true" />
              <div>
                <strong>Carga completada</strong>
                <span>{`${formatCount(uploadJobState.data.telemetry.processed_rows)} filas procesadas`}</span>
              </div>
            </div>
          ) : null}

          {uploadPreflightState.status === "error" || uploadJobState.status === "error" ? (
            <div className="upload-banner upload-banner--warning" role="status">
              <CircleAlert size={16} aria-hidden="true" />
              <div>
                <strong>Error en flujo</strong>
                <span>
                  {uploadPreflightState.status === "error"
                    ? uploadPreflightState.message
                    : uploadJobState.status === "error"
                      ? uploadJobState.message
                      : "Sin dato"}
                </span>
              </div>
            </div>
          ) : null}
        </div>
        <footer className="upload-sheet__actions">
          <Button
            variant="ghost"
            onClick={() => {
              setUploadDatasetType("");
              setUploadFile(null);
              setIsUploadDragActive(false);
              resetUploadProgress();
              setUploadConsoleEntries([UPLOAD_CONSOLE_SEED]);
            }}
          >
            Limpiar
          </Button>
          <Button onClick={handleStartPreflight} disabled={!uploadCanValidate || uploadFlowBusy}>
            Validar archivo
          </Button>
          <Button variant="primary" onClick={handleStartProcessing} disabled={!uploadCanProcess}>
            Cargar archivo
          </Button>
        </footer>
      </Panel>

      <Panel className="ingestion-panel">
        <h2>Diagnóstico API</h2>
        <p>Datos desde api_source_request (lectura de tablas).</p>
        <section className="ingestion-grid ingestion-grid--kpi">
          {API_DIAGNOSTICS_FIELDS.map((field) => {
            const label = API_DIAGNOSTICS_KPI_LABELS[field];
            const value = formatApiDiagnosticsValue(field, apiDiagnostics);
            const isUnavailable = !apiDiagnostics || apiDiagnostics[field] === null || apiDiagnostics[field] === undefined;
            return (
              <KpiCard
                key={field}
                label={label}
                value={value}
                helper={`api_source_request.${field}`}
                availability={isUnavailable ? "not_reported_by_source" : "available"}
              />
            );
          })}
        </section>
      </Panel>

      <Panel className="ingestion-panel">
        <h2>Logs y monitoreo</h2>
        <p>Log stream, errores activos y exportación desde pipeline_runs + data_quality_issues.</p>
        <section className="ingestion-grid ingestion-grid--panels">
          {LOGS_MONITORING_ROWS.map((row) => {
            const { value, isUnavailable } = formatLogsMonitoringValue(row.key, logsMonitoringData);
            return (
              <article key={row.key} className="ingestion-status-row">
                <span className="ingestion-status-row__label">{row.label}</span>
                <span className={isUnavailable ? "ingestion-status-row__value ingestion-status-row__value--unavailable" : "ingestion-status-row__value"}>
                  {value}
                </span>
              </article>
            );
          })}
        </section>
      </Panel>

      <Panel className="ingestion-panel">
        <h2>Inspección de payload y log</h2>
        <p>Vista read-only de payload/log desde api_source_payload. Sin replay/reproceso.</p>
        <article className="ingestion-status-row">
          <span className="ingestion-status-row__label">Visor de payload</span>
          <span className="ingestion-status-row__value ingestion-status-row__value--unavailable">
            {formatPayloadLogValue(payloadLogData).value}
          </span>
        </article>
        <section className="ingestion-status-actions">
          {PAYLOAD_LOG_DISALLOWED_ACTIONS.map((label) => (
            <span key={label} className="ingestion-status-row__value ingestion-status-row__value--unavailable">
              {`${label}: Sin dato`}
            </span>
          ))}
        </section>
      </Panel>

      <Panel className="ingestion-panel">
        <h2>Incidencias</h2>
        <p>DataQualityIssue con ventana de tiempo definida.</p>
        <article className="ingestion-status-row">
          <span className="ingestion-status-row__label">Incidencias activas</span>
          <span className="ingestion-status-row__value ingestion-status-row__value--unavailable">
            {formatIncidenciasValue(incidenciasData).value}
          </span>
        </article>
      </Panel>

      <Panel className="ingestion-panel">
        <h2>Notas operativas</h2>
        <p>Campo operator_notes en pipeline_runs.</p>
        <article className="ingestion-status-row">
          <span className="ingestion-status-row__label">Notas por run</span>
          <span className="ingestion-status-row__value ingestion-status-row__value--unavailable">
            {OPERATOR_NOTES_UNAVAILABLE_LABEL}
          </span>
        </article>
      </Panel>

      <Panel className="ingestion-panel">
        <h2>Historial de runs</h2>
        <p>{runsState.status === "success" ? runWindowLabel(25, runs) : "Sin historial disponible."}</p>
        {runsState.status === "success" ? (
          <TableWrap>
            <Table aria-label="Historial de runs">
              <thead>
                <tr>
                  <th scope="col">Run ID</th>
                  <th scope="col">Dataset</th>
                  <th scope="col">Estado</th>
                  <th scope="col">Inicio</th>
                  <th scope="col">Fin</th>
                  <th scope="col">Archivo fuente</th>
                </tr>
              </thead>
              <tbody>
                {runs.map((run) => {
                  const sourceFile = run.source_file_id ? fileById.get(run.source_file_id) : null;
                  const isExpanded = expandedRunId === run.id;
                  const runDetail = runDetails[run.id];
                  const sourceFileDetail =
                    run.source_file_id ? fileDetails[run.source_file_id] : undefined;

                  return (
                    <Fragment key={run.id}>
                      <tr key={run.id}>
                        <td>
                          <button type="button" className="ui-table-row-button" onClick={() => void handleToggleRun(run)}>
                            {run.id.slice(0, 8)}
                          </button>
                        </td>
                        <td>{formatDatasetTypeLabel(run.dataset_type as ManualUploadDatasetType)}</td>
                        <td><span className={statusTone(run.status)}>{run.status}</span></td>
                        <td>{formatDate(run.started_at)}</td>
                        <td>{formatDate(run.finished_at)}</td>
                        <td>{sourceFile ? sourceFile.file_name : "Sin dato"}</td>
                      </tr>
                      {isExpanded ? (
                        <tr key={`${run.id}-expanded`} className="ui-table-expanded-row">
                          <td colSpan={6}>
                            <div className="table-evidence-panel">
                              <div className="table-evidence-panel__summary">
                                <div className="table-evidence-panel__fact">
                                  <span className="evidence-label">run_id</span>
                                  <strong>{run.id}</strong>
                                </div>
                                <div className="table-evidence-panel__fact">
                                  <span className="evidence-label">run_key</span>
                                  <strong>{run.run_key ?? "Sin dato"}</strong>
                                </div>
                                <div className="table-evidence-panel__fact">
                                  <span className="evidence-label">Estado terminal</span>
                                  <strong>{run.status}</strong>
                                </div>
                                <div className="table-evidence-panel__fact">
                                  <span className="evidence-label">file_hash</span>
                                  <strong>{sourceFileDetail?.file_hash_sha256 ?? "Sin dato"}</strong>
                                </div>
                                <div className="table-evidence-panel__fact">
                                  <span className="evidence-label">source metadata</span>
                                  <strong>
                                    {sourceFileDetail?.source_meta
                                      ? JSON.stringify(sourceFileDetail.source_meta)
                                      : "Sin dato"}
                                  </strong>
                                </div>
                                <div className="table-evidence-panel__fact">
                                  <span className="evidence-label">error_summary</span>
                                  <strong>{runDetail?.error_summary ?? "Sin dato"}</strong>
                                </div>
                              </div>
                              <div className="evidence-groups">
                                <article className="evidence-group">
                                  <span className="evidence-label">Steps</span>
                                  <strong>Sin dato</strong>
                                  <small>Requiere endpoint de steps de run.</small>
                                </article>
                                <article className="evidence-group">
                                  <span className="evidence-label">Batches</span>
                                  <strong>Sin dato</strong>
                                  <small>Requiere endpoint de ingestion batches por run.</small>
                                </article>
                                <article className="evidence-group">
                                  <span className="evidence-label">Lineage</span>
                                  <strong>{run.source_file_id ?? "Sin dato"}</strong>
                                  <small>Traza run hacia source_file cuando está disponible.</small>
                                </article>
                              </div>
                            </div>
                          </td>
                        </tr>
                      ) : null}
                    </Fragment>
                  );
                })}
              </tbody>
            </Table>
          </TableWrap>
        ) : (
          <NoDataState title="Historial no disponible" description="No se pudo cargar /runs." />
        )}
      </Panel>

      <Panel className="ingestion-panel">
        <h2>Resumen de datasets</h2>
        {summaryState.status === "success" ? (
          <>
            <p>{`Snapshot: ${summaryState.data.summary_meta.snapshot_id}`}</p>
            <p>{`Raw rows: ${formatCount(totalRawRows)}`}</p>
            <p>{`Estado snapshot: ${summaryState.data.summary_meta.snapshot_status}`}</p>
          </>
        ) : (
          <NoDataState title="Summary no disponible" description="GET /datasets/summary no respondió." />
        )}
      </Panel>
    </main>
  );
}
