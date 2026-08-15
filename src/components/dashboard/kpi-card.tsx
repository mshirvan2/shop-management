import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, cardSurface } from "@/components/ui/card";
import { Sparkline } from "@/components/dashboard/sparkline";

type Tone = "revenue" | "profit" | "expense" | "warning" | "danger" | "neutral";

const tones: Record<Tone, { chip: string; ink: string; rail: string }> = {
  revenue: { chip: "bg-primary/10 text-primary", ink: "text-primary", rail: "bg-primary" },
  profit: { chip: "bg-success/10 text-success", ink: "text-success", rail: "bg-success" },
  expense: { chip: "bg-warning/10 text-warning", ink: "text-warning", rail: "bg-warning" },
  warning: { chip: "bg-warning/10 text-warning", ink: "text-warning", rail: "bg-warning" },
  danger: { chip: "bg-destructive/10 text-destructive", ink: "text-destructive", rail: "bg-destructive" },
  neutral: { chip: "bg-muted text-muted-foreground", ink: "text-muted-foreground", rail: "bg-border" },
};

interface KpiCardProps {
  label: string;
  /** Pre-formatted, already compacted so it never wraps mid-number. */
  value: string;
  icon: LucideIcon;
  tone?: Tone;
  /** A <Delta /> or any short secondary line. */
  delta?: React.ReactNode;
  hint?: string;
  /** Trend shape for the same metric; single hue, no labels. */
  trend?: number[];
  href?: string;
  /** `hero` is the one number the view leads with — use it exactly once. */
  size?: "hero" | "default";
  className?: string;
}

export function KpiCard({
  label,
  value,
  icon: Icon,
  tone = "revenue",
  delta,
  hint,
  trend,
  href,
  size = "default",
  className,
}: KpiCardProps) {
  const t = tones[tone];
  const hero = size === "hero";

  const body = (
    <>
      {/* Tone rail — a quiet second channel so category survives grayscale. */}
      <span aria-hidden="true" className={cn("absolute inset-x-0 top-0 h-0.5 opacity-70", t.rail)} />

      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium leading-tight text-muted-foreground">{label}</p>
        <span
          className={cn(
            "flex shrink-0 items-center justify-center rounded-lg",
            t.chip,
            hero ? "h-10 w-10" : "h-8 w-8"
          )}
        >
          <Icon className={hero ? "h-5 w-5" : "h-4 w-4"} aria-hidden="true" />
        </span>
      </div>

      <p
        className={cn(
          // Proportional figures + nowrap: large values must never break across lines.
          "mt-2 whitespace-nowrap font-semibold tracking-tight text-foreground",
          hero ? "text-3xl sm:text-4xl lg:text-5xl" : "text-xl sm:text-2xl"
        )}
      >
        {value}
      </p>

      {(delta || hint) && (
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
          {delta}
          {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
        </div>
      )}

      {trend && trend.length > 1 && (
        <div className={cn("mt-3", t.ink)}>
          <Sparkline data={trend} />
        </div>
      )}

      {href && (
        <ArrowUpRight
          aria-hidden="true"
          className="absolute bottom-4 right-4 h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
        />
      )}
    </>
  );

  const shell = cn(
    "group relative overflow-hidden p-4 transition-all sm:p-5",
    href && "hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md",
    !href && "hover:shadow-md",
    className
  );

  if (href) {
    return (
      <Link href={href} aria-label={`${label}: ${value}`} className={cn(cardSurface, "block", shell)}>
        {body}
      </Link>
    );
  }

  return <Card className={shell}>{body}</Card>;
}
