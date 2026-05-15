import { AppShell } from "@/src/components/app-shell";
import { IngestionCenter } from "@/src/features/ingestion-center/ingestion-center";

export default function IngestaPage() {
  return (
    <AppShell
      title="Centro de Ingesta"
      subtitle="Superficie operativa v1 para resumen de runs y carga CSV acotada."
    >
      <IngestionCenter />
    </AppShell>
  );
}
