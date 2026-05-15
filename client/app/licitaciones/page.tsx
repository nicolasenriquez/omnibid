import { AppShell } from "@/src/components/app-shell";
import { OpportunityWorkspace } from "@/src/features/opportunity-workspace/workspace";

export default function LicitacionesPage() {
  return (
    <AppShell
      title="Oportunidades"
      subtitle="Revisión de licitaciones con evidencia source-backed y estado explícito de cobertura."
    >
      <OpportunityWorkspace />
    </AppShell>
  );
}
