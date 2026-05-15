import type { OpportunityAvailability } from "@/src/types/opportunities";

export type UiDataState = "ready" | "loading" | "empty" | "error" | "unavailable";

export const AVAILABILITY_LABELS: Record<"unavailable" | "partial", string> = {
  unavailable: "Sin dato",
  partial: "Cobertura parcial",
};

export const SOURCE_BACKED_AVAILABILITY_STATES: OpportunityAvailability[] = [
  "available",
  "not_yet_public",
  "not_applicable",
  "pending_detail",
  "not_reported_by_source",
  "pipeline_missing",
];

export function uiStateTone(state: UiDataState): OpportunityAvailability {
  switch (state) {
    case "ready":
      return "available";
    case "loading":
      return "pending_detail";
    case "empty":
      return "not_applicable";
    case "error":
      return "pipeline_missing";
    case "unavailable":
      return "not_reported_by_source";
    default:
      return "not_reported_by_source";
  }
}
