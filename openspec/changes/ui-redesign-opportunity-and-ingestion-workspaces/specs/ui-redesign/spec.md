## ADDED Requirements

### Requirement: The redesign MUST keep the current routes and read contracts intact
The frontend SHALL preserve `/licitaciones` and `/ingesta` as the two user-facing surfaces, and it SHALL continue to use the existing read-only contracts as the source of truth.

#### Scenario: A user opens either surface
- **WHEN** the route renders
- **THEN** the same contract-backed data remains available
- **AND** the UI does not require new backend endpoints to satisfy the redesign.

### Requirement: The redesign MUST use one shared shell across both surfaces
The app SHALL present a shared shell, sidebar, and navigation language so the product feels like one workspace instead of two disconnected screens.

#### Scenario: A user switches between surfaces
- **WHEN** the user navigates from `/licitaciones` to `/ingesta`
- **THEN** the shell remains visually consistent
- **AND** the active navigation state is obvious
- **AND** the surface hierarchy remains compact and readable.

### Requirement: The Opportunity Workspace MUST stay scan-first and evidence-first
The opportunity surface SHALL keep `Lista`, `Tabla`, `Priorización`, and `Seguimiento` as the current modes, and it SHALL make the evidence drawer the primary deep-review surface.

#### Scenario: A user reviews an opportunity
- **WHEN** the workspace renders
- **THEN** the first viewport favors scanning and filtering
- **AND** the detail experience emphasizes source-backed evidence
- **AND** read-only or local-only actions remain explicitly limited.

### Requirement: The Ingestion Center MUST stay technical and legible
The ingestion surface SHALL present overview, CSV upload, diagnostics, logs, and history in a way that feels operational without becoming a generic dashboard.

#### Scenario: A user opens `/ingesta`
- **WHEN** the ingestion center renders
- **THEN** the surface separates overview, upload, diagnostics, and history clearly
- **AND** any unavailable operational concept remains visibly unavailable.

### Requirement: The redesign MUST preserve explicit availability states
The frontend SHALL keep unavailable, partial, and source-backed states visible so the redesign never implies certainty that the repo does not support.

#### Scenario: A field or control is not supported
- **WHEN** the UI needs to display that concept
- **THEN** it renders an explicit unavailable state or omits the concept
- **AND** it does not present a factual-looking placeholder.

### Requirement: The redesign MUST remain accessible and keyboard-safe
The redesigned surfaces SHALL preserve visible focus, keyboard navigation, and accessible status messaging.

#### Scenario: A user navigates without a mouse
- **WHEN** focus moves through shell, filters, tabs, tables, drawers, and upload states
- **THEN** the active state remains visible
- **AND** the component flow remains predictable.

### Requirement: The redesign MUST remain desktop-first
The redesigned workspace SHALL prioritize the target desktop widths used by the current opportunity review flow.

#### Scenario: A user opens the workspace on desktop
- **WHEN** the workspace renders at the target desktop size
- **THEN** the hierarchy stays dense and legible
- **AND** the layout does not collapse into a generic mobile-first composition.
