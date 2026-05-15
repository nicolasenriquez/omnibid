import type { ReactNode } from "react";

import { cn } from "@/src/lib/cn";
import { AVAILABILITY_LABELS, type UiDataState } from "@/src/components/ui/state-contract";

type EmptyStateProps = {
  title: string;
  description: string;
  state?: Extract<UiDataState, "loading" | "empty" | "error" | "unavailable">;
  action?: ReactNode;
  className?: string;
};

function stateCaption(state: EmptyStateProps["state"]): string {
  switch (state) {
    case "loading":
      return "Cargando";
    case "error":
      return "Error";
    case "unavailable":
      return AVAILABILITY_LABELS.unavailable;
    case "empty":
    default:
      return "Sin resultados";
  }
}

export function EmptyState({
  title,
  description,
  state = "empty",
  action,
  className,
}: EmptyStateProps) {
  return (
    <section className={cn("ui-empty-state", `ui-empty-state--${state}`, className)} aria-live="polite">
      <p className="ui-empty-state__caption">{stateCaption(state)}</p>
      <h3 className="ui-empty-state__title">{title}</h3>
      <p className="ui-empty-state__description">{description}</p>
      {action ? <div className="ui-empty-state__action">{action}</div> : null}
    </section>
  );
}
