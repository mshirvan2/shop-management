"use client";

import * as React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, LineChart as LineChartIcon, Table2, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { useCurrencyStore } from "@/store/currency-store";
import { useChartPalette } from "@/components/dashboard/use-chart-palette";
import { cn, formatCompactNumber, formatCurrencyCompact, formatNumber } from "@/lib/utils";

interface DailyPoint {
  date: string;
  revenue: number;
  profit: number;
}
interface MonthlyPoint {
  month: string;
  revenue: number;
  profit: number;
  expenses: number;
}
interface RankRow {
  name: string;
  revenue?: number;
  profit?: number;
  qty?: number;
}

type SeriesKey = "revenue" | "profit" | "expenses";
const SERIES_NAME: Record<SeriesKey, string> = {
  revenue: "Revenue",
  profit: "Gross profit",
  expenses: "Expenses",
};

/* ── chrome ─────────────────────────────────────────────────────────────── */

/**
 * Card shell for a plot: title, an HTML legend (identity never rests on the
 * chart alone), and a chart/table toggle so every value is reachable without
 * hover — the tooltip enhances, it never gates.
 */
function ChartFrame({
  title,
  subtitle,
  series,
  colors,
  table,
  className,
  children,
}: {
  title: string;
  subtitle?: string;
  series?: SeriesKey[];
  colors?: Record<SeriesKey, string>;
  table?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  const [view, setView] = React.useState<"chart" | "table">("chart");

  return (
    <Card className={cn("flex flex-col overflow-hidden", className)}>
      <CardHeader className="flex-row flex-wrap items-start justify-between gap-3 space-y-0 p-4 sm:p-5">
        <div className="space-y-1">
          <CardTitle className="text-sm sm:text-base">{title}</CardTitle>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-3">
          {series && series.length > 1 && colors && (
            <ul className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {series.map((k) => (
                <li key={k} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: colors[k] }}
                  />
                  {SERIES_NAME[k]}
                </li>
              ))}
            </ul>
          )}
          {table && (
            <button
              type="button"
              onClick={() => setView((v) => (v === "chart" ? "table" : "chart"))}
              aria-label={view === "chart" ? "Show data as table" : "Show chart"}
              className="inline-flex h-7 items-center gap-1 rounded-md border px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              {view === "chart" ? (
                <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <LineChartIcon className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {view === "chart" ? "Table" : "Chart"}
            </button>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-4 pt-0 sm:p-5 sm:pt-0">
        {view === "chart" ? children : <div className="max-h-72 overflow-auto">{table}</div>}
      </CardContent>
    </Card>
  );
}

function ChartTooltip({ active, payload, label }: any) {
  const format = useCurrencyStore((s) => s.format);
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border bg-card p-2.5 text-xs shadow-lg">
      <p className="mb-1.5 font-medium text-foreground">{label}</p>
      <ul className="space-y-1">
        {payload.map((p: any) => (
          <li key={p.dataKey} className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: p.color }}
            />
            <span className="flex-1 text-muted-foreground">
              {SERIES_NAME[p.dataKey as SeriesKey] ?? p.dataKey}
            </span>
            <span className="font-semibold tabular-nums text-foreground">{format(p.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DataTable({
  columns,
  rows,
}: {
  columns: string[];
  rows: (string | number)[][];
}) {
  return (
    <table className="w-full text-xs">
      <thead className="sticky top-0 bg-card">
        <tr className="border-b text-left text-muted-foreground">
          {columns.map((c, i) => (
            <th key={c} className={cn("py-2 font-medium", i > 0 && "text-right")}>
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} className="border-b last:border-0">
            {r.map((cell, j) => (
              <td
                key={j}
                className={cn("py-1.5", j > 0 && "text-right font-medium tabular-nums")}
              >
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Nominal categories → one hue for every bar. Length carries the value. */
function RankList({
  rows,
  currency,
  emptyIcon,
  emptyTitle,
  color,
  track,
  secondary,
}: {
  rows: RankRow[];
  currency: string;
  emptyIcon: typeof BarChart3;
  emptyTitle: string;
  color: string;
  track: string;
  secondary?: (r: RankRow) => string;
}) {
  if (!rows.length) {
    return (
      <EmptyState
        icon={emptyIcon}
        title={emptyTitle}
        description="This appears once you record sales."
      />
    );
  }
  const max = Math.max(...rows.map((r) => r.revenue ?? 0), 1);

  return (
    <ol className="space-y-2.5">
      {rows.slice(0, 6).map((r, i) => (
        <li key={r.name} className="space-y-1">
          <div className="flex items-baseline gap-2">
            <span className="w-4 shrink-0 text-xs font-medium tabular-nums text-muted-foreground">
              {i + 1}
            </span>
            <span className="flex-1 truncate text-sm font-medium text-foreground">{r.name}</span>
            {secondary && (
              <span className="shrink-0 text-xs text-muted-foreground">{secondary(r)}</span>
            )}
            <span className="shrink-0 text-sm font-semibold tabular-nums text-foreground">
              {formatCurrencyCompact(r.revenue ?? 0, currency)}
            </span>
          </div>
          <div className="ml-6 h-1.5 overflow-hidden rounded-full" style={{ backgroundColor: track }}>
            <div
              className="h-full rounded-full"
              style={{
                width: `${Math.max(2, ((r.revenue ?? 0) / max) * 100)}%`,
                backgroundColor: color,
              }}
            />
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ── charts ─────────────────────────────────────────────────────────────── */

export function DashboardCharts({
  dailySales,
  monthlySales,
  topProducts,
  topCustomers,
  currency = "PKR",
}: {
  dailySales: DailyPoint[];
  monthlySales: MonthlyPoint[];
  topProducts: RankRow[];
  topCustomers: RankRow[];
  currency?: string;
}) {
  const p = useChartPalette();
  const tick = { fontSize: 11, fill: p.axis };
  const axis = { stroke: p.grid };
  const compact = (v: number) => formatCompactNumber(v);
  const money = (n: number) => formatCurrencyCompact(n, currency);

  // Last non-zero profit point gets the one direct label on the profit line.
  const lastMonth = monthlySales[monthlySales.length - 1];

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      <ChartFrame
        className="xl:col-span-2"
        title="Revenue & gross profit"
        subtitle="Daily, last 30 days"
        series={["revenue", "profit"]}
        colors={p}
        table={
          <DataTable
            columns={["Date", "Revenue", "Gross profit"]}
            rows={dailySales.map((d) => [d.date, money(d.revenue), money(d.profit)])}
          />
        }
      >
        <div className="h-64 sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={dailySales} margin={{ left: -8, right: 12, top: 8, bottom: 0 }}>
              <defs>
                <linearGradient id="dash-rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={p.revenue} stopOpacity={0.18} />
                  <stop offset="100%" stopColor={p.revenue} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="dash-prof" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={p.profit} stopOpacity={0.18} />
                  <stop offset="100%" stopColor={p.profit} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={p.grid} strokeWidth={1} vertical={false} />
              <XAxis
                dataKey="date"
                tick={tick}
                axisLine={axis}
                tickLine={false}
                interval="preserveStartEnd"
                minTickGap={24}
              />
              <YAxis
                tick={tick}
                axisLine={false}
                tickLine={false}
                width={48}
                tickFormatter={compact}
              />
              <Tooltip
                content={<ChartTooltip />}
                cursor={{ stroke: p.axis, strokeWidth: 1, strokeOpacity: 0.4 }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke={p.revenue}
                strokeWidth={2}
                fill="url(#dash-rev)"
                activeDot={{ r: 4, strokeWidth: 2, stroke: p.surface }}
              />
              <Area
                type="monotone"
                dataKey="profit"
                stroke={p.profit}
                strokeWidth={2}
                fill="url(#dash-prof)"
                activeDot={{ r: 4, strokeWidth: 2, stroke: p.surface }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </ChartFrame>

      <ChartFrame
        title="Monthly overview"
        subtitle="Revenue, profit and expenses — last 12 months"
        series={["revenue", "profit", "expenses"]}
        colors={p}
        table={
          <DataTable
            columns={["Month", "Revenue", "Profit", "Expenses"]}
            rows={monthlySales.map((m) => [
              m.month,
              money(m.revenue),
              money(m.profit),
              money(m.expenses),
            ])}
          />
        }
      >
        <div className="h-64 sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={monthlySales}
              margin={{ left: -8, right: 8, top: 8, bottom: 0 }}
              barGap={2}
              barCategoryGap="24%"
            >
              <CartesianGrid stroke={p.grid} strokeWidth={1} vertical={false} />
              <XAxis dataKey="month" tick={tick} axisLine={axis} tickLine={false} minTickGap={8} />
              <YAxis
                tick={tick}
                axisLine={false}
                tickLine={false}
                width={48}
                tickFormatter={compact}
              />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: p.axis, fillOpacity: 0.06 }} />
              <Bar dataKey="revenue" fill={p.revenue} radius={[3, 3, 0, 0]} maxBarSize={14} />
              <Bar dataKey="profit" fill={p.profit} radius={[3, 3, 0, 0]} maxBarSize={14} />
              <Bar dataKey="expenses" fill={p.expenses} radius={[3, 3, 0, 0]} maxBarSize={14} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartFrame>

      <ChartFrame
        title="Gross profit trend"
        subtitle={
          lastMonth ? `Monthly · latest ${lastMonth.month}: ${money(lastMonth.profit)}` : "Monthly"
        }
        table={
          <DataTable
            columns={["Month", "Gross profit"]}
            rows={monthlySales.map((m) => [m.month, money(m.profit)])}
          />
        }
      >
        <div className="h-64 sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthlySales} margin={{ left: -8, right: 16, top: 8, bottom: 0 }}>
              <CartesianGrid stroke={p.grid} strokeWidth={1} vertical={false} />
              <XAxis dataKey="month" tick={tick} axisLine={axis} tickLine={false} minTickGap={8} />
              <YAxis
                tick={tick}
                axisLine={false}
                tickLine={false}
                width={48}
                tickFormatter={compact}
              />
              <Tooltip
                content={<ChartTooltip />}
                cursor={{ stroke: p.axis, strokeWidth: 1, strokeOpacity: 0.4 }}
              />
              <Line
                type="monotone"
                dataKey="profit"
                stroke={p.profit}
                strokeWidth={2}
                strokeLinecap="round"
                dot={false}
                activeDot={{ r: 4, strokeWidth: 2, stroke: p.surface }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </ChartFrame>

      <ChartFrame title="Top products" subtitle="By revenue, all time">
        <RankList
          rows={topProducts}
          currency={currency}
          emptyIcon={BarChart3}
          emptyTitle="No product sales yet"
          color={p.revenue}
          track={p.track}
          secondary={(r) => `${formatNumber(r.qty ?? 0)} sold`}
        />
      </ChartFrame>

      <ChartFrame title="Top customers" subtitle="By revenue, all time">
        <RankList
          rows={topCustomers}
          currency={currency}
          emptyIcon={Users}
          emptyTitle="No customer sales yet"
          color={p.revenue}
          track={p.track}
        />
      </ChartFrame>
    </div>
  );
}
