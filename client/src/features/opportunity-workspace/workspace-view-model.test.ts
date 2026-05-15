import { describe, expect, it } from "vitest";

import {
  FOLLOW_UP_LOCAL_COPY,
  REVIEW_VIEW_OPTIONS,
  COVERAGE_ACTIVE_CHIP_LABEL,
  buildDeterministicAlertChips,
  buildPrioritizationBuckets,
  HEADER_METRIC_FALLBACKS,
  mergeWorkspaceItems,
  PRIMARY_METRIC_KEYS,
  TAB_OPTIONS,
  WATCHLIST_STORAGE_KEY,
  getActiveFilterChips,
  shouldResetWorkspaceSearchOnChipPatch,
  uniqueByNoticeId,
} from "@/src/features/opportunity-workspace/workspace-view-model";
import { WORKSPACE_DEFAULTS } from "@/src/lib/url-state/workspace";
import type { OpportunityListItem, OpportunityWorkspaceQueryState } from "@/src/types/opportunities";

function makeItem(noticeId: string, title: string): OpportunityListItem {
  return {
    noticeId,
    externalNoticeCode: `EXT-${noticeId}`,
    title,
    officialStatus: "Publicada",
    tipo: "Licitacion Publica",
    tipoConvocatoria: null,
    visibilidadMonto: "Visible",
    derivedStage: "open",
    buyerName: "Municipalidad",
    buyerRegion: "Región Metropolitana de Santiago",
    buyerCommune: "Santiago",
    primaryCategory: "Servicios",
    complaintCount: 0,
    estimatedAmount: 1000,
    currencyCode: "CLP",
    publicationDate: "2026-05-01",
    closeDate: "2026-05-20",
    daysRemaining: 5,
    lineCount: 1,
    bidCount: 2,
    supplierCount: 2,
    purchaseOrderCount: 0,
  };
}

describe("workspace view-model baseline", () => {
  it("keeps API-backed summary metric keys stable", () => {
    expect(Array.from(PRIMARY_METRIC_KEYS)).toEqual([
      "total_opportunities",
      "open",
      "closing_soon",
      "closed",
      "awarded",
      "revoked_or_suspended",
    ]);

    expect(PRIMARY_METRIC_KEYS.has("new_today")).toBe(false);
    expect(PRIMARY_METRIC_KEYS.has("alerts_active")).toBe(false);
  });

  it("keeps fallback metrics aligned with summary endpoint semantics", () => {
    const fallbackKeys = HEADER_METRIC_FALLBACKS.map((metric) => metric.key);
    expect(fallbackKeys).toEqual([
      "open",
      "closing_soon",
      "awarded",
      "total_estimated_amount",
    ]);
  });

  it("uses a stable local watchlist key", () => {
    expect(WATCHLIST_STORAGE_KEY).toBe("opportunity-workspace.watchlist.v1");
  });

  it("deduplicates opportunities by notice id preserving first appearance", () => {
    const deduped = uniqueByNoticeId([
      makeItem("N-1", "Primera"),
      makeItem("N-2", "Segunda"),
      makeItem("N-1", "Primera-duplicada"),
    ]);

    expect(deduped).toHaveLength(2);
    expect(deduped[0]?.title).toBe("Primera");
    expect(deduped[1]?.title).toBe("Segunda");
  });

  it("resets search only when chip patch clears q", () => {
    expect(shouldResetWorkspaceSearchOnChipPatch({ q: "" })).toBe(true);
    expect(shouldResetWorkspaceSearchOnChipPatch({ stage: "open" })).toBe(false);
  });

  it("keeps tab options aligned with Lista + Tabla labels", () => {
    expect(TAB_OPTIONS).toEqual([
      { id: "explorer", label: "Lista" },
      { id: "radar", label: "Tabla" },
    ]);
  });

  it("exposes source coverage as an explicit active chip label", () => {
    const state: OpportunityWorkspaceQueryState = {
      ...WORKSPACE_DEFAULTS,
      sourceView: "publicadas",
    };

    const labels = getActiveFilterChips(state).map((chip) => chip.label);
    expect(labels).toContain(COVERAGE_ACTIVE_CHIP_LABEL);
  });

  it("merges paged items into one shared dataset for Lista and Tabla", () => {
    const pageOne = mergeWorkspaceItems({
      currentItems: [],
      incomingItems: [makeItem("N-1", "Primera"), makeItem("N-2", "Segunda")],
      page: 1,
      scopeChanged: true,
    });
    const pageTwo = mergeWorkspaceItems({
      currentItems: pageOne,
      incomingItems: [makeItem("N-3", "Tercera"), makeItem("N-2", "Segunda-duplicada")],
      page: 2,
      scopeChanged: false,
    });

    expect(pageTwo.map((item) => item.noticeId)).toEqual(["N-1", "N-2", "N-3"]);
  });

  it("defines review views including Priorización and Seguimiento", () => {
    expect(REVIEW_VIEW_OPTIONS.map((option) => option.label)).toEqual([
      "Lista",
      "Tabla",
      "Priorización",
      "Seguimiento",
    ]);
  });

  it("builds deterministic priority buckets without scores", () => {
    const today = makeItem("N-10", "Revisar hoy");
    today.daysRemaining = 1;
    today.estimatedAmount = 50000;
    today.officialStatus = "Publicada";

    const thisWeek = makeItem("N-20", "Semana");
    thisWeek.daysRemaining = 6;
    thisWeek.estimatedAmount = 10000;
    thisWeek.officialStatus = "Publicada";

    const open = makeItem("N-30", "Abierta");
    open.daysRemaining = 12;
    open.estimatedAmount = 2500;
    open.officialStatus = "Publicada";

    const radar = makeItem("N-40", "Seguimiento");
    radar.daysRemaining = null;
    radar.estimatedAmount = null;
    radar.officialStatus = null;

    const buckets = buildPrioritizationBuckets([today, thisWeek, open, radar], ["N-40"]);

    expect(buckets.reviewToday.items.map((entry) => entry.item.noticeId)).toEqual(["N-10"]);
    expect(buckets.closeThisWeek.items.map((entry) => entry.item.noticeId)).toEqual(["N-20"]);
    expect(buckets.openWithDeadline.items.map((entry) => entry.item.noticeId)).toEqual(["N-30"]);
    expect(buckets.inFollowUp.items.map((entry) => entry.item.noticeId)).toEqual(["N-40"]);
    expect(buckets.inFollowUp.partialCount).toBe(1);
    expect(JSON.stringify(buckets)).not.toContain("score");
  });

  it("emits only deterministic alert chips", () => {
    const flagged = makeItem("N-55", "Alertas");
    flagged.daysRemaining = 2;
    flagged.complaintCount = 3;
    flagged.hiddenBudgetFlag = true;
    flagged.multipleStagesFlag = true;

    const chips = buildDeterministicAlertChips(flagged);
    expect(chips.map((chip) => chip.key)).toEqual([
      "closing_soon",
      "complaints_active",
      "multiple_stages_flag",
      "hidden_budget_flag",
    ]);
  });

  it("keeps follow-up copy explicit as local session", () => {
    expect(FOLLOW_UP_LOCAL_COPY).toContain("Seguimiento local");
    expect(FOLLOW_UP_LOCAL_COPY).toContain("no persistido");
  });
});
