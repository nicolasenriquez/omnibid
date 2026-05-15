import { cn } from "@/src/lib/cn";

type StatusTone = "default" | "success" | "warning" | "danger" | "muted";

type StatusBadgeProps = {
  label: string;
  tone?: StatusTone;
  className?: string;
};

export function StatusBadge({ label, tone = "default", className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "ui-status-badge",
        tone !== "default" && `ui-status-badge--${tone}`,
        className,
      )}
    >
      {label}
    </span>
  );
}
