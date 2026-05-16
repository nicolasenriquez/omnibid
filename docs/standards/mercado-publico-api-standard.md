# Mercado Publico API Standard

## Status

Standard

## Purpose

This document defines the canonical contract Omnibid uses for the Mercado Publico licitaciones API.

It is broader than the short contract summary in `docs/business/api_contracts_market_public.md`:

- the API is an operational, query-oriented source
- monthly CSV downloads remain the historical/batch source of record
- `codigo=CodigoExterno` is the preferred enrichment path
- Silver remains deterministic and non-predictive

## Scope

In scope:

- licitaciones API discovery and detail enrichment
- envelope contract, field groups, and canonical state labels
- deterministic normalization and lineage rules
- current repository mapping into `api_source_*`, `mercado_publico_notice_snapshot`, `normalized_*`, and `silver_*` read models
- data quality and drift handling

Out of scope:

- purchase-order history as a replacement for CSV/open-data backfill
- predictive scoring, ranking, or AI-based recommendations
- frontend behavior and UI wording
- non-licitacion procurement modes unless a separate contract says otherwise

## Official Sources

- [API de Mercado Publico](https://www.chilecompra.cl/api/)
- [API Licitaciones PDF](https://api.mercadopublico.cl/documentos/Documentaci%C3%B3n%20API%20Mercado%20Publico%20-%20Licitaciones.pdf)
- [API usage examples](https://api.mercadopublico.cl/modules/api.aspx)
- [Licitaciones module](https://api.mercadopublico.cl/modules/Licitacion.aspx)
- [Mercado Publico portal overview](https://www.chilecompra.cl/mercado-publico/)
- [Datos de licitaciones y compras abiertas](https://www.chilecompra.cl/datos-de-licitaciones-para-el-desarrollo-de-aplicaciones/)

## Contract Boundary

Treat the API and the CSV downloads as different source profiles:

- API: operational discovery and incremental enrichment
- CSV/open data: historical backfill and large-scale analytics

Do not silently mix the two profiles. If a field or grain exists in one source but not the other, document the difference explicitly.

Within the API, the richest licitacion contract is `codigo=CodigoExterno`. Discovery queries by day or state are useful for finding candidates, but the detail payload is the canonical source for enrichment.

## Query Modes

| Mode | Parameters | Role | Notes |
|---|---|---|---|
| Active discovery | `estado=activas` | Find currently published notices | Good for daily refresh and alerts |
| Rolling window | `fecha=DDMMAAAA` | Reconcile recent publications and changes | Use a small moving window rather than one-off dates |
| State + day | `fecha=...&estado=...` | Auxiliary reconciliation | Useful for drift checks and state transitions |
| Detail by code | `codigo=CodigoExterno` | Full enrichment | Preferred contract for canonicalization |
| Buyer or supplier lookup | `CodigoOrganismo=...` / supplier filters | Operational discovery | Treat as discovery, not history |

The `fecha` parameter is date-based and the official examples use `DDMMAAAA`.

## Envelope Contract

The licitaciones response envelope has four top-level fields:

| Field | Meaning | Standard treatment |
|---|---|---|
| `Cantidad` | Number of licitaciones in the response | Preserve in raw payloads; optionally expose in diagnostics |
| `FechaCreacion` | Query timestamp | Store as API metadata |
| `Version` | API version | Store as API metadata |
| `Listado` | Licitacion array | Expand to one canonical row per licitacion |

Canonicalization must reject or quarantine responses that are structurally invalid, even if the HTTP status is 200.

## Canonical State Contract

The official licitacion states used by Omnibid are:

| `CodigoEstado` | Official state | Canonical normalized label |
|---:|---|---|
| 5 | Publicada | `publicada` |
| 6 | Cerrada | `cerrada` |
| 7 | Desierta | `desierta` |
| 8 | Adjudicada | `adjudicada` |
| 18 | Revocada | `revocada` |
| 19 | Suspendida | `suspendida` |

Rules:

- keep `Publicada` as the source-of-truth label
- do not rewrite it to `Abierta` in storage
- UI copy may say `publicada / abierta` if needed, but the canonical field remains `Publicada`

## Field Groups

### Identity

- `CodigoExterno`
- `Nombre`
- `Descripcion`
- `CodigoEstado`
- `Estado`

### Buyer

- `Comprador.CodigoOrganismo`
- `Comprador.NombreOrganismo`
- `Comprador.RutUnidad`
- `Comprador.CodigoUnidad`
- `Comprador.NombreUnidad`
- `Comprador.DireccionUnidad`
- `Comprador.ComunaUnidad`
- `Comprador.RegionUnidad`
- `Comprador.RutUsuario`
- `Comprador.CodigoUsuario`
- `Comprador.NombreUsuario`
- `Comprador.CargoUsuario`

### Process configuration

- `DiasCierreLicitacion`
- `CodigoTipo`
- `Tipo`
- `TipoConvocatoria`
- `Moneda`
- `Etapas`
- `EstadoEtapas`
- `TomaRazon`
- `EstadoPublicidadOfertas`
- `JustificacionPublicidad`
- `Contrato`
- `Obras`
- `CantidadReclamos`

### Dates

- `Fechas.FechaCreacion`
- `Fechas.FechaCierre`
- `Fechas.FechaInicio`
- `Fechas.FechaFinal`
- `Fechas.FechaPubRespuestas`
- `Fechas.FechaActoAperturaTecnica`
- `Fechas.FechaActoAperturaEconomica`
- `Fechas.FechaPublicacion`
- `Fechas.FechaAdjudicacion`
- `Fechas.FechaEstimadaAdjudicacion`
- `Fechas.FechaSoporteFisico`
- `Fechas.FechaTiempoEvaluacion`
- `Fechas.FechaEstimadaFirma`
- `Fechas.FechasUsuario`
- `Fechas.FechaVisitaTerreno`
- `Fechas.FechaEntregaAntecedentes`

### Commercial conditions

- `Estimacion`
- `FuenteFinanciamiento`
- `VisibilidadMonto`
- `MontoEstimado`
- `UnidadTiempo`
- `UnidadTiempoEvaluacion`
- `Modalidad`
- `TipoPago`
- `SubContratacion`
- `UnidadTiempoDuracionContrato`
- `TiempoDuracionContrato`
- `TipoDuracionContrato`
- `ExtensionPlazo`
- `EsBaseTipo`
- `UnidadTiempoContratoLicitacion`
- `ValorTiempoRenovacion`
- `PeriodoTiempoRenovacion`
- `EsRenovable`

### Award

- `Adjudicacion.Tipo`
- `Adjudicacion.Fecha`
- `Adjudicacion.Numero`
- `Adjudicacion.NumeroOferentes`
- `Adjudicacion.UrlActa`

### Items

- `Items.Cantidad`
- `Items.Listado[].Correlativo`
- `Items.Listado[].CodigoProducto`
- `Items.Listado[].CodigoCategoria`
- `Items.Listado[].Categoria`
- `Items.Listado[].NombreProducto`
- `Items.Listado[].Descripcion`
- `Items.Listado[].UnidadMedida`
- `Items.Listado[].Cantidad`
- `Items.Listado[].Adjudicacion.*`

## Deterministic Normalization Rules

### Text

- trim leading/trailing whitespace
- collapse repeated whitespace
- preserve the original field alongside the normalized copy
- remove accents only in `*_normalizado` fields
- keep source-aligned text untouched in raw columns

### RUT

- remove dots and spaces
- keep the hyphen
- uppercase the verification digit

### Booleans

Accept explicit truthy and falsy representations only, for example:

- truthy: `1`, `"1"`, `true`, `"true"`, `"SI"`, `"Sí"`
- falsy: `0`, `"0"`, `false`, `"false"`, `"NO"`, `"No"`

Everything else should become `NULL` or a quality issue, not a guess.

### Numbers

- integers become integer columns
- quantities and money become numeric columns
- invalid numeric text becomes `NULL` and is logged as a quality issue

### Dates

- parse to `TIMESTAMPTZ`
- invalid or empty timestamps become `NULL`
- if the source does not include a timezone, treat the operational value as Chile time consistently

### Currency

Silver labels currencies; it does not convert them.

## Recommended Canonical Mapping in the Current Repo

The current repository does not persist a separate API Silver schema for licitaciones. Instead, the contract is mapped into the existing read-model stack:

- `api_source_request` for request lineage
- `api_source_payload` for raw body persistence
- `mercado_publico_notice_snapshot` for notice-level API snapshots
- `normalized_licitaciones` for canonical licitacion rows
- `normalized_licitacion_items` for canonical item rows
- `silver_notice` and `silver_notice_line` for the read model and deterministic enrichments
- `silver_notice_purchase_order_link` when notice-to-order evidence exists
- `silver_notice_text_ann`, `silver_notice_line_text_ann`, and `silver_purchase_order_line_text_ann` for reference-only semantic annotations

If a future migration renames a physical table, the logical contract should remain unchanged.

## Deterministic Enrichment Contract

Silver can enrich the API payload with derived facts that are still deterministic and non-predictive.

### Notice-level enrichments

- canonical state label
- `days_publication_to_close`
- `days_creation_to_close`
- `days_close_to_award`
- notice line count
- bidder count
- supplier count
- selected bid count
- awarded line count
- purchase order count
- `has_site_visit`
- `has_physical_document_delivery`
- `requires_toma_razon`
- `is_public_tender`
- `is_private_tender`
- `has_extension_flag`
- `hidden_budget_flag`
- `multiple_stages_flag`

### Buyer-level enrichments

- normalized buyer region and commune
- normalized unit address and names
- buyer identity keys for grouping and deduplication

### Item-level enrichments

- product-code presence
- category-code presence
- description presence
- quantity presence
- award presence per line
- line-level bid and supplier statistics when available

### Commercial and process flags

- visible amount
- amount present
- amount estimable vs non-estimable
- contract type
- payment modality
- time-unit labels
- renewal and extension flags

These enrichments are descriptive. They are not scores, probabilities, recommendations, or forecasts.

## Domain Code Tables

### `CodigoTipo`

| Code | Label |
|---:|---|
| 1 | Publica |
| 2 | Privada |

### `Tipo`

| Code | Meaning |
|---|---|
| `L1` | Public tender, under 100 UTM |
| `LE` | Public tender, 100 to under 1,000 UTM |
| `LP` | Public tender, 1,000 to under 2,000 UTM |
| `LQ` | Public tender, 2,000 to under 5,000 UTM |
| `LR` | Public tender, 5,000 UTM or more |
| `E2` | Private tender, under 100 UTM |
| `CO` | Private tender, 100 to under 1,000 UTM |
| `B2` | Private tender, 1,000 to under 2,000 UTM |
| `H2` | Private tender, 2,000 to under 5,000 UTM |
| `I2` | Private tender, over 5,000 UTM |
| `LS` | Public tender for specialized personal services |

### `TipoConvocatoria`

| Code | Label |
|---:|---|
| 1 | Abierto |
| 0 | Cerrada |

### `Estimacion`

| Code | Meaning |
|---:|---|
| 1 | Presupuesto disponible |
| 2 | Precio referencial |
| 3 | Monto no es posible de estimar |

### `Modalidad`

| Code | Label |
|---:|---|
| 1 | Pago a 30 dias |
| 2 | Pago a 30, 60 y 90 dias |
| 3 | Pago al dia |
| 4 | Pago anual |
| 5 | Pago bimensual |
| 6 | Pago contra entrega conforme |
| 7 | Pagos mensuales |
| 8 | Pago por estado de avance |
| 9 | Pago trimestral |
| 10 | Pago a 60 dias |

### Time units

| Code | Label |
|---:|---|
| 1 | Horas |
| 2 | Dias |
| 3 | Semanas |
| 4 | Meses |
| 5 | Anos |

### `Adjudicacion.Tipo`

| Code | Label |
|---:|---|
| 1 | Autorizacion |
| 2 | Resolucion |
| 3 | Acuerdo |
| 4 | Decreto |
| 5 | Otros |

## Quality and Drift

The standard is fail-fast on required identity and contract fields.

Critical examples:

- missing `CodigoExterno`
- missing `Nombre`
- missing `CodigoEstado`
- invalid `FechaCierre`
- invalid or unknown `Tipo`
- unknown or unsupported `Moneda`
- missing detail payload fields in a payload that should be full detail

Use quality issues to record anomalies rather than silently rewriting them.

Recommended issue families:

- missing identity
- unknown code table value
- invalid date
- invalid numeric
- missing buyer
- missing items
- missing award detail
- payload shape mismatch

## Idempotency and Precedence

Rules:

- `CodigoExterno` is the natural key for licitacion-level records
- item grain is `CodigoExterno + Correlativo`
- detail-by-code rows win over discovery rows for the same notice when both are present
- do not duplicate business rows just because the API was called more than once
- preserve the most informative non-null value when merging compatible payloads

## Validation

Use the operational runbook and smoke checks to validate the contract in practice:

- `docs/runbooks/mercado_publico_api_integration.md`
- `just mp-api-smoke`
- `just mp-api-sync-active`
- `just mp-api-sync-detail`
- `just mp-api-daily-refresh`

Validation should confirm:

- the ticket is valid
- the mode and query parameters resolve to the intended resource
- detail-by-code returns the richer payload
- the canonical state mapping is preserved
- raw lineage survives the snapshot and read-model path

## Related Docs

- `docs/business/api_contracts_market_public.md`
- `docs/business/data_sources_downloads_vs_api.md`
- `docs/business/market_public_domain_overview.md`
- `docs/business/procurement_lifecycle.md`
- `docs/architecture/external_api_ingestion.md`
- `docs/architecture/data_architecture.md`
- `docs/architecture/data_model.md`
- `docs/runbooks/mercado_publico_api_integration.md`
- `docs/architecture/mp_api_pipeline_hardening_audit.md`
- `docs/references/sdd-mercado-publico-api-2026-05-04.md`
- `docs/references/sdd-mercado-publico-api-pipeline-hardening-2026-05-09.md`
- `docs/references/sdd-mercado-publico-api-schema-persistence-canonicalization-2026-05-12.md`
