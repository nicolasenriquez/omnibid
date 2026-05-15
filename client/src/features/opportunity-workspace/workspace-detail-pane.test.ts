import { describe, expect, it } from "vitest";

import {
  DETAIL_UNAVAILABLE_EVIDENCE,
  DETAIL_UNAVAILABLE_EVIDENCE_MESSAGE,
} from "@/src/features/opportunity-workspace/workspace-detail-pane";

describe("workspace detail evidence contract", () => {
  it("keeps documents, bases and anexos as explicit unavailable states", () => {
    expect(DETAIL_UNAVAILABLE_EVIDENCE).toEqual([
      { key: "documents", label: "Documentos", value: DETAIL_UNAVAILABLE_EVIDENCE_MESSAGE },
      { key: "bases", label: "Bases", value: DETAIL_UNAVAILABLE_EVIDENCE_MESSAGE },
      { key: "anexos", label: "Anexos", value: DETAIL_UNAVAILABLE_EVIDENCE_MESSAGE },
    ]);
  });
});
