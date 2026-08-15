"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, Trash2, MoreHorizontal, ShoppingCart } from "lucide-react";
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
import { deletePurchase } from "@/actions/purchases";
import { formatDate } from "@/lib/utils";
import type { Purchase, Paginated } from "@/types";

export function PurchasesClient({ data }: { data: Paginated<Purchase> }) {
  const router = useRouter();
  const [deleteId, setDeleteId] = React.useState<string | null>(null);

  async function confirmDelete() {
    if (!deleteId) return;
    const res = await deletePurchase(deleteId);
    if (!res.success) return toast({ variant: "destructive", title: "Error", description: res.error });
    toast({ variant: "success", title: "Purchase deleted & stock reversed" });
    router.refresh();
  }

  const columns: DataTableColumn<Purchase>[] = [
    {
      accessorKey: "invoiceNo",
      header: "Invoice",
      sortKey: "invoiceNo",
      cell: ({ row }) => (
        <Link href={`/purchases/${row.original._id}`} className="font-medium hover:text-primary">
          {row.original.invoiceNo}
        </Link>
      ),
    },
    { id: "supplier", header: "Supplier", cell: ({ row }) => row.original.supplier?.name ?? "—" },
    { accessorKey: "purchaseDate", header: "Date", sortKey: "purchaseDate", cell: ({ row }) => formatDate(row.original.purchaseDate) },
    { accessorKey: "total", header: "Total", sortKey: "total", className: "text-right", cell: ({ row }) => <Money value={row.original.total} className="font-semibold" /> },
    { accessorKey: "paidAmount", header: "Paid", className: "text-right", cell: ({ row }) => <Money value={row.original.paidAmount} /> },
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
              <Link href={`/purchases/${row.original._id}`}>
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
        emptyIcon={ShoppingCart}
        emptyTitle="No purchases yet"
        emptyDescription="Record a purchase to add stock and track payables."
        emptyAction={<Button asChild><Link href="/purchases/new">New Purchase</Link></Button>}
      />
      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(o) => !o && setDeleteId(null)}
        title="Delete purchase?"
        description="Stock added by this purchase will be reversed and the supplier balance recalculated."
        confirmLabel="Delete"
        onConfirm={confirmDelete}
      />
    </>
  );
}
