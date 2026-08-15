import type { Metadata } from "next";
import Link from "next/link";
import {
  Receipt,
  ShoppingCart,
  TrendingUp,
  Wallet,
  PiggyBank,
  Boxes,
  Users,
  Truck,
  Package,
  Tags,
  AlertTriangle,
  PackageX,
  ArrowDownCircle,
  ArrowUpCircle,
  Sun,
  CalendarRange,
  Landmark,
  LibraryBig,
  BarChart3,
  History,
  Plus,
  Scale,
} from "lucide-react";
import { getDashboardData } from "@/actions/dashboard";
import { getCurrentAccount } from "@/lib/session";
import { PageHeader } from "@/components/shared/page-header";
import { Section } from "@/components/dashboard/section";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { StatTile } from "@/components/dashboard/stat-tile";
import { Delta } from "@/components/dashboard/delta";
import { PeriodPerformance } from "@/components/dashboard/period-performance";
import { DashboardCharts } from "@/components/dashboard/charts";
import { ActivityCard } from "@/components/dashboard/activity-card";
import { LowStockCard } from "@/components/dashboard/low-stock-card";
import { Button } from "@/components/ui/button";
import {
  deltaPercent,
  formatCurrency,
  formatCurrencyCompact,
  formatNumber,
} from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [data, account] = await Promise.all([getDashboardData(), getCurrentAccount()]);
  const c = data.cards;
  const t = data.today;
  const currency = account.currency ?? "PKR";
  const money = (n: number) => formatCurrencyCompact(n, currency);
  const exact = (n: number) => formatCurrency(n, currency);

  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  }).format(new Date());

  // The 30-day series doubles as the sparkline source for today's tiles.
  const revenueTrend = data.charts.dailySales.map((d: { revenue: number }) => d.revenue);
  const profitTrend = data.charts.dailySales.map((d: { profit: number }) => d.profit);

  return (
    <div className="space-y-8 pb-4">
      <PageHeader
        title={`Welcome back, ${account.name?.split(" ")[0] ?? "there"} 👋`}
        description="Here's what's happening across your shop today."
        actions={
          <>
            <Button asChild size="sm">
              <Link href="/sales/new">
                <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
                New sale
              </Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link href="/purchases/new">
                <ShoppingCart className="mr-1.5 h-4 w-4" aria-hidden="true" />
                New purchase
              </Link>
            </Button>
          </>
        }
      />

      {/* ── 1. Today ─────────────────────────────────────────────────────── */}
      <Section
        title="Today"
        icon={Sun}
        description="Live trading day, compared with yesterday"
        meta={<span className="font-medium text-foreground">{today}</span>}
        action={{ label: "All sales", href: "/sales" }}
      >
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          <KpiCard
            size="hero"
            label="Revenue today"
            value={money(t.revenue)}
            icon={Receipt}
            tone="revenue"
            href="/sales"
            trend={revenueTrend}
            delta={<Delta value={deltaPercent(t.revenue, t.prev.revenue)} compare="vs yesterday" />}
            hint={`${formatNumber(t.salesCount)} ${t.salesCount === 1 ? "sale" : "sales"}`}
          />
          <KpiCard
            label="Gross profit today"
            value={money(t.profit)}
            icon={TrendingUp}
            tone="profit"
            trend={profitTrend}
            delta={<Delta value={deltaPercent(t.profit, t.prev.profit)} compare="vs yesterday" />}
            hint={`${t.margin.toFixed(1)}% margin`}
          />
          <KpiCard
            label="Net profit today"
            value={money(t.netProfit)}
            icon={PiggyBank}
            tone={t.netProfit >= 0 ? "profit" : "danger"}
            delta={
              <Delta value={deltaPercent(t.netProfit, t.prev.netProfit)} compare="vs yesterday" />
            }
            hint="After today's expenses"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile
            label="Purchases today"
            value={money(t.purchases)}
            icon={ShoppingCart}
            tone="primary"
            hint={`Yesterday ${money(t.prev.purchases)}`}
            href="/purchases"
          />
          <StatTile
            label="Expenses today"
            value={money(t.expenses)}
            icon={Wallet}
            tone="warning"
            hint={`Yesterday ${money(t.prev.expenses)}`}
            href="/expenses"
          />
          <StatTile
            label="Sales recorded"
            value={formatNumber(t.salesCount)}
            icon={Receipt}
            tone="primary"
            href="/sales"
          />
          <StatTile
            label="Inventory value"
            value={money(c.inventoryValue)}
            icon={Boxes}
            tone="neutral"
            hint="At purchase cost"
            href="/products"
          />
        </div>
      </Section>

      {/* ── 2. Performance by period ─────────────────────────────────────── */}
      <Section
        title="Performance"
        icon={CalendarRange}
        description="Pick a window — each figure is compared with the one before it"
        action={{ label: "Full reports", href: "/reports" }}
      >
        <PeriodPerformance periods={data.periods} currency={currency} />
      </Section>

      {/* ── 3. Cash position ─────────────────────────────────────────────── */}
      <Section
        title="Cash position"
        icon={Landmark}
        description="What's owed to you, and what you owe"
        meta={
          <span>
            Net{" "}
            <span className="font-semibold text-foreground">{exact(c.netPosition)}</span>
          </span>
        }
      >
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <KpiCard
            label="Receivables"
            value={money(c.receivables)}
            icon={ArrowDownCircle}
            tone="revenue"
            hint="Owed to you by customers"
            href="/customers"
          />
          <KpiCard
            label="Payables"
            value={money(c.payables)}
            icon={ArrowUpCircle}
            tone="expense"
            hint="You owe suppliers"
            href="/suppliers"
          />
          <KpiCard
            label="Net position"
            value={money(c.netPosition)}
            icon={Scale}
            tone={c.netPosition >= 0 ? "profit" : "danger"}
            hint="Receivables − payables"
            href="/payments"
          />
          <KpiCard
            label="Inventory value"
            value={money(c.inventoryValue)}
            icon={Boxes}
            tone="neutral"
            hint="Capital sitting in stock"
            href="/products"
          />
        </div>
      </Section>

      {/* ── 4. Stock health ─────────────────────────────────────────────── */}
      <Section
        title="Stock health"
        icon={AlertTriangle}
        description="Products at or below their minimum level"
        meta={
          c.lowStock + c.outOfStock === 0 ? (
            <span className="font-medium text-success">All healthy</span>
          ) : (
            <span className="font-medium text-foreground">
              {formatNumber(c.lowStock + c.outOfStock)} need attention
            </span>
          )
        }
        action={{ label: "All products", href: "/products" }}
      >
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
            <StatTile
              label="Low stock"
              value={formatNumber(c.lowStock)}
              icon={AlertTriangle}
              tone="warning"
              hint="At or below minimum"
              href="/products?stockStatus=low"
            />
            <StatTile
              label="Out of stock"
              value={formatNumber(c.outOfStock)}
              icon={PackageX}
              tone="danger"
              hint="Cannot be sold"
              href="/products?stockStatus=out"
            />
          </div>
          <div className="lg:col-span-2">
            <LowStockCard rows={data.lowStockProducts} />
          </div>
        </div>
      </Section>

      {/* ── 5. Catalog & contacts ───────────────────────────────────────── */}
      <Section
        title="Catalog & contacts"
        icon={LibraryBig}
        description="What you sell and who you trade with"
      >
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile
            label="Products"
            value={formatNumber(c.totalProducts)}
            icon={Package}
            tone="primary"
            href="/products"
          />
          <StatTile
            label="Categories"
            value={formatNumber(c.totalCategories)}
            icon={Tags}
            tone="primary"
            href="/categories"
          />
          <StatTile
            label="Customers"
            value={formatNumber(c.totalCustomers)}
            icon={Users}
            tone="primary"
            href="/customers"
          />
          <StatTile
            label="Suppliers"
            value={formatNumber(c.totalSuppliers)}
            icon={Truck}
            tone="primary"
            href="/suppliers"
          />
        </div>
      </Section>

      {/* ── 6. Trends ───────────────────────────────────────────────────── */}
      <Section
        title="Trends"
        icon={BarChart3}
        description="Where revenue and profit are heading"
        action={{ label: "Full reports", href: "/reports" }}
      >
        <DashboardCharts
          dailySales={data.charts.dailySales}
          monthlySales={data.charts.monthlySales}
          topProducts={data.charts.topProducts}
          topCustomers={data.charts.topCustomers}
          currency={currency}
        />
      </Section>

      {/* ── 7. Recent activity ──────────────────────────────────────────── */}
      <Section title="Recent activity" icon={History} description="Latest invoices on both sides">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <ActivityCard
            title="Latest sales"
            icon={Receipt}
            viewAllHref="/sales"
            emptyTitle="No sales yet"
            emptyDescription="Record your first sale to see it here."
            rows={data.latestSales.map((s: any) => ({
              _id: String(s._id),
              invoiceNo: s.invoiceNo,
              party: s.customer?.name ?? "Walk-in",
              date: s.saleDate,
              total: exact(s.total),
              due: s.remainingAmount > 0,
              href: `/sales/${s._id}`,
            }))}
          />
          <ActivityCard
            title="Latest purchases"
            icon={ShoppingCart}
            viewAllHref="/purchases"
            emptyTitle="No purchases yet"
            emptyDescription="Record a purchase to stock up."
            rows={data.latestPurchases.map((p: any) => ({
              _id: String(p._id),
              invoiceNo: p.invoiceNo,
              party: p.supplier?.name ?? "—",
              date: p.purchaseDate,
              total: exact(p.total),
              due: p.remainingAmount > 0,
              href: `/purchases/${p._id}`,
            }))}
          />
        </div>
      </Section>
    </div>
  );
}
