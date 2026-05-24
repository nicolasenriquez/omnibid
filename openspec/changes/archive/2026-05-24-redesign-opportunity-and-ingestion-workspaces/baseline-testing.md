# Phase 0 Baseline Testing

This file defines the baseline test surface required before Phase 1-7 implementation.

## Goal

Lock current `/licitaciones` behavior and upload API flow so redesign work can be validated against a known baseline.

## Baseline coverage added

1. URL/view-state baseline
- File: `client/src/lib/url-state/workspace.test.ts`
- Covers:
  - parse of valid workspace query params
  - fallback behavior for invalid query params
  - patch behavior for adding/removing workspace params
  - filter conversion from query state

2. Summary/watchlist/view-model baseline
- File: `client/src/features/opportunity-workspace/workspace-view-model.test.ts`
- Covers:
  - API-backed summary metric baseline keys
  - fallback metric configuration shape
  - stable watchlist localStorage key
  - dedupe behavior by `noticeId`
  - search reset behavior when chip patch clears query

3. Manual CSV upload API flow baseline
- File: `client/src/lib/api/manual-uploads.test.ts`
- Covers:
  - preflight endpoint and multipart payload shape
  - process endpoint path encoding
  - job polling endpoint path encoding

## Harness status

Current Vitest config is `environment: "node"` with `include: ["src/**/*.test.ts"]`.

Implication:
- Route-level React rendering assertions for `/licitaciones` are not yet in scope of this baseline.
- Baseline is contract/state/API focused and intentionally avoids introducing new UI test infra in Phase 0.

Follow-up when Phase 1 starts:
- Evaluate adding a dedicated UI test harness for component rendering assertions if needed by implementation risk.
