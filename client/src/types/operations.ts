import type { ManualUploadDatasetType } from "@/src/types/manual-uploads";

export type PipelineRunSummary = {
  id: string;
  run_key: string;
  dataset_type: ManualUploadDatasetType | string;
  status: string;
  started_at: string | null;
  finished_at: string | null;
  source_file_id: string | null;
};

export type PipelineRunDetail = PipelineRunSummary & {
  error_summary: string | null;
};

export type SourceFileSummary = {
  id: string;
  dataset_type: ManualUploadDatasetType | string;
  file_name: string;
  file_path: string;
  file_hash_sha256: string;
  status: string;
  registered_at: string | null;
  file_size_bytes: number | null;
};

export type SourceFileDetail = Omit<SourceFileSummary, "file_size_bytes"> & {
  source_meta: Record<string, unknown> | null;
};

export type ApiDiagnosticsData = {
  apiCallCount: number | null;
  lastHttpStatus: number | null;
  rateLimitDay: string | null;
};

export type LogsMonitoringData = {
  logStreamAvailable: boolean;
  activeErrorsCount: number | null;
  activeErrorsWindowLabel: string | null;
  exportLogsAvailable: boolean;
  workerAvailable: boolean;
  queueCount: number | null;
};

export type PayloadLogData = {
  payloadViewAvailable: boolean;
};

export type IncidenciasData = {
  incidentCount: number | null;
  incidentWindowLabel: string | null;
};

export type DatasetSummaryResponse = {
  source_files: number;
  raw_rows: Record<string, number>;
  normalized_rows: Record<string, number>;
  summary_meta: {
    mode: "cached" | "fresh";
    is_cached: boolean;
    generated_at: string;
    max_age_seconds: number;
    strategy: string;
    precomputed_summary_storage: string;
    snapshot_id: string;
    snapshot_status: string;
    snapshot_refresh_mode: string;
    snapshot_age_seconds: number;
    is_stale: boolean;
    refresh_status: string;
    refresh_error?: string;
  };
};
