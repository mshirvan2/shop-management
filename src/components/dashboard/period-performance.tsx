"use client";

import { Receipt, TrendingUp, Wallet, PiggyBank, ShoppingBag } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { Delta } from "@/components/dashboard/delta";
import { cn, deltaPercent, formatCurrencyCompact, formatNumber } from "@/lib/utils";

export interface PeriodRow {
  key: string;
  label: string;
  compareLabel: string | null;
  revenue: number;
  profit: number;
  expenses: number;
  netProfit: number;
  orders: number;
  margin: number;
  prev: { revenue: number; profit: number; expenses: number; netProfit: number } | null;
}

/**
 * One period at a time instead of three near-identical rows of cards. Collapses
 * 12 flat tiles into 5 comparable figures the reader can actually scan.
 */
export function PeriodPerformance({
  periods,
  currency,
}: {
  periods: PeriodRow[];
  currency: string;
}) {
  const money = (n: number) => formatCurrencyCompact(n, currency);

  return (
    <Tabs defaultValue={periods[1]?.key ?? periods[0]?.key} className="w-full">
      <TabsList className="h-9 w-full justify-start overflow-x-auto p-1 no-scrollbar sm:w-auto">
        {periods.map((p) => (
          <TabsTrigger key={p.key} value={p.key} className="text-xs sm:text-sm">
            {p.label}
          </TabsTrigger>
        ))}
      </TabsList>

      {periods.map((p) => {
        const compare = p.compareLabel ? `vs ${p.compareLabel}` : undefined;
        return (
          <TabsContent key={p.key} value={p.key} className="mt-3 space-y-3">
            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
              <KpiCard
                label="Revenue"
                value={money(p.revenue)}
                icon={Receipt}
                tone="revenue"
                href="/sales"
                delta={
                  p.prev ? (
                    <Delta value={deltaPercent(p.revenue, p.prev.revenue)} compare={compare} />
                  ) : undefined
                }
                hint={p.prev ? undefined : `${formatNumber(p.orders)} sales`}
              />
              <KpiCard
                label="Gross profit"
                value={money(p.profit)}
                icon={TrendingUp}
                tone="profit"
                href="/reports"
                delta={
                  p.prev ? (
                    <Delta value={deltaPercent(p.profit, p.prev.profit)} compare={compare} />
                  ) : undefined
                }
                hint={`${p.margin.toFixed(1)}% margin`}
              />
              <KpiCard
                label="Expenses"
                value={money(p.expenses)}
                icon={Wallet}
                tone="expense"
                href="/expenses"
                delta={
                  p.prev ? (
                    <Delta
                      value={deltaPercent(p.expenses, p.prev.expenses)}
                      compare={compare}
                      goodWhenUp={false}
                    />
                  ) : undefined
                }
              />
              <KpiCard
                label="Net profit"
                value={money(p.netProfit)}
                icon={PiggyBank}
                tone={p.netProfit >= 0 ? "profit" : "danger"}
                delta={
                  p.prev ? (
                    <Delta value={deltaPercent(p.netProfit, p.prev.netProfit)} compare={compare} />
                  ) : undefined
                }
                hint="Profit − expenses"
              />
            </div>

            <MarginMeter
              label={`${p.label} margin`}
              margin={p.margin}
              orders={p.orders}
              revenue={money(p.revenue)}
            />
          </TabsContent>
        );
      })}
    </Tabs>
  );
}

/** Meter: fill carries severity, the track is a lighter step of the same ramp. */
function MarginMeter({
  label,
  margin,
  orders,
  revenue,
}: {
  label: string;
  margin: number;
  orders: number;
  revenue: string;
}) {
  const pct = Math.max(0, Math.min(100, margin));
  const severity = margin <= 0 ? "danger" : margin < 10 ? "warn" : "ok";

  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <span className="text-xs text-muted-foreground">
          <ShoppingBag className="mr-1 inline h-3 w-3" aria-hidden="true" />
          {formatNumber(orders)} sales · {revenue}
        </span>
      </div>
      <div className="mt-2 flex items-center gap-3">
        <span className="w-14 shrink-0 text-lg font-semibold tabular-nums">
          {margin.toFixed(1)}%
        </span>
        <div
          role="meter"
          aria-valuenow={Math.round(margin)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={label}
          className={cn(
            "h-2 flex-1 overflow-hidden rounded-full",
            severity === "ok" && "bg-success/15",
            severity === "warn" && "bg-warning/15",
            severity === "danger" && "bg-destructive/15"
          )}
        >
          <div
            className={cn(
              "h-full rounded-full transition-all",
              severity === "ok" && "bg-success",
              severity === "warn" && "bg-warning",
              severity === "danger" && "bg-destructive"
            )}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
