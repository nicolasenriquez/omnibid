import { afterEach, describe, expect, it, vi } from "vitest";

import {
  fetchDatasetsSummary,
  fetchFiles,
  fetchRunDetail,
  fetchRuns,
  fetchSourceFileDetail,
} from "@/src/lib/api/operations";
import { requestJson } from "@/src/lib/api/http";

vi.mock("@/src/lib/api/http", () => ({
  requestJson: vi.fn(),
}));

const requestJsonMock = vi.mocked(requestJson);

describe("operations API client", () => {
  afterEach(() => {
    requestJsonMock.mockReset();
  });

  it("fetches runs with bounded limit", async () => {
    requestJsonMock.mockResolvedValue([]);

    await fetchRuns(25);

    expect(requestJsonMock).toHaveBeenCalledWith("/runs", {
      query: { limit: 25 },
      signal: undefined,
    });
  });

  it("fetches run detail with encoded id", async () => {
    requestJsonMock.mockResolvedValue({});

    await fetchRunDetail("run id/1");

    expect(requestJsonMock).toHaveBeenCalledWith("/runs/run%20id%2F1", { signal: undefined });
  });

  it("fetches files with bounded limit", async () => {
    requestJsonMock.mockResolvedValue([]);

    await fetchFiles(40);

    expect(requestJsonMock).toHaveBeenCalledWith("/files", {
      query: { limit: 40 },
      signal: undefined,
    });
  });

  it("fetches file detail with encoded id", async () => {
    requestJsonMock.mockResolvedValue({});

    await fetchSourceFileDetail("file id/2");

    expect(requestJsonMock).toHaveBeenCalledWith("/files/file%20id%2F2", { signal: undefined });
  });

  it("fetches datasets summary from operations endpoint", async () => {
    requestJsonMock.mockResolvedValue({});

    await fetchDatasetsSummary();

    expect(requestJsonMock).toHaveBeenCalledWith("/datasets/summary", { signal: undefined });
  });
});
