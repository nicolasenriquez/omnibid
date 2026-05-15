import { cn } from "@/src/lib/cn";

type TimelineRowProps = {
  label: string;
  value: string;
  source?: "official" | "derived";
  className?: string;
};

export function TimelineRow({ label, value, source = "official", className }: TimelineRowProps) {
  return (
    <div className={cn("ui-timeline-row", className)}>
      <div className="ui-timeline-row__main">
        <strong>{label}</strong>
        <span>{value}</span>
      </div>
      <span className={cn("ui-timeline-row__source", `ui-timeline-row__source--${source}`)}>
        {source === "official" ? "Fuente oficial" : "Derivado"}
      </span>
    </div>
  );
}
