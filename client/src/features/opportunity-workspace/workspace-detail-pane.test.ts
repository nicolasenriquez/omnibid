import { describe, expect, it } from "vitest";

import {
  BUYER_HISTORY_INSUFFICIENT,
  DAILY_CHANGES_UNAVAILABLE,
  DETAIL_FUTURE_ACTIONS,
  DETAIL_UNAVAILABLE_EVIDENCE,
  DETAIL_UNAVAILABLE_EVIDENCE_MESSAGE,
  RUN_METADATA_UNAVAILABLE,
  buildBuyerHistorySnapshot,
  buildRecentActivityLines,
} from "@/src/features/opportunity-workspace/workspace-detail-pane";
import type { OpportunityDetail } from "@/src/types/opportunities";

function makeDetail(): OpportunityDetail {
  return {
    noticeId: "N-1",
    externalNoticeCode: "1234-1-LP26",
    title: "Servicio de soporte",
    officialStatus: "Publicada",
    derivedStage: "open",
    estimatedAmount: 1200000,
    currencyCode: "CLP",
    buyer: {
      buyerName: "Municipalidad X",
      buyerRegion: "Región Metropolitana de Santiago",
      buyerCommune: "Santiago",
      contractingUnitName: "Depto. Compras",
      contractingUnitCode: "UC-1",
    },
    relationshipSummary: "unconfirmed",
    timeline: [
      { key: "publication", label: "Publicación", date: "2026-05-01", source: "official" },
      { key: "close", label: "Cierre", date: "2026-05-10", source: "official" },
      { key: "award", label: "Adjudicación", date: null, source: "derived" },
    ],
    lines: [],
    offers: [],
    purchaseOrders: [],
  };
}

describe("workspace detail evidence contract", () => {
  it("keeps documents, bases and anexos as explicit unavailable states", () => {
    expect(DETAIL_UNAVAILABLE_EVIDENCE).toEqual([
      { key: "documents", label: "Documentos", value: DETAIL_UNAVAILABLE_EVIDENCE_MESSAGE },
      { key: "bases", label: "Bases", value: DETAIL_UNAVAILABLE_EVIDENCE_MESSAGE },
      { key: "anexos", label: "Anexos", value: DETAIL_UNAVAILABLE_EVIDENCE_MESSAGE },
    ]);
  });

  it("returns insufficient buyer history when purchase-order evidence is missing", () => {
    expect(buildBuyerHistorySnapshot(makeDetail())).toEqual([BUYER_HISTORY_INSUFFICIENT]);
  });

  it("builds buyer history snapshot deterministically from purchase-order evidence", () => {
    const detail = makeDetail();
    detail.purchaseOrders = [
      {
        purchaseOrderCode: "OC-1",
        purchaseOrderStatus: "Creada",
        purchaseOrderCreatedAt: "2026-05-12",
        purchaseOrderAmount: 900000,
        currencyCode: "CLP",
        purchaseOrderItemId: null,
        purchaseOrderItemProductCodeOnu: null,
        purchaseOrderItemNetTotal: null,
        relationshipCertainty: "high",
      },
      {
        purchaseOrderCode: "OC-2",
        purchaseOrderStatus: "Aprobada",
        purchaseOrderCreatedAt: "2026-05-14",
        purchaseOrderAmount: 300000,
        currencyCode: "CLP",
        purchaseOrderItemId: null,
        purchaseOrderItemProductCodeOnu: null,
        purchaseOrderItemNetTotal: null,
        relationshipCertainty: "high",
      },
    ];

    const lines = buildBuyerHistorySnapshot(detail);
    expect(lines).toContain("Órdenes observadas: 2");
    expect(lines.some((line) => line.startsWith("Monto observado:"))).toBe(true);
    expect(
      lines.some((line) => line.startsWith("Última OC observada:") && line.includes("2026")),
    ).toBe(true);
  });

  it("keeps recent activity event-based and marks daily changes unavailable", () => {
    const lines = buildRecentActivityLines(makeDetail());
    expect(lines.some((line) => line.startsWith("Cierre:") && line.includes("2026"))).toBe(true);
    expect(lines.some((line) => line.startsWith("Publicación:") && line.includes("2026"))).toBe(
      true,
    );
    expect(lines).toContain(RUN_METADATA_UNAVAILABLE);
    expect(lines).toContain(DAILY_CHANGES_UNAVAILABLE);
  });

  it("keeps unsupported detail actions as explicit future unavailable states", () => {
    expect(DETAIL_FUTURE_ACTIONS).toEqual([
      "Decision Brief",
      "Por qué revisar",
      "Descargar expediente completo",
      "Alertas avanzadas",
      "Compartir",
      "Comparar",
      "Carpeta",
      "Proveedores drill-down",
    ]);
  });
});
