import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface DeltaProps {
  /** Percent change, or null when there is no comparable prior period. */
  value: number | null;
  /** Names the comparison window, e.g. "vs yesterday". */
  compare?: string;
  /** false for metrics where a rise is bad (expenses, payables). */
  goodWhenUp?: boolean;
  className?: string;
}

/**
 * Direction is carried by an arrow icon AND the signed number, never by color
 * alone — so the good/bad reading survives colorblindness and forced-colors.
 */
export function Delta({ value, compare, goodWhenUp = true, className }: DeltaProps) {
  if (value === null) {
    return (
      <span className={cn("text-xs text-muted-foreground", className)}>
        {compare ? `No ${compare.replace(/^vs\s+/, "")} data` : "No prior data"}
      </span>
    );
  }

  const flat = Math.abs(value) < 0.05;
  const up = value > 0;
  const good = flat ? null : up === goodWhenUp;
  const Icon = flat ? Minus : up ? ArrowUpRight : ArrowDownRight;

  return (
    <span className={cn("inline-flex items-center gap-1 text-xs font-medium", className)}>
      <span
        className={cn(
          "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5",
          good === null && "bg-muted text-muted-foreground",
          good === true && "bg-success/10 text-success",
          good === false && "bg-destructive/10 text-destructive"
        )}
      >
        <Icon className="h-3 w-3" aria-hidden="true" />
        {flat ? "0%" : `${Math.abs(value).toFixed(1)}%`}
      </span>
      {compare && <span className="text-muted-foreground">{compare}</span>}
    </span>
  );
}
