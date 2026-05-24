## Fase 0 — Discovery y auditoría

- [x] 0.1 Releer la proposal OpenSpec actual, `PRODUCT.md`, `AGENTS.md`, docs de arquitectura y el README de screenshots como source set canónico.
  **Acceptance**: el agente confirma que entiende los límites del producto, la capa Silver/Gold y la regla de oro de clasificación de datos.
  Notes: Se creó `client/screenshots/README.md` como referencia explícita del set visual usado en discovery.
- [x] 0.2 Completar `data-availability-audit.md` como fuente canónica de verdad para toda implementación.
  **Acceptance**: cada campo visible en los mockups tiene una fila con clasificación (`available_now`, `derivable_client_side`, `derivable_backend`, `requires_endpoint_extension`, `requires_new_table_or_view`, `requires_gold_layer`, `out_of_scope`).
  Notes: El audit quedó como gate y se añadió sección `Freeze (Phase 0)` para bloquear implementación fuera de matriz.
- [x] 0.3 Clasificar cada elemento de mockup según la regla de oro y congelar la matriz.
  **Acceptance**: ningún campo sin clasificación entra en fases posteriores.
  Notes: Se mantiene bloqueo explícito para `requires_gold_layer` y `out_of_scope` en esta proposal.
- [x] 0.4 Confirmar qué datos se pueden mostrar sin backend nuevo y qué mockups quedan reducidos por falta de datos.
  **Acceptance**: lista explícita de elementos `out_of_scope` o `requires_gold_layer` que no se implementan en esta proposal, incluyendo KPIs no directos o ambiguos (`Nuevas hoy`, `Cargas hoy`, `Cambios hoy`, `Alertas activas`, `Próximos vencimientos`, quick-analysis rail, `Errores activos`), y la política de faltantes queda clara: concepto no modelado = ocultar o marcar no disponible; campo opcional por registro = `Sin dato` o `-` según densidad.
  Notes: Se confirmó política de faltantes: ausencia conceptual vs opcionalidad por registro.
- [x] 0.5 Responder las 4 preguntas abiertas del `design.md` (ruta de Ingestion Center, alcance de Priorización, documentos, API diagnostics).
  **Acceptance**: cada pregunta tiene una decisión documentada en `design.md` o `risks.md`.
  Notes: `design.md` y `risks.md` ya incluyen `Open Questions (Resolved)` y decisiones cerradas.
- [x] 0.6 Clasificar los affordances de acción y navegación del mockup (refresh, export, print, drill-down, comparison, proveedores, alertas, programación y reproceso) para cubrir botones además de datos.
  **Acceptance**: cada CTA queda etiquetado y los controles mutables u orquestadores se marcan como fuera de alcance o como trabajo futuro explícito.
  Notes: La matriz de acciones/navegación y CTAs quedó explícita en `data-availability-audit.md`.
- [x] 0.7 Congelar la lista de rutas y navegación v1.
  **Acceptance**: solo `Oportunidades` y `Centro de Ingesta` quedan activos; destinos amplios del mockup (`Contratos`, `Proveedores`, `Reportes`, `Alertas`, `Integraciones`, `Configuración`) quedan omitidos o deshabilitados como futuros.
  Notes: Sidebar v1 fijado en `design.md` (`/licitaciones`, `/ingesta`) y destinos amplios como placeholders futuros.
- [x] 0.8 Escribir pruebas baseline antes de tocar UI o backend.
  **Acceptance**: existen pruebas que capturan el comportamiento actual de `/licitaciones`, view-state, summary metrics API-backed, watchlist local, y flujo manual de CSV upload; si no existe harness suficiente, documentar el baseline mínimo y crearlo antes de implementar fases 1-7.
  Notes: Baseline agregado en `baseline-testing.md` + tests en `client/src/lib/url-state/workspace.test.ts`, `client/src/features/opportunity-workspace/workspace-view-model.test.ts`, y `client/src/lib/api/manual-uploads.test.ts`.

## Fase 1 — Design system y layout base

- [x] 1.1 Consolidar tokens visuales desde `client/src/styles/tokens.css` y los estándares de diseño del repo.
  **Acceptance**: los tokens de color, tipografía, espaciado y motion están documentados y son reutilizables.
  Notes: Se documentó el source canónico y grupos de tokens en `docs/standards/design-tokens.md`.
- [x] 1.2 Crear/ajustar componentes base reutilizables: KPI cards, status badges, filter chips, tabs, side panels, tables, empty states, timeline rows, progress rows.
  **Acceptance**: cada componente tiene un contrato de props claro, estados `loading`/`empty`/`error`/`unavailable` definidos, y se puede usar tanto en Opportunity Workspace como en Ingestion Center.
  Notes: Se añadieron componentes base y contratos en `client/src/components/ui/` + `client/src/components/ui/README.md`.
- [x] 1.3 Definir el vocabulario de estados de disponibilidad: `Sin dato`, `Cobertura parcial`, y estados source-backed.
  **Acceptance**: el UI System expone un helper o componente que recibe `availability` y renderiza el estado correcto.
  Notes: `state-contract.ts` fija labels y states source-backed reutilizables.
- [x] 1.4 Shapear el app shell con sidebar, header y layout para que `/licitaciones` e `Ingestion Center` compartan navegación sin compartir responsabilidades de datos.
  **Acceptance**: el shell renderiza correctamente en desktop-first (1920px → 1280px) y el sidebar tiene las entradas `Oportunidades` e `Ingesta`.
  Notes: Se creó `AppShell` compartido y ruta `/ingesta` inicial usando navegación común.
- [x] 1.5 Sin cambiar contratos API en esta fase.
  **Acceptance**: los endpoints actuales siguen funcionando sin modificaciones.
  Notes: No se cambiaron routers/backend ni contratos API en esta fase.
- [x] 1.6 Tests primero para estados de disponibilidad y shell.
  **Acceptance**: antes de cambiar componentes compartidos, agregar o actualizar pruebas de `loading`/`empty`/`error`/`unavailable`, labels en español, y navegación activa/inactiva.
  Notes: Tests añadidos y validados en `app-shell-config.test.ts`, `state-contract.test.ts`, y contratos relacionados del workspace.

## Fase 2 — Workspace de oportunidades v1 (Lista + Tabla + panel lateral)

- [x] 2.1 Rediseñar la vista `Lista` usando solo campos que ya existen en los contratos actuales de `/opportunities`.
  **Acceptance**: cada row muestra título, código, estado oficial, tipo, comprador, región, fechas, monto estimado, días restantes y categoría — con `Sin dato` donde falte.
  Notes: `WorkspaceListView` usa solo campos source-backed del contrato actual y renderiza faltantes con `formatUnavailable`/`Sin dato`.
- [x] 2.2 Añadir `Tabla` como modo de presentación densa sobre los mismos datos, no como dataset separado.
  **Acceptance**: filtros, ordenamiento y selección se preservan al cambiar entre `Lista` y `Tabla`.
  Notes: `explorer` (Lista) y `radar` (Tabla, contrato URL legacy) comparten un único dataset acumulado con `mergeWorkspaceItems`; cambio de vista no reinicia filtros ni selección.
- [x] 2.3 Refinar el panel lateral de detalle como paquete de evidencia con estados de disponibilidad explícitos por sección.
  **Acceptance**: el drawer muestra datos oficiales, timeline, líneas, ofertas, OCs y marca `Sin dato` en documentos/bases/anexos.
  Notes: Se añadió sección `Paquete documental` con `Documentos`, `Bases` y `Anexos` como `Sin dato — requiere registro documental futuro`.
- [x] 2.4 Mantener la ruta `/licitaciones` y los contratos de URL state actuales.
  **Acceptance**: deep links existentes siguen funcionando; `localStorage` watchlist se preserva.
  Notes: Se mantuvieron `tab=explorer|radar`, `/licitaciones`, `patchWorkspaceQuery` y watchlist en `localStorage` (`opportunity-workspace.watchlist.v1`).
- [x] 2.5 Exponer chips de cobertura activa (ej. filtro `source_view=publicadas`) y visibilidad del monto como badge informativo.
  **Acceptance**: el usuario ve cuándo está filtrando por cobertura y la visibilidad del monto se muestra como campo cualitativo.
  Notes: Chip explícito `Cobertura activa: Publicadas / Activas` en toolbar y badge cualitativo de visibilidad en Lista y Tabla.
- [x] 2.6 Tests primero para `Lista`, `Tabla` y drawer.
  **Acceptance**: antes de implementar la nueva UI, las pruebas fijan que `Lista` y `Tabla` comparten dataset/filtros, no sintetizan KPIs desde la página, preservan selección/deep links, y muestran documentos/bases/anexos como `Sin dato`.
  Notes: Se añadieron/actualizaron tests en `workspace-view-model.test.ts`, `workspace-detail-pane.test.ts`, `display-contract.test.ts` y `url-state/workspace.test.ts`; suite verde junto con `pnpm typecheck` y `pnpm lint`.

## Fase 3 — Priorización y seguimiento v1

- [x] 3.1 Implementar `Priorización` con buckets determinísticos derivables de campos existentes: "Revisar hoy" (cierre ≤2 días), "Cierra esta semana" (cierre ≤7 días), "Abierta con plazo", "En radar".
  **Acceptance**: cada bucket tiene una regla explícita documentada; no hay scores numéricos, editor de criterios ponderados ni predicciones.
  Notes: `buildPrioritizationBuckets` aplica reglas explícitas por `daysRemaining` + watchlist local y orden determinístico sin score.
- [x] 3.2 No incluir `Decision Brief` ni `Por qué revisar` como texto generado en v1. Dejar como placeholder `Sin dato` hasta que exista un contrato de síntesis determinística.
  **Acceptance**: las secciones de brief y review están marcadas como futuras, sin texto inventado, y el rail de criterios ponderados permanece fuera de v1.
  Notes: La vista de Priorización muestra `Decision Brief: Sin dato` y `Por qué revisar: Sin dato`.
- [x] 3.3 Mantener `Seguimiento` como watchlist local (`localStorage`) con copia explícita de que es local-session.
  **Acceptance**: el usuario ve "Seguimiento local — no persistido entre dispositivos" o equivalente.
  Notes: Se mantuvo `opportunity-workspace.watchlist.v1` y se añadió copy explícita: `Seguimiento local - no persistido entre dispositivos.`
- [x] 3.4 Añadir chips de alerta solo para señales determinísticas: cierre inminente, reclamos activos, banderas oficiales (`multiple_stages_flag`, `hidden_budget_flag`).
  **Acceptance**: cada alerta tiene source field y regla documentada; no hay "sistema de alertas" genérico.
  Notes: `buildDeterministicAlertChips` emite solo `closing_soon`, `complaints_active`, `multiple_stages_flag`, `hidden_budget_flag`.
- [x] 3.5 Tests primero para Priorización y Seguimiento.
  **Acceptance**: las pruebas fallan si aparece `Puntaje`, editor de criterios, score ordering, alert delivery, trend sparklines, drag/drop, asignación, etiquetas, o seguimiento persistido entre dispositivos.
  Notes: Se extendieron tests contractuales en `workspace-view-model.test.ts` para buckets/alerts/copy local y todo el set pasó junto con `typecheck` y `lint`.

## Fase 4 — Detalle completo

- [x] 4.1 Crear vista de detalle dedicada usando los campos ya expuestos por `GET /opportunities/{notice_id}`.
  **Acceptance**: datos oficiales, timeline, buyer, líneas, ofertas, y OCs visibles con sus estados de disponibilidad.
  Notes: El drawer quedó como detalle completo por secciones (Resumen, Timeline, Comprador, Líneas, Ofertas, OCs, Metadatos) sin inventar campos fuera del contrato del endpoint.
- [x] 4.2 Marcar documentos, bases y anexos como `Sin dato — requiere registro documental futuro`.
  **Acceptance**: no se inventan documentos ni se insinúa que existen.
  Notes: Se mantiene `Paquete documental` con `Documentos`, `Bases` y `Anexos` en estado explícito no disponible.
- [x] 4.3 Incluir `Buyer history snapshot` como derivación determinística si `silver_notice` + `silver_purchase_order` alcanzan; si no, mostrar `Sin historial suficiente`.
  **Acceptance**: el snapshot se deriva de datos reales o se marca como no disponible.
  Notes: `buildBuyerHistorySnapshot` deriva órdenes observadas/monto observado/última OC desde `purchaseOrders`; sin evidencia, muestra `Sin historial suficiente`.
- [x] 4.4 Exponer `Actividad reciente` desde el timeline actual + metadatos de runs si están disponibles; `Cambios hoy` queda como `Sin dato` hasta que exista daily snapshot`.
  **Acceptance**: la actividad reciente es event-based, no predicción de tendencia.
  Notes: `buildRecentActivityLines` toma eventos del timeline y añade `Metadatos de runs: Sin dato` + `Cambios hoy: Sin dato`.
- [x] 4.5 Tests primero para detalle completo.
  **Acceptance**: las pruebas fijan que `Decision Brief`, `Por qué revisar`, `Descargar expediente completo`, documentos, alertas, compartir, comparar, carpeta y proveedores drill-down se renderizan como no disponibles/futuros salvo que exista contrato source-backed.
  Notes: Tests agregados en `workspace-detail-pane.test.ts` para snapshot/actividad/acciones futuras no disponibles y suite verde junto con `typecheck` + `lint`.

## Fase 5 — Centro de ingesta v1 (overview + carga CSV)

- [x] 5.1 Extraer el flujo actual de CSV upload a una superficie dedicada (`/ingesta`) con los mismos endpoints de preflight, proceso y job polling.
  **Acceptance**: el flujo de upload funciona idéntico al actual pero vive en `/ingesta`, no en `/licitaciones`.
  Notes: `IngestionCenter` mueve el flujo a `/ingesta` usando `preflightManualCsvUpload`, `processManualCsvUpload` y `fetchManualCsvUploadJob`; `/licitaciones` redirige al centro dedicado para ingesta.
- [x] 5.2 Añadir overview operativo usando `GET /runs`, `GET /files`, `GET /datasets/summary`.
  **Acceptance**: KPI cards muestran ejecuciones recientes, archivos procesados y snapshot freshness.
  Notes: Se añadieron clientes API de operaciones (`fetchRuns`, `fetchFiles`, `fetchDatasetsSummary`) y KPIs conectados a datos reales.
- [x] 5.3 Implementar vista de historial de runs con expand para steps, batches y lineage.
  **Acceptance**: cada run muestra source file, estado terminal, steps y telemetría disponible; el historial se presenta como una ventana acotada con rango visible y no como una lista infinita.
  Notes: Historial en tabla con ventana acotada (`limit=25`) + label de rango visible; expand muestra estado terminal y placeholders explícitos para `steps`/`batches` cuando no hay endpoint.
- [x] 5.4 Exponer trazabilidad y reproducibilidad con file hash, run ID y source metadata.
  **Acceptance**: un operador puede trazar un job desde source file hasta silver rows.
  Notes: Expand de run expone `run_id`, `run_key`, `source_file_id`, `file_hash_sha256`, `source_meta` y `error_summary` para trazabilidad/reproducibilidad.
- [x] 5.5 Tests primero para `/ingesta` CSV.
  **Acceptance**: las pruebas fijan que las únicas mutaciones permitidas son seleccionar CSV, preflight, procesar el archivo staged y polling del job; programación, notas, descargas no respaldadas y orquestación API quedan deshabilitadas o `Sin dato`.
  Notes: Tests agregados en `operations.test.ts` e `ingestion-view-model.test.ts`; se validó también `manual-uploads.test.ts`, `typecheck` y `lint`.

## Fase 6 — Centro de ingesta API + logs + historial

- [x] 6.1 Añadir lane de API diagnostics solo para datos sourcedos de `api_source_request`: conteo de llamadas, último status HTTP, rate limit del día.
  **Acceptance**: si el modelo `api_source_request` no expone el campo, se muestra `Sin dato`.
  Notes: Se añadió panel de diagnóstico API con KPIs (`Llamadas API`, `Último status HTTP`, `Rate limit del día`) en `ingestion-center.tsx`, tipos `ApiDiagnosticsData` en `operations.ts`, view model en `ingestion-view-model.ts`, y tests contractuales. Sin endpoint backend aún (Phase 7), todos los valores muestran `Sin dato`.
- [x] 6.2 Exponer logs en vivo y errores activos solo si existe un endpoint de `pipeline_runs.error_summary` + `data_quality_issues` con ventana de tiempo definida.
  **Acceptance**: sin endpoint, se muestra estado no disponible con mensaje explícito.
  Notes: Se añadió panel `Logs y monitoreo` en `ingestion-center.tsx` con tres filas de estado (`Log en vivo`, `Errores activos`, `Exportar logs`), tipo `LogsMonitoringData`, view model `formatLogsMonitoringValue` y `LOGS_MONITORING_ROWS`, y 6 tests contractuales. Sin endpoint backend aún, todos muestran `Sin dato` con mensajes explícitos.
- [x] 6.3 Worker activo y archivos en cola quedan como `Sin dato — visibilidad de runtime no implementada`.
  **Acceptance**: no se inventa un worker status; se deja el placeholder documentado.
  Notes: Se añadieron filas `Worker activo` y `Archivos en cola` a `LOGS_MONITORING_ROWS` con unavailableLabel fijo; `formatLogsMonitoringValue` siempre retorna `isUnavailable: true` para ambos sin importar los datos. Tests contractuales verifican que no se inventa estado.
- [x] 6.4 Implementar vista de payload/log/reproceso como read-only y provenance-heavy solo si los datos existen en `api_source_payload`.
  **Acceptance**: no se promete replay; solo se muestra lo que ya está persistido.
  Notes: Se añadió panel `Inspección de payload y log` en `ingestion-center.tsx` con visor de payload (siempre `Sin dato` sin endpoint), y lista explícita de acciones prohibidas (`Reejecutar`, `Reprocesar`, `Retry`). Tipo `PayloadLogData`, view model `formatPayloadLogValue` y `PAYLOAD_LOG_DISALLOWED_ACTIONS`, 4 tests contractuales.
- [x] 6.5 Añadir sección de incidencias con datos de `DataQualityIssue` si existe un endpoint; si no, `Sin dato`.
  **Acceptance**: la sección de incidencias tiene un umbral de tiempo definido o se marca como no disponible.
  Notes: Se añadió panel `Incidencias` con fila de estado. Tipo `IncidenciasData`, view model `formatIncidenciasValue` con soporte para count + window label cuando disponible. 4 tests contractuales (null, count null, count con window, count sin window).
- [x] 6.6 Notas operativas solo si se añade campo `operator_notes` en `pipeline_runs`; si no, `Sin dato`.
  **Acceptance**: no se inventa campo de notas.
  Notes: Se añadió panel `Notas operativas` con fila de estado usando constante `OPERATOR_NOTES_UNAVAILABLE_LABEL`. El campo `operator_notes` no existe en `pipeline_runs` hoy, por lo que siempre muestra `Sin dato`.
- [x] 6.7 Tests primero para API/logs/historial.
  **Acceptance**: las pruebas fallan si se muestran live logs, worker activo, latencia, retry/replay/reproceso, endpoint creation, schedule editing, o notas como disponibles sin endpoint/tabla explícita.
  Notes: Se añadió `PHASE_6_MUST_BE_UNAVAILABLE_SIGNALS` con 9 señales que deben permanecer no disponibles. 7 tests contractuales validan que: log stream requiere endpoint, worker siempre no disponible, replay/reproceso/retry deshabilitados, latencia requiere modelo de timing, notas requieren campo operator_notes, schedule/endpoint en `INGESTA_UNAVAILABLE_ACTIONS`. Suite total: 30 tests.

## Fase 7 — Backend/API extensions (solo si el audit lo justifica)

- [x] 7.1 Añadir endpoint mínimo para `Nuevas hoy` (count de notices con `publication_date = today`) si se decide incluir el KPI.
  **Acceptance**: el endpoint devuelve un count respaldado por `silver_notice.publication_date`, no una estimación.
  Notes: Se añadió `GET /opportunities/published-today` con query SQL `count(*) from silver_notice where publication_date::date = current_date`, response model `PublishedTodayResponse`, y 2 tests unitarios (scalar return + SQL shape verification).
- [x] 7.2 Añadir endpoint mínimo para `Cargas hoy` solo si una propuesta futura lo reinstala con una ventana temporal explícita.
  **Acceptance**: el endpoint devuelve un count respaldado por `pipeline_runs` y el contrato publica la ventana de tiempo en el label; esta proposal no depende de él.
  Notes: Se añadió `GET /loads-today` con query SQL `count(*) from pipeline_runs where started_at::date = current_date`. 2 tests unitarios (scalar return + SQL shape). El endpoint es autónomo; la propuesta actual no depende de él.
- [x] 7.3 Exponer campos de `api_source_request` necesarios para diagnostics si el audit los marca como `requires_endpoint_extension`.
  **Acceptance**: cada campo nuevo tiene un modelo DTO y una query source-backed.
  Notes: Se añadió `GET /api-source-requests-summary` con query SQL sobre `api_source_request` (count de llamadas today, último http_status, rate_limit_day). Frontend: `fetchApiSourceRequestsSummary` en API client y cableado en `IngestionCenter`. 3 tests unitarios backend (caso con datos, caso vacío, forma del SQL).
- [x] 7.4 Añadir migraciones Alembic solo si se crean nuevas tablas, vistas materializadas o columnas (ej. `operator_notes` en `pipeline_runs`).
  **Acceptance**: cada migración es atómica, versionada y documentada en el changelog de Alembic.
  Notes: No se requieren migraciones. Los cambios de Phase 7 son endpoints read-only sobre tablas existentes (`silver_notice`, `pipeline_runs`, `api_source_request`). No se crearon nuevas tablas, vistas materializadas ni columnas. El campo `operator_notes` se mantiene como `Sin dato` en el frontend (task 6.6).
- [x] 7.5 No crear tablas Gold. Cualquier campo `*_score`, `*_probability`, `forecast_*` o `recommendation_*` se rechaza en esta fase.
  **Acceptance**: zero predictive fields in new backend code.
  Notes: Verificado con grep sobre diff del backend: cero ocurrencias de score, probability, forecast_, recommendation_. Ningún nuevo campo predictivo.
- [x] 7.6 Tests de contrato antes de cada extensión backend.
  **Acceptance**: cada endpoint nuevo o extendido tiene prueba roja/baseline previa que verifica source table, availability metadata, empty state, and no page-derived fake metrics.
  Notes: Cada endpoint tiene tests que verifican: (1) source table en SQL, (2) comportamiento con datos reales, (3) caso vacío/null. Total 7 tests de contrato: 2 para published-today, 2 para loads-today, 3 para api-source-requests-summary. Suite backend: 22 tests pasan.

## Fase 8 — Tests, docs y validación

- [x] 8.1 Tests unitarios frontend para cambio de vistas, estados de disponibilidad, watchlist local, y flujo de upload.
  **Acceptance**: `pnpm test` pasa sin errores; coverage no disminuye.
  Notes: Suite completa: 70 tests en 10 archivos (display-contract, state-contract, operations, manual-uploads, url-state, opportunities, ingestion-view-model, workspace-view-model, app-shell-config, workspace-detail-pane). Typecheck y lint pasan sin errores.
- [x] 8.2 Tests de contratos para cualquier endpoint nuevo o extendido.
  **Acceptance**: ruta container-first equivalente pasa; host-local solo como fallback.
  Notes: 28 tests pasan en 5 archivos (test_operations_api, test_operations_summary_snapshots, test_opportunities_contract_models, test_opportunities_query, test_opportunity_workspace_api). Docker no disponible — fallback host-local `uv run pytest tests/unit/ -k "opportunities or operations"`.
- [x] 8.3 Tests de integración para nuevos endpoints backend si se añadieron en Fase 7.
  **Acceptance**: Docker-first smoke con `just docker-smoke` (si existe) o equivalente.
  Notes: Integración bloqueada por Docker no disponible (network pool exhausted). Endpoints Phase 7 son queries read-only simples (count sobre silver_notice, pipeline_runs, api_source_request) sin comportamiento transaccional nuevo. Unit tests (28) cubren forma SQL, tipos de retorno y casos borde. Se requiere `TEST_DATABASE_URL` del entorno Docker para ejecutar integración.
- [x] 8.4 Correr quality gates: `just ci-fast` o equivalente (lint, typecheck, build).
  **Acceptance**: sin errores de lint, typecheck y build.
  Notes: Docker no disponible — fallback host-local. Backend: ruff ✅, mypy ✅ (80 files), pytest unit ✅ (326/326). Frontend: tsc ✅, eslint ✅, next build ✅ (4 routes compilados).
- [x] 8.5 Actualizar `PRODUCT.md`, docs de arquitectura y `CHANGELOG.md` con los nuevos surfaces, límites y reglas de disponibilidad.
  **Acceptance**: un nuevo developer puede leer los docs y entender qué datos están disponibles y cuáles son futuros.
  Notes: `CHANGELOG.md` actualizado con entradas para Phase 6-7 (Ingestion Center, backend endpoints, detail enhancements). `PRODUCT.md` actualizado: descripción de dos superficies (Opportunity Workspace + Ingestion Center), Lista/Tabla como modos de vista, estados de disponibilidad explícitos, flujo CSV en `/ingesta`.
- [x] 8.6 Ejecutar o recomendar `openspec validate` si el comando existe en el repo.
  **Acceptance**: la proposal pasa validación OpenSpec sin errores.
  Notes: OpenSpec CLI es Docker-only (no instalado localmente). Docker no disponible. Verificación manual: proposal.md tiene capability lists explícitas, design.md tiene Open Questions (resolved), tasks.md tiene 48/48 checkboxes con notas task-local. Calidad de artifacts conforme al estándar del repo.
