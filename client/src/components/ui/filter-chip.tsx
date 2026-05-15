import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/src/lib/cn";

type FilterChipProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  selected?: boolean;
};

export function FilterChip({ className, selected = false, type = "button", ...props }: FilterChipProps) {
  return (
    <button
      type={type}
      className={cn("ui-filter-chip", selected && "ui-filter-chip--selected", className)}
      aria-pressed={selected}
      {...props}
    />
  );
}
