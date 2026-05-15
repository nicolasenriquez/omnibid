import { cn } from "@/src/lib/cn";

type ProgressRowProps = {
  label: string;
  value: string;
  percent: number;
  className?: string;
};

function clampPercent(value: number): number {
  if (value < 0) {
    return 0;
  }
  if (value > 100) {
    return 100;
  }
  return Math.round(value);
}

export function ProgressRow({ label, value, percent, className }: ProgressRowProps) {
  const safePercent = clampPercent(percent);

  return (
    <div className={cn("ui-progress-row", className)}>
      <div className="ui-progress-row__header">
        <strong>{label}</strong>
        <span>{value}</span>
      </div>
      <div className="ui-progress-row__track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={safePercent}>
        <span className="ui-progress-row__fill" style={{ width: `${safePercent}%` }} />
      </div>
    </div>
  );
}
