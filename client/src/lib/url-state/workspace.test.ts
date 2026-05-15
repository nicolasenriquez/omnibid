import { describe, expect, it } from "vitest";

import {
  WORKSPACE_DEFAULTS,
  parseWorkspaceQueryState,
  patchWorkspaceQuery,
  toFilters,
} from "@/src/lib/url-state/workspace";

describe("workspace url state baseline", () => {
  it("parses valid query params for /licitaciones state", () => {
    const params = new URLSearchParams(
      [
        "mode=historicas",
        "tab=radar",
        "selected=N-100",
        "status=publicada",
        "stage=awarded",
        "region=Metropolitana",
        "category=Servicios",
        "publication_from=2026-05-01",
        "publication_to=2026-05-31",
        "close_from=2026-06-01",
        "close_to=2026-06-30",
        "min_amount=10000",
        "max_amount=999999",
        "procurement_type=public",
        "source_view=publicadas",
        "less_than_100_utm=true",
        "page=3",
        "page_size=40",
        "sort_by=publication_date",
        "sort_order=asc",
      ].join("&"),
    );

    const state = parseWorkspaceQueryState(params);

    expect(state.mode).toBe("historicas");
    expect(state.tab).toBe("radar");
    expect(state.selectedNoticeId).toBe("N-100");
    expect(state.stage).toBe("awarded");
    expect(state.procurementType).toBe("public");
    expect(state.sourceView).toBe("publicadas");
    expect(state.lessThan100Utm).toBe(true);
    expect(state.page).toBe(3);
    expect(state.pageSize).toBe(40);
    expect(state.sortBy).toBe("publication_date");
    expect(state.sortOrder).toBe("asc");
  });

  it("falls back to defaults for invalid query params", () => {
    const params = new URLSearchParams(
      "mode=bad&tab=bad&stage=bad&procurement_type=bad&source_view=bad&page=0&page_size=-4&sort_by=bad&sort_order=bad",
    );

    const state = parseWorkspaceQueryState(params);

    expect(state.mode).toBe(WORKSPACE_DEFAULTS.mode);
    expect(state.tab).toBe(WORKSPACE_DEFAULTS.tab);
    expect(state.stage).toBe("");
    expect(state.procurementType).toBe("");
    expect(state.sourceView).toBe("");
    expect(state.page).toBe(WORKSPACE_DEFAULTS.page);
    expect(state.pageSize).toBe(WORKSPACE_DEFAULTS.pageSize);
    expect(state.sortBy).toBe(WORKSPACE_DEFAULTS.sortBy);
    expect(state.sortOrder).toBe(WORKSPACE_DEFAULTS.sortOrder);
  });

  it("patches query and drops default values", () => {
    const current = new URLSearchParams(
      "tab=radar&page=5&page_size=40&sort_by=publication_date&sort_order=asc&source_view=publicadas&selected=N-44",
    );

    const patched = patchWorkspaceQuery("/licitaciones", current, {
      tab: WORKSPACE_DEFAULTS.tab,
      page: WORKSPACE_DEFAULTS.page,
      pageSize: WORKSPACE_DEFAULTS.pageSize,
      sortBy: WORKSPACE_DEFAULTS.sortBy,
      sortOrder: WORKSPACE_DEFAULTS.sortOrder,
      sourceView: "",
      selectedNoticeId: null,
    });

    expect(patched).toBe("/licitaciones");
  });

  it("maps parsed state into API filters without fake values", () => {
    const params = new URLSearchParams(
      "min_amount=5000&max_amount=15000&stage=open&page=2&page_size=30&sort_by=estimated_amount&sort_order=desc",
    );
    const state = parseWorkspaceQueryState(params);
    const filters = toFilters(state);

    expect(filters.minAmount).toBe(5000);
    expect(filters.maxAmount).toBe(15000);
    expect(filters.stage).toBe("open");
    expect(filters.page).toBe(2);
    expect(filters.pageSize).toBe(30);
    expect(filters.sortBy).toBe("estimated_amount");
    expect(filters.sortOrder).toBe("desc");
    expect(filters.officialStatus).toBeUndefined();
  });
});
