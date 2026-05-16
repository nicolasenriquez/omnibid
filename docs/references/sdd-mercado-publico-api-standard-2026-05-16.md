# SDD Reference - Mercado Publico API Standardization (2026-05-16)

## Purpose

Record the source-backed basis for the Mercado Publico API standard document.

## Official Sources Consulted

1. [API de Mercado Publico](https://www.chilecompra.cl/api/)
   - Topic: operational API access and ticket-based usage
   - Decision: treat the API as a live query surface, not a historical warehouse
2. [API Licitaciones PDF](https://api.mercadopublico.cl/documentos/Documentaci%C3%B3n%20API%20Mercado%20Publico%20-%20Licitaciones.pdf)
   - Topic: licitaciones envelope, fields, and contract semantics
   - Decision: standardize on the official licitacion envelope and state vocabulary
3. [API usage examples](https://api.mercadopublico.cl/modules/api.aspx)
   - Topic: discovery modes and query patterns
   - Decision: document active discovery, rolling window, and detail-by-code as the operational modes
4. [Licitaciones module](https://api.mercadopublico.cl/modules/Licitacion.aspx)
   - Topic: field descriptions and licitacion payload structure
   - Decision: keep field-group documentation aligned to the official API names
5. Existing repository docs:
   - `docs/architecture/external_api_ingestion.md`
   - `docs/architecture/data_architecture.md`
   - `docs/architecture/data_model.md`
   - `docs/business/api_contracts_market_public.md`
   - `docs/business/data_sources_downloads_vs_api.md`
   - `docs/business/market_public_domain_overview.md`
   - `docs/business/procurement_lifecycle.md`
   - `docs/runbooks/mercado_publico_api_integration.md`

## Decision

- Add a canonical standard document under `docs/standards/` for the Mercado Publico API.
- Keep the standard focused on licitaciones, operational discovery, deterministic enrichment, and repository-aligned persistence.
- Keep CSV/open-data downloads as the historical source profile and the API as the operational source profile.
- Keep Silver deterministic and non-predictive.

## Validation

- The standard doc was aligned to the current repository contract surface and the existing docs tree.
- Navigation entries were added so future agents can reach the standard from the main docs index and the short API contract summary.
