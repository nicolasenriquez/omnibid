## Context

The current repo already renders the procurement workspace and ingestion center with real data. This change does not redefine those contracts. It takes the redesign handoff as a visual north star and implements it as a frontend-only slice over the current routes and read models.

## Decisions

1. **Keep the current route structure.**
   - `/licitaciones` remains the opportunity review surface.
   - `/ingesta` remains the operational surface.
   - No new product module routes are introduced.

2. **Use one shared shell for both surfaces.**
   - The app shell becomes the primary place where the redesign language lands.
   - Navigation stays minimal and focused on what exists.
   - The shell should feel compact and technical, not like a marketing header.

3. **Preserve existing workspace semantics.**
   - `Lista`, `Tabla`, `Priorización`, and `Seguimiento` remain the current workspace modes.
   - This change updates presentation, density, and hierarchy, not the meaning of the modes.
   - The detail drawer stays evidence-first and read-only.

4. **Preserve existing ingestion semantics.**
   - CSV upload remains the only active mutation path.
   - Operational diagnostics stay separated from commercial review.
   - The redesign can improve the legibility of logs, history, and diagnostics, but it must not invent new controls.

5. **Keep the redesign source-backed.**
   - Any unavailable concept remains visibly unavailable.
   - No field, button, or module should appear as if it were implemented if the current repo does not support it.

6. **Stay desktop-first.**
   - The visual target is the north-star desktop shell first.
   - Responsive hardening is required only to keep the current workflows usable.
   - This slice does not attempt a full mobile redesign.

7. **Prefer shared primitives over page-specific styling.**
   - Tokens, shared UI components, and existing layout primitives should carry most of the visual change.
   - One-off CSS should be limited to genuine layout gaps.

8. **Keep the change frontend-only.**
   - No backend/API contract changes are expected in this proposal.
   - If a visual idea requires new data, it is out of scope for this slice.

9. **Keep terminology and state taxonomy explicit.**
   - Official state and derived stage must remain separate concepts wherever they appear.
   - Existing workspace labels remain canonical unless the handoff explicitly renames them.
   - The design must not introduce new module names or navigation labels beyond the permitted surfaces.

## Visual Direction

- Dark, technical, and precise.
- High-density but controlled hierarchy.
- Strong primary workspace surface with smaller supporting panels.
- Minimal sidebar with clear active state.
- Table and drawer as the most information-rich surfaces.
- Ingestion center should feel operational, not promotional.

## Handoff Constraints

- Evidence before opinion: the UI should show source-backed facts before interpretation.
- State taxonomy must stay explicit: official state and derived stage remain distinct.
- Table remains the center of analysis; the dashboard should not drift into a CRM-like workflow.
- Menu stays minimal and only exposes allowed surfaces.
- Density is allowed, clutter is not: controls should be grouped, legible, and progressively disclosed.
- Desktop-first remains the target for this slice.

## Surface Plan

### Shared Shell

- Sidebar with only the active product surfaces.
- Compact header treatment.
- Consistent spacing and elevation language.
- Shared motion for collapse, drawer, and panel transitions.

### `/licitaciones`

- Workspace header tuned for scan-first review.
- Filter hierarchy tightened so the primary controls read first.
- `Lista` and `Tabla` keep the same data grain but adopt the handoff density.
- `Priorización` and `Seguimiento` keep current behavior while matching the visual system.
- Detail drawer reads like an evidence inspector.
- Official state and derived stage remain visibly distinct in every relevant surface.

### `/ingesta`

- Overview cards become tighter and clearer.
- CSV flow reads as a technical workflow, not a generic form.
- API diagnostics and logs/history stay readable and bounded.
- Empty, loading, and error states should match the same visual system used in `/licitaciones`.

## Open Questions

None.
