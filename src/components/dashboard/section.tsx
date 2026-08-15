import * as React from "react";
import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface SectionProps {
  /** Short category name — the dashboard's top-level grouping. */
  title: string;
  icon: LucideIcon;
  /** Optional one-line explanation of what the group answers. */
  description?: string;
  /** Right-aligned note (a date, a total, a count). */
  meta?: React.ReactNode;
  action?: { label: string; href: string };
  children: React.ReactNode;
  className?: string;
}

export function Section({
  title,
  icon: Icon,
  description,
  meta,
  action,
  children,
  className,
}: SectionProps) {
  return (
    <section className={cn("space-y-3", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b pb-2">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <h2 className="text-[0.8125rem] font-semibold uppercase tracking-[0.08em] text-foreground">
            {title}
          </h2>
          {description && (
            <span className="hidden text-xs text-muted-foreground sm:inline">— {description}</span>
          )}
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {meta}
          {action && (
            <Link
              href={action.href}
              className="inline-flex items-center gap-1 font-medium text-primary transition-colors hover:text-primary/80"
            >
              {action.label}
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
      {children}
    </section>
  );
}
