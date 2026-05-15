import { AppShell } from "@/src/components/app-shell";
import { EmptyState, KpiCard, Panel, ProgressRow, TimelineRow } from "@/src/components/ui";
import { AVAILABILITY_LABELS } from "@/src/components/ui/state-contract";

export default function IngestaPage() {
  return (
    <AppShell
      title="Centro de Ingesta"
      subtitle="Superficie operativa v1 para separar diagnóstico de ingesta y revisión comercial."
    >
      <main className="ingestion-page">
        <section className="ingestion-grid ingestion-grid--kpi">
          <KpiCard
            label="Ejecuciones recientes"
            value="Sin dato"
            helper="Se conectará a /runs en Fase 5."
            availability="pending_detail"
          />
          <KpiCard
            label="Archivos procesados"
            value="Sin dato"
            helper="Resumen operativo pendiente."
            availability="pending_detail"
          />
          <KpiCard
            label="Freshness snapshot"
            value={AVAILABILITY_LABELS.unavailable}
            helper="Aún no conectado a /datasets/summary."
            availability="not_reported_by_source"
          />
        </section>

        <section className="ingestion-grid ingestion-grid--panels">
          <Panel className="ingestion-panel">
            <h2>Actividad de ingesta</h2>
            <TimelineRow label="Ruta dedicada" value="/ingesta" source="official" />
            <TimelineRow label="Mutaciones permitidas v1" value="CSV preflight + proceso + polling" source="official" />
            <TimelineRow label="Controles orquestadores" value="Sin dato (fuera de alcance)" source="derived" />
          </Panel>

          <Panel className="ingestion-panel">
            <h2>Progreso de habilitación</h2>
            <ProgressRow label="Fase 1 (UI base)" value="En curso" percent={35} />
            <ProgressRow label="Fase 5 (overview + CSV)" value="Pendiente" percent={0} />
            <ProgressRow label="Fase 6 (API/logs)" value="Pendiente" percent={0} />
          </Panel>
        </section>

        <Panel className="ingestion-panel">
          <EmptyState
            title="Centro de ingesta en preparación"
            description="La navegación y los componentes base ya están activos. La conexión de datos operativos se implementa en fases posteriores."
            state="loading"
          />
        </Panel>
      </main>
    </AppShell>
  );
}
