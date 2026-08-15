import Link from "next/link";
import { type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, cardSurface } from "@/components/ui/card";

type Tone = "primary" | "success" | "warning" | "danger" | "neutral";

const tones: Record<Tone, string> = {
  primary: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  danger: "bg-destructive/10 text-destructive",
  neutral: "bg-muted text-muted-foreground",
};

interface StatTileProps {
  label: string;
  value: string;
  icon: LucideIcon;
  tone?: Tone;
  hint?: string;
  href?: string;
}

/** Dense secondary metric — a count or a supporting amount. No trend, no delta. */
export function StatTile({ label, value, icon: Icon, tone = "neutral", hint, href }: StatTileProps) {
  const content = (
    <>
      <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", tones[tone])}>
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-xs font-medium text-muted-foreground">{label}</span>
        <span className="block whitespace-nowrap text-lg font-semibold tracking-tight text-foreground">
          {value}
        </span>
        {hint && <span className="block truncate text-[0.6875rem] text-muted-foreground">{hint}</span>}
      </span>
    </>
  );

  const shell = cn(
    "flex items-center gap-3 p-3.5 transition-all",
    href ? "hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md" : "hover:shadow-md"
  );

  if (href) {
    return (
      <Link href={href} aria-label={`${label}: ${value}`} className={cn(cardSurface, shell)}>
        {content}
      </Link>
    );
  }
  return <Card className={shell}>{content}</Card>;
}
