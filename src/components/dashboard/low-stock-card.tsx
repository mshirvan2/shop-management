import Link from "next/link";
import { CheckCircle2, PackageX, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn, formatNumber } from "@/lib/utils";

export interface LowStockRow {
  _id: string;
  name: string;
  sku?: string | null;
  stock: number;
  minimumStock: number;
}

/**
 * Restock queue. Severity is carried by an icon + word ("Out of stock" /
 * "Low"), not by color alone, and the numbers are always visible.
 */
export function LowStockCard({ rows }: { rows: LowStockRow[] }) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex-row items-center justify-between space-y-0 p-4 sm:p-5">
        <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
          <AlertTriangle className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          Restock queue
        </CardTitle>
        <Link
          href="/products?stockStatus=low"
          className="text-xs font-medium text-primary transition-colors hover:text-primary/80"
        >
          View all
        </Link>
      </CardHeader>
      <CardContent className="p-4 pt-0 sm:p-5 sm:pt-0">
        {rows.length ? (
          <ul className="-mx-2 divide-y">
            {rows.map((r) => {
              const out = r.stock <= 0;
              const Icon = out ? PackageX : AlertTriangle;
              return (
                <li key={r._id}>
                  <Link
                    href={`/products/${r._id}`}
                    className="flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-accent"
                  >
                    <span
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                        out ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning"
                      )}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-foreground">
                        {r.name}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {out ? "Out of stock" : "Low"} · min {formatNumber(r.minimumStock)}
                        {r.sku ? ` · ${r.sku}` : ""}
                      </span>
                    </span>
                    <span
                      className={cn(
                        "shrink-0 text-sm font-semibold tabular-nums",
                        out ? "text-destructive" : "text-warning"
                      )}
                    >
                      {formatNumber(r.stock)}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="flex items-center gap-3 rounded-lg border border-dashed p-4">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-success" aria-hidden="true" />
            <div>
              <p className="text-sm font-medium">All stock healthy</p>
              <p className="text-xs text-muted-foreground">
                No product is at or below its minimum level.
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
