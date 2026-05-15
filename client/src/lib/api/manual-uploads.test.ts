import { afterEach, describe, expect, it, vi } from "vitest";

import {
  fetchManualCsvUploadJob,
  preflightManualCsvUpload,
  processManualCsvUpload,
} from "@/src/lib/api/manual-uploads";
import { requestJson } from "@/src/lib/api/http";

vi.mock("@/src/lib/api/http", () => ({
  requestJson: vi.fn(),
}));

const requestJsonMock = vi.mocked(requestJson);

describe("manual upload API baseline", () => {
  afterEach(() => {
    requestJsonMock.mockReset();
  });

  it("calls preflight endpoint with multipart payload", async () => {
    requestJsonMock.mockResolvedValue({ ok: true });
    const file = new File(["codigo_externo\n123"], "licitaciones.csv", {
      type: "text/csv",
    });

    await preflightManualCsvUpload(file, "licitacion");

    expect(requestJsonMock).toHaveBeenCalledTimes(1);
    const [path, options] = requestJsonMock.mock.calls[0] ?? [];
    expect(path).toBe("/uploads/procurement-csv/preflight");
    expect(options?.method).toBe("POST");
    expect(options?.body).toBeInstanceOf(FormData);
    const formData = options?.body as FormData;
    expect(formData.get("dataset_type")).toBe("licitacion");
    expect(formData.get("file")).toBeInstanceOf(File);
  });

  it("calls process endpoint with encoded token", async () => {
    requestJsonMock.mockResolvedValue({ ok: true });

    await processManualCsvUpload("file token/with spaces");

    expect(requestJsonMock).toHaveBeenCalledWith(
      "/uploads/procurement-csv/file%20token%2Fwith%20spaces/process",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("calls job polling endpoint with encoded id", async () => {
    requestJsonMock.mockResolvedValue({ ok: true });

    await fetchManualCsvUploadJob("job id/1");

    expect(requestJsonMock).toHaveBeenCalledWith(
      "/uploads/procurement-csv/jobs/job%20id%2F1",
      expect.any(Object),
    );
  });
});
