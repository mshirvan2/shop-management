import Link from "next/link";
import { type LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/empty-state";
import { formatDate, initials } from "@/lib/utils";

export interface ActivityRow {
  _id: string;
  invoiceNo: string;
  party: string;
  date: string | Date;
  total: string;
  due: boolean;
  href: string;
}

export function ActivityCard({
  title,
  icon,
  rows,
  viewAllHref,
  emptyTitle,
  emptyDescription,
}: {
  title: string;
  icon: LucideIcon;
  rows: ActivityRow[];
  viewAllHref: string;
  emptyTitle: string;
  emptyDescription: string;
}) {
  const Icon = icon;
  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex-row items-center justify-between space-y-0 p-4 sm:p-5">
        <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
          <Icon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          {title}
        </CardTitle>
        <Link
          href={viewAllHref}
          className="text-xs font-medium text-primary transition-colors hover:text-primary/80"
        >
          View all
        </Link>
      </CardHeader>
      <CardContent className="p-4 pt-0 sm:p-5 sm:pt-0">
        {rows.length ? (
          <ul className="-mx-2 divide-y">
            {rows.map((r) => (
              <li key={r._id}>
                <Link
                  href={r.href}
                  className="flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-accent"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-[0.6875rem] font-semibold text-muted-foreground">
                    {initials(r.party) || "—"}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-foreground">
                      {r.party}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {r.invoiceNo} · {formatDate(r.date)}
                    </span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block whitespace-nowrap text-sm font-semibold tabular-nums text-foreground">
                      {r.total}
                    </span>
                    <Badge variant={r.due ? "warning" : "success"} className="mt-0.5">
                      {r.due ? "Due" : "Paid"}
                    </Badge>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={icon} title={emptyTitle} description={emptyDescription} />
        )}
      </CardContent>
    </Card>
  );
}
