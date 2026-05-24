## Risks

| Risk | Why it matters | Mitigation |
|---|---|---|
| The redesign becomes visually louder than the product needs | A premium UI can still become a dashboard blob if hierarchy is weak | Keep the shell compact, use progressive disclosure, and let the table and drawer carry density |
| The handoff can tempt new controls that are not supported | Buttons like replay, scheduling, or orchestration would imply capabilities that do not exist in this slice | Keep the proposal frontend-only and refuse controls that require new contracts |
| The dark visual direction can reduce readability | Dense procurement data must remain legible at a glance | Validate contrast, spacing, and typographic scale against the current data-heavy screens |
| Existing behavior can change accidentally while polishing the UI | The repo already has stable read-only semantics that should not drift | Preserve current routes, data grain, and local-only affordances while restyling |
| The redesign can touch too many files at once | Large UI refactors are easy to make brittle | Keep the implementation incremental: shell, workspace, ingestion center, then QA |

## Decisions Resolved

- The change is frontend-only.
- The current routes remain the same.
- Existing read contracts remain the source of truth.
- The redesign handoff is the visual north star, not a contract generator.
