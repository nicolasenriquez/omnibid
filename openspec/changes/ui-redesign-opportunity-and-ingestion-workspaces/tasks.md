## Phase 0 — Baseline and visual contract

- [ ] 0.1 Reconfirm the current `/licitaciones` and `/ingesta` UI baseline against the redesign handoff and current contracts.
  **Acceptance**: the implementation plan clearly identifies what is visual polish versus what is already working behavior.
  Notes: Use the existing workspace and ingestion surfaces as the baseline; do not expand scope into new data contracts.

- [ ] 0.2 Map the handoff components to the real client files that will carry the redesign.
  **Acceptance**: the proposal names the exact shell, feature, and style files that will be updated.
  Notes: Keep the file list frontend-only.

- [ ] 0.3 Lock the canonical terminology and state taxonomy before implementation.
  **Acceptance**: the plan names the approved labels for official state, derived stage, Radar local, and Seguimiento so the UI language does not drift.
  Notes: Keep terminology aligned with the handoff and existing display contract.

## Phase 1 — Shared shell and design language

- [ ] 1.1 Rework the shared app shell to match the north-star hierarchy.
  **Acceptance**: the sidebar, header, and active navigation read as a single coherent system.
  Notes: Preserve the current route set and read-only posture.

- [ ] 1.2 Align the shared tokens, spacing, elevation, and motion with the redesign direction.
  **Acceptance**: the surfaces feel like one product instead of a collection of unrelated panels.
  Notes: Prefer token updates and shared primitives over page-specific CSS.

- [ ] 1.3 Tighten the shared UI primitives used by both surfaces.
  **Acceptance**: badges, buttons, panels, tables, tabs, and state blocks read consistently across the app.
  Notes: Keep unavailable/local-only affordances visibly limited and preserve explicit official-versus-derived state presentation.

## Phase 2 — Opportunity Workspace polish

- [ ] 2.1 Recompose the `/licitaciones` header and filter hierarchy.
  **Acceptance**: the first viewport makes scan-first review obvious.
  Notes: Keep current labels and semantics; change composition and density, not the meaning of the data. Preserve official state and derived stage as distinct signals.

- [ ] 2.2 Redesign `Lista`, `Tabla`, `Priorización`, and `Seguimiento` to match the handoff density.
  **Acceptance**: the views feel like coordinated modes over the same workspace, not four separate mini-apps.
  Notes: Preserve the existing local-only and read-only behaviors. Do not introduce new module labels or workflow semantics.

- [ ] 2.3 Refine the detail drawer as an evidence inspector.
  **Acceptance**: the drawer reads compact, explicit, and provenance-heavy.
  Notes: Do not add decision language that implies new product truth.

## Phase 3 — Ingestion Center polish

- [ ] 3.1 Recompose the `/ingesta` overview to feel operational and focused.
  **Acceptance**: the surface clearly separates overview, CSV upload, diagnostics, and history.
  Notes: Keep it technical, but do not overbuild it.

- [ ] 3.2 Polish the CSV upload flow and its state machine presentation.
  **Acceptance**: the upload flow stays legible through loading, validation, progress, and terminal states.
  Notes: Preserve the current manual upload lifecycle.

- [ ] 3.3 Polish API diagnostics, logs, and history surfaces.
  **Acceptance**: the operational panels feel bounded, source-backed, and easy to scan.
  Notes: No new replay, reprocess, or scheduling controls.

## Phase 4 — QA, accessibility, and docs

- [ ] 4.1 Validate keyboard flow, focus states, and accessible labels across the redesigned surfaces.
  **Acceptance**: the primary interactions remain usable without a mouse.
  Notes: Focus on the shared shell, tabs, drawers, filters, and upload states.

- [ ] 4.2 Check contrast, density, and responsiveness against the north-star screenshots.
  **Acceptance**: the UI stays readable and stable on the target desktop widths.
  Notes: Desktop-first remains the priority.

- [ ] 4.3 Update the repo docs that explain the visual contract.
  **Acceptance**: a new contributor can understand the redesign direction and the intended surface boundaries.
  Notes: Keep docs aligned with the implementation, not the mockup alone; include the approved terminology mapping if it differs from the handoff phrasing.
