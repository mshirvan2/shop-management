"use client";

import * as React from "react";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from "@tanstack/react-table";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { useQueryParams } from "@/hooks/use-query-params";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export type DataTableColumn<T> = ColumnDef<T> & {
  sortKey?: string;
  className?: string;
};

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  page: number;
  totalPages: number;
  total: number;
  pageSize: number;
  emptyIcon?: LucideIcon;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
}

export function DataTable<T>({
  columns,
  data,
  page,
  totalPages,
  total,
  pageSize,
  emptyIcon,
  emptyTitle = "Nothing here yet",
  emptyDescription,
  emptyAction,
}: DataTableProps<T>) {
  const { get, setParams } = useQueryParams();
  const sort = get("sort");
  const order = get("order");

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualSorting: true,
  });

  function toggleSort(key: string) {
    if (sort !== key) setParams({ sort: key, order: "asc" });
    else if (order === "asc") setParams({ sort: key, order: "desc" });
    else setParams({ sort: null, order: null });
  }

  if (data.length === 0) {
    return (
      <div className="rounded-xl border bg-card p-2">
        <EmptyState
          icon={emptyIcon}
          title={emptyTitle}
          description={emptyDescription}
          action={emptyAction}
        />
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-card">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((hg) => (
            <TableRow key={hg.id} className="hover:bg-transparent">
              {hg.headers.map((header) => {
                const col = header.column.columnDef as DataTableColumn<T>;
                const sortable = !!col.sortKey;
                return (
                  <TableHead key={header.id} className={col.className}>
                    {sortable ? (
                      <button
                        onClick={() => toggleSort(col.sortKey!)}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {sort === col.sortKey ? (
                          order === "asc" ? (
                            <ArrowUp className="h-3 w-3" />
                          ) : (
                            <ArrowDown className="h-3 w-3" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3 w-3 opacity-40" />
                        )}
                      </button>
                    ) : (
                      flexRender(header.column.columnDef.header, header.getContext())
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.map((row) => (
            <TableRow key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <TableCell
                  key={cell.id}
                  className={cn((cell.column.columnDef as DataTableColumn<T>).className)}
                >
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <div className="border-t">
        <Pagination page={page} totalPages={totalPages} total={total} pageSize={pageSize} />
      </div>
    </div>
  );
}
