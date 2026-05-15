# UI System Primitives

Reusable primitives for Opportunity Workspace and Ingestion Center.

## Shared state vocabulary

- `loading`
- `empty`
- `error`
- `unavailable`
- `ready`

Availability labels:
- `Sin dato`
- `Cobertura parcial`
- source-backed cause labels from `display-contract.ts`

## Component contracts

- `KpiCard`
  - Props: `label`, `value`, `helper?`, `availability?`, `className?`
  - States: source-backed availability + unavailable rendering

- `StatusBadge`
  - Props: `label`, `tone?`, `className?`
  - Tones: `default | success | warning | danger | muted`

- `FilterChip`
  - Props: native button props + `selected?`
  - States: selected / unselected

- `Tabs`
  - Props: `label`, `value`, `options`, `onChange`
  - States: active/inactive via `aria-selected`

- `Panel` / `Table`
  - Layout shell for side panels and dense evidence tables

- `EmptyState`
  - Props: `title`, `description`, `state?`, `action?`, `className?`
  - States: `loading | empty | error | unavailable`

- `TimelineRow`
  - Props: `label`, `value`, `source?`, `className?`
  - States: `official | derived`

- `ProgressRow`
  - Props: `label`, `value`, `percent`, `className?`
  - States: progress percentage clamped to `0..100`
