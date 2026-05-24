## Why

The repo already has the data contracts, read-only workspace flows, and operational ingestion surfaces needed for the product. What the new handoff adds is a clearer visual north star: a denser, more intentional UI that makes `/licitaciones` and `/ingesta` feel like a serious procurement workspace instead of a generic dashboard.

This change is a frontend-only implementation slice. It keeps the current contracts and semantics intact while aligning the shell, workspace, and ingestion center with the redesign handoff.

## What Changes

- Rework the shared app shell to match the redesign direction:
  - compact, technical sidebar
  - stronger header hierarchy
  - clearer navigation emphasis
  - shared density and spacing language
- Recompose `/licitaciones` into the north-star workspace shape using the existing data:
  - scan-first `Lista`
  - dense `Tabla`
  - deterministic `Priorización`
  - local `Seguimiento`
  - evidence-first detail drawer
  - filters, badges, and empty/loading/error states that read cleanly at high density
- Recompose `/ingesta` into a dedicated operational surface using the existing data:
  - overview
  - CSV upload
  - API diagnostics
  - logs and monitoring
  - history and reproducibility
- Align shared UI primitives, tokens, and motion with the handoff so the same language carries across both surfaces.
- Preserve the current routes, read-only posture, and explicit unavailable states.

## Scope

Primary surfaces:
- `client/app/licitaciones/`
- `client/app/ingesta/`
- `client/src/features/opportunity-workspace/`
- `client/src/features/ingestion-center/`
- `client/src/components/app-shell.tsx`
- `client/src/components/app-shell-config.ts`
- `client/src/styles/tokens.css`
- `client/src/styles/workspace.css`

Supporting files if needed:
- `client/src/components/ui/`
- route-state, formatting, and presentation helpers used only by the redesigned surfaces
- `client/src/lib/url-state/` if the workspace and ingestion presentation need small route-state refinements
- `client/src/lib/formatters/` if shared labels or timestamps need normalization
- docs updates that explain the visual contract for this slice only

Out of scope:
- backend/API changes
- schema changes or migrations
- new data availability work
- predictive scoring or recommendations
- new operational controls such as replay, reprocess, retry, scheduling, or endpoint creation
- new product modules not present in the handoff
- invented navigation items or module labels that the handoff does not permit
- changing the business meaning of `Lista`, `Tabla`, `Priorización`, or `Seguimiento`

## Non-Goals

- No new source-backed metrics.
- No new write workflows.
- No redesign of the domain model.
- No expansion into unrelated procurement modules.
- No broad mobile-first rewrite in this slice.
- No terminology churn without an explicit mapping to existing product labels.

## Handoff Constraints

- Evidence before opinion: the UI must show source-backed facts before any interpretation.
- State taxonomy must stay explicit: official state and derived stage are separate concepts.
- Table remains the center of analysis; Radar local remains a local follow-up concept, not a CRM or workflow system.
- The menu must stay minimal and only represent surfaces the product already supports or is explicitly adding now.
- Density is allowed, clutter is not: controls should be grouped, legible, and progressively disclosed.
- Desktop-first remains the design target for this slice.

## Principles

- Evidence first: the UI should make the source-backed facts obvious.
- Read-only first: unavailable or local-only actions stay visibly limited.
- Shared system first: reuse shell, tokens, and primitives instead of inventing one-off page styles.
- Spanish first: user-facing labels stay in procurement language.
- Dense but legible: the UI should feel tighter and more premium, not busier.

## Acceptance Criteria

- The redesign preserves the current read contracts and stays frontend-only.
- `/licitaciones` and `/ingesta` retain their current product roles and do not gain invented modules.
- Official state and derived stage are visually distinct wherever they appear.
- Empty, loading, error, and unavailable states are explicit and source-backed.
- The design language is consistent across shell, workspace, and ingestion surfaces.
- The proposal can be executed without introducing backend/API/schema changes.
- The visual contract is documented well enough that a new contributor can implement it without guessing product intent.

## Capabilities

### New Capabilities

- `ui-shell-redesign`: shared shell, navigation, spacing, color, typography, and motion treatment for the redesign.
- `opportunity-workspace-visual-redesign`: scan-first, evidence-first rendering for `/licitaciones` using the existing workspace data and behavior.
- `ingestion-center-visual-redesign`: technical but legible rendering for `/ingesta` using the existing operational data and behavior.

### Modified Capabilities

- `opportunity-workspace`: keeps the current read contracts and view semantics, but updates the visual composition and hierarchy.
- `ingestion-center`: keeps the current operational flow, but updates the visual composition and hierarchy.
- `app-shell`: becomes the shared visual frame for both surfaces.

## Impact

- `client/app/licitaciones/`
- `client/app/ingesta/`
- `client/src/components/app-shell.tsx`
- `client/src/components/app-shell-config.ts`
- `client/src/components/ui/`
- `client/src/features/opportunity-workspace/`
- `client/src/features/ingestion-center/`
- `client/src/styles/tokens.css`
- `client/src/styles/workspace.css`
- `client/src/lib/formatters/`
- `client/src/lib/url-state/` if the presentation layer needs small route-state refinements
- `docs/`
- `client/screenshots/README.md`
