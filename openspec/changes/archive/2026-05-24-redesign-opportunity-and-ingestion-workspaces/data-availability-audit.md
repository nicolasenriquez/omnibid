## Method

This audit uses the current repo as the source of truth:

- frontend workspace code and types
- backend routers, contracts, and models
- operational and pipeline docs
- domain/business docs
- provided screenshot references as north-star visuals only

Legend for `Tipo de disponibilidad`:

- `available_now`
- `derivable_client_side`
- `derivable_backend`
- `requires_endpoint_extension`
- `requires_new_table_or_view`
- `requires_gold_layer`
- `out_of_scope`

## Readout

- `available_now`: status, region, category, estimated amount, current detail evidence, CSV progress, runs, and summary snapshots.
- `derivable_client_side`: local watchlist and simple urgency badges.
- `derivable_backend`: priority buckets and buyer-history synthesis.
- `requires_endpoint_extension`: ingestion KPIs, API request diagnostics, and other facts that exist in tables but are not yet exposed.
- `requires_new_table_or_view`: documents/bases/anexos, trend series, and any durable view that needs a new read model for performance or clarity.
- `requires_gold_layer`: predictive score, ranking score, forecast, or recommendation output.
- `out_of_scope`: mutable workflow controls, unsupported sidebar destinations, generated narrative synthesis in v1, score editors, API scheduling/replay/reprocess controls, notes, and alert delivery.

Display policy: concept-level absence is rendered as unavailable or omitted; field-level optionality is rendered as `Sin dato` in cards and drawers, and `-` only in compact table cells when the layout requires it.

## Freeze (Phase 0)

Audit matrix frozen for Phase 0 implementation planning.

Constraints:
- No Phase 1-7 implementation may introduce a mockup field without a row in this matrix.
- `requires_gold_layer` and `out_of_scope` rows are explicit exclusions for this proposal scope.
- If a new field appears during implementation, update this matrix first, then continue.

## Oportunidades - Lista y Tabla

| Vista | Componente UI | Campo mostrado en mockup | ¿Existe actualmente? | Fuente frontend actual | Endpoint actual | DTO / contract actual | Tabla o modelo backend probable | Tipo de disponibilidad | Riesgo | Recomendación |
|---|---|---|---|---|---|---|---|---|---|---|
| Lista / KPI strip | KPI card | Nuevas hoy | No | `workspace.tsx` | n/a | n/a | `silver_notice.publication_date` / `NormalizedLicitacion.publication_date` | `out_of_scope` | A page-local count would be easy to misread as a trending KPI. | Hide the KPI in v1; add it only if a dedicated summary contract exists. |
| Lista / KPI strip | KPI card | Cierran pronto | Sí | `workspace.tsx` | `GET /opportunities/summary` | `OpportunitySummaryResponse` | `silver_notice.close_date`, `days_remaining` | `available_now` | None if the label stays consistent. | Reuse the current summary metric. |
| Lista / row scan | Row fields | Estado oficial, Región, Rubro/categoría, Monto estimado, Cierre próximo | Sí | `workspace-list-views.tsx` | `GET /opportunities` | `OpportunityListResponse` / `OpportunityListItem` | `silver_notice`, `normalized_licitaciones` | `available_now` | The UI can overpack the row if hierarchy is weak. | Keep these as primary scan fields in both Lista and Tabla. |
| Lista / row scan | Row field | Visibilidad del monto | Sí | `workspace-list-views.tsx` | `GET /opportunities` | `OpportunityListItem.visibilidadMonto` | `normalized_licitaciones.visibilidad_monto_raw`, `mercado_publico_notice_snapshot.visibility_amount` | `available_now` | Es un campo cualitativo oficial, no un valor numérico. | Mostrar como badge informativo, no como dato económico. |
| Lista / toolbar | Filter chip | Vista por cobertura (Publicadas) | Sí | `workspace.tsx` | `GET /opportunities` | `OpportunityFilters.sourceView` | `silver_notice.data_source_kind`, `mercado_publico_notice_snapshot.source_mode` | `available_now` | El filtro `source_view=publicadas` ya existe pero no se visualiza como segmento en el mockup. | Exponer chip de cobertura activa cuando se aplique. |
| Lista / row scan | Evidence counts | Ítems, Ofertas, Proveedores, Órdenes de compra | Sí | `workspace-list-views.tsx`, `workspace-detail-pane.tsx` | `GET /opportunities`, `GET /opportunities/{notice_id}` | `OpportunityListItem`, `OpportunityDetailResponse` | `silver_notice_line`, `silver_bid_submission`, `silver_award_outcome`, `silver_purchase_order` | `available_now` | Counts are evidence, not truth about business suitability. | Show them as evidence counts, not as decision outcomes. |
| Lista / toolbar | Local watchlist | En seguimiento / watchlist | Sí, local only | `workspace.tsx` + `localStorage` | n/a | local state only | n/a | `derivable_client_side` | Cross-device continuity is not guaranteed. | Keep explicit local-session copy until a persisted follow-up contract exists. |
| Lista / toolbar | Filter chip | Buscar por código, comprador, categoría, texto | Sí | `workspace.tsx` | `GET /opportunities` | `OpportunityFilters`, `OpportunityListResponse` | `silver_notice`, `normalized_licitaciones` | `available_now` | Search can become vague if the copy is not business-first. | Keep the current search targets and Spanish copy. |

## Oportunidades - Priorización y Seguimiento

| Vista | Componente UI | Campo mostrado en mockup | ¿Existe actualmente? | Fuente frontend actual | Endpoint actual | DTO / contract actual | Tabla o modelo backend probable | Tipo de disponibilidad | Riesgo | Recomendación |
|---|---|---|---|---|---|---|---|---|---|---|
| Priorización | Priority bucket | Prioridad | No | n/a | n/a | n/a | `silver_notice`, `silver_notice_line`, `silver_bid_submission`, `silver_purchase_order` | `derivable_backend` | Bucket labels can be confused with a score. | Use explainable buckets only, derived from explicit rules. |
| Priorización | Score badge | Puntaje | No | n/a | n/a | n/a | Gold-only aggregate or model output | `requires_gold_layer` | Exposes prediction-like semantics too early. | Keep the score out of v1 and do not persist it in Silver. |
| Priorización | Decision Brief | Decision Brief | No | n/a | n/a | n/a | deterministic synthesis contract not present today | `out_of_scope` for v1 | Narrative text can sound factual even when it is synthesized. | Render `Sin dato — requiere contrato de síntesis determinística`; do not generate narrative copy in v1. |
| Priorización | Helper copy | Por qué revisar | No | n/a | n/a | n/a | deterministic synthesis contract not present today | `out_of_scope` for v1 | Could drift into subjective recommendation language. | Render a future/unavailable state; do not create subjective review copy in v1. |
| Priorización | Risk cue | Riesgos / atención | Parcial | n/a | n/a | n/a | deterministic flags such as close date, claims, stage, evidence gaps | `derivable_client_side` for simple chips; narrative risk copy `out_of_scope` for v1 | Risk chips can overstate certainty when coverage is partial. | Allow only source-backed deterministic chips; no generated risk narrative in v1. |
| Priorización | Follow-up board | Seguimiento / watchlist | Sí, local only | `workspace.tsx` | n/a | local state only | n/a | `derivable_client_side` | Local-only state can be lost or diverge between browsers. | Keep it local until a persisted follow-up slice exists. |
| Priorización | Simple alert chip | Alertas | Parcial | `workspace.tsx` / detail drawer | `GET /opportunities/{notice_id}` | `OpportunityDetailResponse` | `silver_notice`, `timeline`, `days_remaining` | `derivable_client_side` | A fake alert system would be easy to overclaim. | Restrict to deterministic urgency cues, not notification delivery. |
| Priorización | Trend chip | Tendencias | No | n/a | n/a | n/a | time-series view over opportunity history | `requires_new_table_or_view` | Trend lines can imply market movement that is not yet modeled. | Treat trends as a future read model unless a proper series exists. |
| Priorización | Criteria rail | Criterios de priorización / pesos | No | n/a | n/a | n/a | scoring configuration / score editor | `out_of_scope` | A weighted criteria rail implies editable score semantics that this proposal excludes. | Defer the criteria editor entirely; ship only urgency buckets in v1. |
| Priorización | Sort control | Ordenar por: Puntaje | No | n/a | n/a | n/a | Gold-only ranking semantics | `requires_gold_layer` | Sorting by score would leak predictive semantics into v1. | Hide or disable score ordering until a Gold-backed ranking exists. |
| Seguimiento | Monitoring KPIs | Cambios hoy, Alertas activas, Próximos vencimientos | No | n/a | n/a | n/a | daily snapshot and alert delivery/read model not present today | `out_of_scope` | The screenshot implies durable monitoring and notification semantics. | Keep v1 as local watchlist; render monitoring KPIs as unavailable or omit them. |
| Seguimiento | Trend visuals | Tendencia, Movimiento comprador, Evolución estado, activity sparklines | No | n/a | n/a | n/a | historical time-series view over opportunity changes | `requires_new_table_or_view` | Trend visuals imply longitudinal analysis that is not currently modeled. | Do not render sparklines/trends in v1. |
| Seguimiento | Alert controls | Configurar alertas, Dejar de seguir | Parcial | `workspace.tsx` local watchlist | n/a | local state only | alert persistence/delivery absent | `derivable_client_side` only for local unfollow; alert config `out_of_scope` | Mixed local and persisted semantics can confuse users. | Allow local remove-from-watchlist with local-session copy; defer alert configuration. |
| Priorización | Board mutation controls | Agregar tarjeta, arrastrar/mover, etiquetar, asignar, descartar con motivo | No | n/a | n/a | n/a | workflow persistence / assignment model absent | `out_of_scope` | These controls turn the workspace into a mutable CRM. | Do not implement board mutation controls in this proposal. |

## Oportunidades - Acciones y navegación

| Vista | Componente UI | Campo mostrado en mockup | ¿Existe actualmente? | Fuente frontend actual | Endpoint actual | DTO / contract actual | Tabla o modelo backend probable | Tipo de disponibilidad | Riesgo | Recomendación |
|---|---|---|---|---|---|---|---|---|---|---|
| Workspace | Shell / chrome read-only | API conectada, Solo lectura, Actualizar, Exportar CSV, Imprimir | Sí | `workspace.tsx` | current workspace shell | current read-only list and detail state | client-side shell controls plus current opportunity read contracts | `available_now` | These controls are safe only if they stay visibly read-only. | Keep them in the shell as chrome, not as domain data or workflow actions. |
| Workspace | Deep-link CTAs | Abrir detalle completo, Ver análisis completo, Ver cronograma completo, Ver historial completo, Ver todo, Ver detalles | No | n/a | n/a | n/a | dedicated detail/history views and expanded sections | `requires_new_table_or_view` | These are navigation affordances, not new facts. | Keep drawer-based detail for v1 and add deeper views only in later phases. |
| Workspace | Quick actions | Comparar con licitaciones similares, Recibir alertas, Crear alerta personalizada, Agregar a carpeta, Compartir | No | n/a | n/a | n/a | comparison read model or write workflow | `out_of_scope` | These buttons mix comparison, persistence, notification, and sharing semantics. | Defer them until a separate workflow or read model is proposed. |
| Workspace | Supplier drill-down | Ver proveedores interesados | Parcial | `workspace-detail-pane.tsx` | `GET /opportunities/{notice_id}` | `OpportunityDetailResponse`, `silver_supplier_participation` counts | `silver_supplier_participation` | `requires_new_table_or_view` | Count-only supplier evidence can be misread as a full list. | Keep the count visible in v1; add the drill-down only if a supplier participation view exists. |
| Workspace | Source link | Ver en plataforma, Ver en Mercado Público, Código externo | Sí | `workspace-detail-pane.tsx` | `GET /opportunities/{notice_id}` | `OpportunityDetailResponse.externalNoticeCode` | derived outbound URL from `externalNoticeCode` | `derivable_client_side` | External navigation is only safe if the canonical URL template stays stable. | Keep it as derived outbound navigation and show `Sin dato` when the code is missing. |
| Workspace | Future sidebar destinations | Contratos, Proveedores, Reportes, Alertas, Integraciones, Configuración, Decisión asistida | No | n/a | n/a | n/a | separate product surfaces and write/read contracts absent | `out_of_scope` | Broad navigation implies shipped modules that this proposal does not own. | Omit or visibly disable as future placeholders; active nav is only `Oportunidades` and `Centro de Ingesta`. |

## Oportunidades - Detalle completo

| Vista | Componente UI | Campo mostrado en mockup | ¿Existe actualmente? | Fuente frontend actual | Endpoint actual | DTO / contract actual | Tabla o modelo backend probable | Tipo de disponibilidad | Riesgo | Recomendación |
|---|---|---|---|---|---|---|---|---|---|---|
| Detalle | Official facts | Datos oficiales | Sí | `workspace-detail-pane.tsx` | `GET /opportunities/{notice_id}` | `OpportunityDetailResponse` | `silver_notice` | `available_now` | None if the labels stay source-backed. | Keep the official facts grouped and clearly labeled. |
| Detalle | Timeline | Cronograma | Sí | `workspace-detail-pane.tsx` | `GET /opportunities/{notice_id}` | `OpportunityDetailResponse` / `OpportunityTimelineEvent` | `silver_notice`, derived timeline facts | `available_now` | Some milestones are derived rather than explicitly sourced. | Keep the source column visible on each event. |
| Detalle | Evidence package | Evidencia disponible | Sí | `workspace-detail-pane.tsx` | `GET /opportunities/{notice_id}` | `OpportunityDetailResponse` | `silver_notice_line`, `silver_bid_submission`, `silver_purchase_order`, `silver_award_outcome` | `available_now` | Evidence can be misread as complete coverage. | Show counts and explicit unavailable states where needed. |
| Detalle | Buyer snapshot | Buyer history snapshot | Parcial | `workspace-detail-pane.tsx` | `GET /opportunities/{notice_id}` | `OpportunityDetailResponse` (buyer only, no history block yet) | `silver_notice`, `silver_award_outcome`, `silver_purchase_order`, `silver_supplier_participation` | `derivable_backend` | History snapshots can become expensive or too abstract if pushed into the UI too early. | Derive deterministically first; promote to a read model if performance needs it. |
| Detalle | Quick analysis rail | Competencia esperada, Historial de adjudicación, Tiempo promedio de adjudicación, Ahorro promedio histórico | No | n/a | n/a | n/a | future analytical read model or Gold-backed aggregation | `out_of_scope` for v1 | The rail reads like judgment even when it is only derived analytics. | Do not implement the rail in v1; reserve it for a separate analytics proposal with explicit source contract. |
| Detalle | Docs block | Documentos, bases, anexos | No | n/a | n/a | n/a | likely new document registry or document ingestion path | `requires_new_table_or_view` | This is the easiest place to accidentally invent certainty. | Render a clear empty/future state until a source-backed doc path exists. |
| Detalle | Activity block | Actividad reciente | Parcial | `workspace-detail-pane.tsx` | `GET /opportunities/{notice_id}` | `OpportunityDetailResponse` | timeline facts + operational run metadata | `derivable_backend` | Activity can be confused with trend or change detection. | Keep it as event history, not market trend. |
| Detalle | Change block | Cambios hoy | No | n/a | n/a | n/a | daily snapshots over opportunity facts | `requires_endpoint_extension` | A day-change summary can silently become stale. | Add only if the backend can compute it from a daily snapshot or summary view. |
| Detalle | Decision brief | Decision Brief / Por qué revisar / Riesgos | No | n/a | n/a | n/a | deterministic synthesis contract not present today | `out_of_scope` for v1 | A brief can sound authoritative when it is only a derived summary. | Render `Sin dato — requiere contrato de síntesis determinística`; do not generate narrative copy in v1. |
| Detalle | Download dossier | Descargar expediente completo | No | n/a | n/a | n/a | document registry and packaging/export endpoint absent | `requires_new_table_or_view` + endpoint | A dossier download implies complete source documents. | Mark unavailable until documents and a packager endpoint exist. |

## Centro de ingesta - Visión general y CSV

| Vista | Componente UI | Campo mostrado en mockup | ¿Existe actualmente? | Fuente frontend actual | Endpoint actual | DTO / contract actual | Tabla o modelo backend probable | Tipo de disponibilidad | Riesgo | Recomendación |
|---|---|---|---|---|---|---|---|---|---|---|
| Overview | KPI card | Cargas hoy | No | `workspace.tsx` upload area | n/a | n/a | `pipeline_runs`, `source_files` | `out_of_scope` | A generic count without a time window is misleading and not needed in v1. | Keep it unavailable in v1; only reintroduce it in a future proposal with an explicit day window label. |
| CSV | Primary CTA | Nueva carga CSV | Sí | `workspace.tsx` upload flow | current manual upload flow | manual upload job response | current manual upload endpoints | `available_now` | The trigger is only safe if it launches the existing upload flow, not a new write path. | Reuse the existing upload workflow instead of inventing a new one. |
| Overview | KPI card | Filas procesadas | Parcial | `upload-workflow-state.ts` + manual upload job UI | `POST /uploads/procurement-csv/preflight`, `POST /uploads/procurement-csv/{file_token}/process`, `GET /uploads/procurement-csv/jobs/{job_id}` | manual upload job response | `PipelineRun.config.telemetry`, `IngestionBatch`, `PipelineRunStep` | `available_now` | The metric exists per job but not yet as a general overview. | Reuse job telemetry first; add aggregation only if needed. |
| Overview | KPI card | Ejecuciones recientes | Sí | `workspace.tsx` / `upload-workflow-state.ts` | `GET /runs` | run list contract | `pipeline_runs` | `available_now` | Runs can be shown without context if sorting is unclear. | Sort by recency and show the source file relation. |
| Overview | Panel | Historial de runs | Sí | current upload and ops screens | `GET /runs`, `GET /runs/{run_id}` | run detail contract | `pipeline_runs`, `pipeline_run_steps`, `ingestion_batches` | `available_now` | A flat run list is not enough to explain lineage. | Link each run to its source file and steps. |
| Overview | Panel | Trazabilidad | Sí, partial | manual upload job UI | job detail endpoint | manual upload job response | `SourceFile`, `PipelineRun`, `PipelineRunStep`, `IngestionBatch` | `available_now` | Traceability can degrade into raw IDs without labels. | Present the lineage path visually. |
| CSV | Progress row | Progreso por archivo | Sí | `upload-workflow-state.ts` | manual upload job endpoints | manual upload progress payload | `PipelineRun.config.manual_upload.progress` | `available_now` | A progress bar without phase text is too opaque. | Keep the current phase/label/detail structure. |
| CSV | Validation card | Validación de esquema | Sí | `workspace.tsx` upload flow | `POST /uploads/procurement-csv/preflight` | preflight response | preflight metadata and staged file contract | `available_now` | Schema failures can be easy to bury. | Keep validation errors visible and explicit. |
| CSV | Metrics row | Filas válidas / rechazadas | Sí | manual upload job UI | job detail endpoint | manual upload job telemetry | `PipelineRun.config.telemetry`, `IngestionBatch`, `PipelineRunStep` | `available_now` | Rejected rows need clear labels so they are not read as losses. | Show accepted, duplicate, rejected, and inserted delta separately. |
| CSV | Reproducibility block | Reproducibilidad | Parcial | manual upload job UI | job detail endpoint | manual upload job response | `SourceFile`, `PipelineRun`, `IngestionBatch` | `derivable_backend` | Reproducibility can be overstated if provenance is shallow. | Surface the file hash, token, and run IDs. |
| CSV | Allowed upload actions | Seleccionar archivo, Validar/preflight, Procesar lote, polling de job | Sí | current upload flow | `POST /uploads/procurement-csv/preflight`, `POST /uploads/procurement-csv/{file_token}/process`, `GET /uploads/procurement-csv/jobs/{job_id}` | manual upload contracts | existing manual upload endpoints and run/job telemetry | `available_now` | This is a real mutation but already exists; calling the whole ingestion center read-only would be misleading. | Treat these as the only allowed write/operator controls in this proposal. |
| CSV | Unsupported upload extras | Descargar plantilla, Descargar archivo, Descargar errores, Agregar nota, Programar carga | No | n/a | n/a | n/a | template/export/note/scheduling contracts absent | `requires_endpoint_extension` or `out_of_scope` | Download/note/schedule actions imply contracts that do not exist today. | Keep unavailable unless a dedicated endpoint is added; notes and scheduling are out of scope. |

## Centro de ingesta - API, logs y monitoreo

| Vista | Componente UI | Campo mostrado en mockup | ¿Existe actualmente? | Fuente frontend actual | Endpoint actual | DTO / contract actual | Tabla o modelo backend probable | Tipo de disponibilidad | Riesgo | Recomendación |
|---|---|---|---|---|---|---|---|---|---|---|
| API lane | KPI card | Llamadas API | No | n/a | n/a | n/a | `api_source_request` | `requires_endpoint_extension` | A count without the request ledger is empty decoration. | Add a read-only diagnostic view or keep it unavailable. |
| API lane | Operational CTA | Ejecutar sincronización, Programar, Ejecutar ahora, Probar llamada, Editar programación, Nuevo endpoint | No | n/a | n/a | n/a | orchestration jobs / admin controls | `out_of_scope` | These controls imply write, scheduling, or external API call semantics that this proposal excludes. | Defer them until a separate operational-control proposal exists. |
| API lane | Status chip | Estado HTTP | Parcial | n/a | n/a | n/a | `api_source_request.http_status` | `requires_endpoint_extension` | HTTP state without the request context is not actionable. | Expose it only together with request identity and timestamp. |
| API lane | Status chip | Rate limit | Parcial | n/a | n/a | n/a | `api_source_request.rate_limit_day`, `cost_units` | `requires_endpoint_extension` | Rate limit metrics can be misread without the source day. | Expose the source day and budget context with the metric. |
| API lane | Metric card | Latencia | No | n/a | n/a | n/a | request timing table or view not present today | `requires_new_table_or_view` | Latency requires a reliable timing source, not a guess. | Add a timing model first or hide the metric. |
| Logs | Log stream | Logs en vivo | No | n/a | n/a | n/a | operational log store or request log view | `requires_endpoint_extension` | Live logs can easily overwhelm the review surface. | Keep them behind a dedicated diagnostics panel. |
| Logs | Export CTA | Exportar logs | No | n/a | n/a | n/a | operational log export endpoint | `requires_endpoint_extension` | Log export needs a real log source and export contract. | Keep it unavailable until an exportable log endpoint exists. |
| Logs | Error card | Errores activos | No | n/a | n/a | n/a | `PipelineRun.error_summary`, `DataQualityIssue`, request errors | `out_of_scope` | Active errors read like an operational alert system unless the window is defined. | Keep it unavailable in v1; define the window in a later operational proposal. |
| Logs | Worker chip | Worker activo | No | n/a | n/a | n/a | `PipelineJob`, queue claim state, worker runtime metadata | `requires_endpoint_extension` | "Active worker" implies live runtime visibility that does not exist yet. | Show unavailable until a worker-status read contract exists. |
| Logs | Queue card | Archivos en cola | Parcial | n/a | n/a | n/a | `PipelineJob`, `SourceFile`, queue state | `requires_endpoint_extension` | Queue counts can drift if the worker view is stale. | Derive from the job queue only when a stable read model exists. |
| History | Table | Últimas sincronizaciones | Sí | current ops screens | `GET /runs`, `GET /datasets/summary` | run list + datasets summary | `pipeline_runs`, `dataset_summary_snapshots` | `available_now` | Freshness may be hidden if the snapshot strategy is not visible. | Show summary meta, snapshot age, and a bounded moving window label such as the latest N runs or a visible date range. |
| History | Table | Registros recibidos | Parcial | manual upload job UI | job detail endpoint | manual upload telemetry | `PipelineRun.config.telemetry`, `api_source_request` | `derivable_backend` | "Received" can mean different grains depending on the lane. | Always show the grain and source. |
| History | Table | Creados / actualizados / rechazados | Parcial | manual upload job UI | job detail endpoint | manual upload telemetry | `PipelineRun.config.telemetry`, `IngestionBatch`, `api_source_request` | `available_now` for CSV, `requires_endpoint_extension` for API | Mixed lanes can blur raw vs normalized counts. | Split CSV and API counters by lane. |
| History | Panel | Payload / log / reproceso | No | n/a | n/a | n/a | `api_source_payload`, `api_source_request`, `pipeline_runs` | payload view `requires_endpoint_extension`; reproceso `out_of_scope` | Reprocess can become dangerous if it is presented as a casual UI action. | Allow read-only payload/log inspection only when a read endpoint exists; do not promise replay, retry, or reprocess. |
| History | Panel | Notas | No | n/a | n/a | n/a | `PipelineRun.config.operator_notes` o campo `notes` inexistente | `requires_endpoint_extension` | Notas operativas no existen como columna en `pipeline_runs` hoy. | Exponer solo si se añade un campo `operator_notes` en `pipeline_runs`; de lo contrario marcar como `Sin dato`. |
| History | Panel | Incidencias | No | n/a | n/a | n/a | `DataQualityIssue`, `PipelineRun.error_summary` | `requires_endpoint_extension` | Incident counts need a definition and a window. | Expose them only when the backend can define the time range and scope. |
| History | Replay controls | Reejecutar, Reprocesar, Retry, Más opciones mutable | No | n/a | n/a | n/a | replay/retry orchestration contract absent | `out_of_scope` | Replay controls can mutate pipeline state and rerun external effects. | Do not implement in this proposal. |
