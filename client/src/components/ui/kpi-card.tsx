import type { ReactNode } from "react";

import { cn } from "@/src/lib/cn";
import { AVAILABILITY_CAUSE_LABELS } from "@/src/features/opportunity-workspace/display-contract";
import type { OpportunityAvailability } from "@/src/types/opportunities";

type KpiCardProps = {
  label: string;
  value: ReactNode;
  helper?: string | null;
  availability?: OpportunityAvailability;
  className?: string;
};

export function KpiCard({
  label,
  value,
  helper,
  availability = "available",
  className,
}: KpiCardProps) {
  const isUnavailable = availability !== "available";

  return (
    <article className={cn("ui-kpi-card", isUnavailable && "ui-kpi-card--unavailable", className)}>
      <header className="ui-kpi-card__header">
        <span className="ui-kpi-card__label">{label}</span>
        {isUnavailable ? (
          <span className="ui-kpi-card__availability">{AVAILABILITY_CAUSE_LABELS[availability]}</span>
        ) : null}
      </header>
      <strong className="ui-kpi-card__value">{value}</strong>
      {helper ? <p className="ui-kpi-card__helper">{helper}</p> : null}
    </article>
  );
}
