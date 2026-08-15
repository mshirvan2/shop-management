"use client";

import * as React from "react";
import { Loader2, BarChart3 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectGroup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/shared/empty-state";
import { ExportButtons } from "@/components/shared/export-buttons";
import { useMoney } from "@/components/shared/money";
import { DATE_PRESETS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import { runReport, type ReportResult } from "@/actions/reports";

const REPORT_TYPES = [
  { group: "Financial", items: [
    { value: "sales", label: "Sales Report" },
    { value: "purchases", label: "Purchase Report" },
    { value: "expenses", label: "Expense Report" },
    { value: "profit", label: "Profit Report" },
    { value: "net-profit", label: "Net Profit Report" },
    { value: "payments", label: "Payment Report" },
  ]},
  { group: "Parties", items: [
    { value: "customer-profit", label: "Customer Profit" },
    { value: "supplier-purchase", label: "Supplier Purchases" },
    { value: "top-customers", label: "Top Customers" },
    { value: "receivables", label: "Outstanding Receivables" },
    { value: "payables", label: "Outstanding Payables" },
  ]},
  { group: "Inventory", items: [
    { value: "inventory", label: "Inventory Report" },
    { value: "low-stock", label: "Low Stock Report" },
    { value: "top-products", label: "Top Products" },
    { value: "profitable-products", label: "Most Profitable Products" },
  ]},
];

const noDateReports = new Set(["inventory", "low-stock", "receivables", "payables"]);

export function ReportsClient() {
  const money = useMoney();
  const [type, setType] = React.useState("sales");
  const [preset, setPreset] = React.useState("thisMonth");
  const [from, setFrom] = React.useState("");
  const [to, setTo] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<ReportResult | null>(null);

  const usesDate = !noDateReports.has(type);

  const generate = React.useCallback(async () => {
    setLoading(true);
    const res = await runReport({ type, preset, from, to });
    setResult(res);
    setLoading(false);
  }, [type, preset, from, to]);

  React.useEffect(() => {
    generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function fmt(value: unknown, format?: string) {
    if (format === "currency") return money(Number(value) || 0);
    if (format === "date") return formatDate(value as string);
    if (format === "number") return new Intl.NumberFormat().format(Number(value) || 0);
    return String(value ?? "—");
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="flex flex-wrap items-end gap-3 pt-6">
          <div className="space-y-2">
            <Label>Report</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger className="w-[240px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                {REPORT_TYPES.map((g) => (
                  <SelectGroup key={g.group}>
                    <p className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">{g.group}</p>
                    {g.items.map((i) => (
                      <SelectItem key={i.value} value={i.value}>{i.label}</SelectItem>
                    ))}
                  </SelectGroup>
                ))}
              </SelectContent>
            </Select>
          </div>

          {usesDate && (
            <div className="space-y-2">
              <Label>Period</Label>
              <Select value={preset} onValueChange={setPreset}>
                <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {DATE_PRESETS.map((p) => (
                    <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {usesDate && preset === "custom" && (
            <>
              <div className="space-y-2">
                <Label>From</Label>
                <Input type="date" className="w-[150px]" value={from} onChange={(e) => setFrom(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>To</Label>
                <Input type="date" className="w-[150px]" value={to} onChange={(e) => setTo(e.target.value)} />
              </div>
            </>
          )}

          <Button onClick={generate} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <BarChart3 className="h-4 w-4" />}
            Generate
          </Button>

          {result && result.rows.length > 0 && (
            <div className="ml-auto">
              <ExportButtons
                rows={result.rows}
                columns={result.columns.map((c) => ({ key: c.key, label: c.label }))}
                filename={result.title.replace(/\s+/g, "-").toLowerCase()}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {result && result.summary.length > 0 && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-5">
          {result.summary.map((s) => (
            <Card key={s.label} className="p-4">
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p className="text-xl font-bold">
                {s.format === "number" ? new Intl.NumberFormat().format(s.value) : money(s.value)}
              </p>
            </Card>
          ))}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{result?.title ?? "Report"}</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
          ) : result && result.rows.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  {result.columns.map((c) => (
                    <TableHead key={c.key} className={c.format === "currency" || c.format === "number" ? "text-right" : ""}>
                      {c.label}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.rows.map((row, i) => (
                  <TableRow key={i}>
                    {result.columns.map((c) => (
                      <TableCell key={c.key} className={c.format === "currency" || c.format === "number" ? "text-right" : ""}>
                        {fmt(row[c.key], c.format)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
              {result.summary.length > 0 && (
                <TableFooter>
                  <TableRow>
                    <TableCell colSpan={result.columns.length}>
                      <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
                        {result.summary.map((s) => (
                          <span key={s.label}>
                            {s.label}:{" "}
                            <strong>{s.format === "number" ? new Intl.NumberFormat().format(s.value) : money(s.value)}</strong>
                          </span>
                        ))}
                      </div>
                    </TableCell>
                  </TableRow>
                </TableFooter>
              )}
            </Table>
          ) : (
            <EmptyState icon={BarChart3} title="No data" description="No records for the selected report and period." />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
