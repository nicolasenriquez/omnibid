import { describe, expect, it } from "vitest";

import {
  AVAILABILITY_LABELS,
  SOURCE_BACKED_AVAILABILITY_STATES,
  type UiDataState,
  uiStateTone,
} from "@/src/components/ui/state-contract";

describe("ui state contract", () => {
  it("uses explicit spanish availability labels", () => {
    expect(AVAILABILITY_LABELS.unavailable).toBe("Sin dato");
    expect(AVAILABILITY_LABELS.partial).toBe("Cobertura parcial");
  });

  it("keeps source-backed states explicit", () => {
    expect(SOURCE_BACKED_AVAILABILITY_STATES).toEqual([
      "available",
      "not_yet_public",
      "not_applicable",
      "pending_detail",
      "not_reported_by_source",
      "pipeline_missing",
    ]);
  });

  it("maps ui data states into stable tones", () => {
    const states: UiDataState[] = ["ready", "loading", "empty", "error", "unavailable"];
    const tones = states.map((state) => uiStateTone(state));

    expect(tones).toEqual([
      "available",
      "pending_detail",
      "not_applicable",
      "pipeline_missing",
      "not_reported_by_source",
    ]);
  });
});
