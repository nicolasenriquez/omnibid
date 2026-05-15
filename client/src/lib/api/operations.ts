import { requestJson } from "@/src/lib/api/http";
import type {
  ApiDiagnosticsData,
  DatasetSummaryResponse,
  PipelineRunDetail,
  PipelineRunSummary,
  SourceFileDetail,
  SourceFileSummary,
} from "@/src/types/operations";

export async function fetchRuns(limit = 25, signal?: AbortSignal): Promise<PipelineRunSummary[]> {
  return requestJson<PipelineRunSummary[]>("/runs", { query: { limit }, signal });
}

export async function fetchRunDetail(
  runId: string,
  signal?: AbortSignal,
): Promise<PipelineRunDetail> {
  return requestJson<PipelineRunDetail>(`/runs/${encodeURIComponent(runId)}`, { signal });
}

export async function fetchFiles(limit = 25, signal?: AbortSignal): Promise<SourceFileSummary[]> {
  return requestJson<SourceFileSummary[]>("/files", { query: { limit }, signal });
}

export async function fetchSourceFileDetail(
  sourceFileId: string,
  signal?: AbortSignal,
): Promise<SourceFileDetail> {
  return requestJson<SourceFileDetail>(`/files/${encodeURIComponent(sourceFileId)}`, { signal });
}

export async function fetchDatasetsSummary(
  signal?: AbortSignal,
): Promise<DatasetSummaryResponse> {
  return requestJson<DatasetSummaryResponse>("/datasets/summary", { signal });
}

export async function fetchApiSourceRequestsSummary(
  signal?: AbortSignal,
): Promise<ApiDiagnosticsData> {
  return requestJson<ApiDiagnosticsData>("/api-source-requests-summary", { signal });
}
