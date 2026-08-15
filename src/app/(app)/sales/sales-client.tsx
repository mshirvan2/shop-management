"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, Trash2, MoreHorizontal, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Money } from "@/components/shared/money";
import { toast } from "@/hooks/use-toast";
import { deleteSale } from "@/actions/sales";
import { formatDate } from "@/lib/utils";
import type { Sale, Paginated } from "@/types";

export function SalesClient({ data }: { data: Paginated<Sale> }) {
  const router = useRouter();
  const [deleteId, setDeleteId] = React.useState<string | null>(null);

  async function confirmDelete() {
    if (!deleteId) return;
    const res = await deleteSale(deleteId);
    if (!res.success) return toast({ variant: "destructive", title: "Error", description: res.error });
    toast({ variant: "success", title: "Sale deleted & stock restored" });
    router.refresh();
  }

  const columns: DataTableColumn<Sale>[] = [
    {
      accessorKey: "invoiceNo",
      header: "Invoice",
      sortKey: "invoiceNo",
      cell: ({ row }) => (
        <Link href={`/sales/${row.original._id}`} className="font-medium hover:text-primary">
          {row.original.invoiceNo}
        </Link>
      ),
    },
    { id: "customer", header: "Customer", cell: ({ row }) => row.original.customer?.name ?? "Walk-in" },
    { accessorKey: "saleDate", header: "Date", sortKey: "saleDate", cell: ({ row }) => formatDate(row.original.saleDate) },
    { accessorKey: "total", header: "Total", sortKey: "total", className: "text-right", cell: ({ row }) => <Money value={row.original.total} className="font-semibold" /> },
    { accessorKey: "profit", header: "Profit", sortKey: "profit", className: "text-right", cell: ({ row }) => <Money value={row.original.profit} className="text-success" /> },
    { accessorKey: "remainingAmount", header: "Due", className: "text-right", cell: ({ row }) => <Money value={row.original.remainingAmount} /> },
    {
      id: "status",
      header: "Status",
      cell: ({ row }) => (
        <Badge variant={row.original.remainingAmount > 0 ? "warning" : "success"}>
          {row.original.remainingAmount > 0 ? "Due" : "Paid"}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: "",
      className: "w-12 text-right",
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm"><MoreHorizontal className="h-4 w-4" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href={`/sales/${row.original._id}`}>
                <Eye className="h-4 w-4" /> View Invoice
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => setDeleteId(row.original._id)}>
              <Trash2 className="h-4 w-4" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <>
      <DataTable
        columns={columns}
        data={data.rows}
        page={data.page}
        totalPages={data.totalPages}
        total={data.total}
        pageSize={data.pageSize}
        emptyIcon={Receipt}
        emptyTitle="No sales yet"
        emptyDescription="Create your first sales invoice."
        emptyAction={<Button asChild><Link href="/sales/new">New Sale</Link></Button>}
      />
      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(o) => !o && setDeleteId(null)}
        title="Delete sale?"
        description="Stock will be restored and balances recalculated."
        confirmLabel="Delete"
        onConfirm={confirmDelete}
      />
    </>
  );
}
