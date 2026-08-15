"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Plus, Pencil, Trash2, MoreHorizontal, Package, Eye, SlidersHorizontal } from "lucide-react";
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
import { ProductFormDialog } from "@/components/products/product-form-dialog";
import { StockAdjustDialog } from "@/components/products/stock-adjust-dialog";
import { Money } from "@/components/shared/money";
import { toast } from "@/hooks/use-toast";
import { deleteProduct } from "@/actions/products";
import { profitMargin } from "@/lib/utils";
import type { Product, Category, Supplier, Paginated } from "@/types";

interface Props {
  data: Paginated<Product>;
  categories: Category[];
  suppliers: Supplier[];
}

function StockBadge({ p }: { p: Product }) {
  if (p.stock <= 0) return <Badge variant="destructive">Out of stock</Badge>;
  if (p.stock <= p.minimumStock) return <Badge variant="warning">Low</Badge>;
  return <Badge variant="success">In stock</Badge>;
}

export function ProductsClient({ data, categories, suppliers }: Props) {
  const router = useRouter();
  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Product | null>(null);
  const [deleteId, setDeleteId] = React.useState<string | null>(null);
  const [adjust, setAdjust] = React.useState<Product | null>(null);

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  async function confirmDelete() {
    if (!deleteId) return;
    const res = await deleteProduct(deleteId);
    if (!res.success) return toast({ variant: "destructive", title: "Error", description: res.error });
    toast({ variant: "success", title: "Product deleted" });
    router.refresh();
  }

  const columns: DataTableColumn<Product>[] = [
    {
      accessorKey: "name",
      header: "Product",
      sortKey: "name",
      cell: ({ row }) => (
        <div>
          <Link href={`/products/${row.original._id}`} className="font-medium hover:text-primary">
            {row.original.name}
          </Link>
          <p className="text-xs text-muted-foreground">
            {row.original.sku ? `SKU ${row.original.sku}` : "No SKU"}
            {row.original.category?.name ? ` · ${row.original.category.name}` : ""}
          </p>
        </div>
      ),
    },
    { accessorKey: "purchasePrice", header: "Cost", sortKey: "purchasePrice", className: "text-right", cell: ({ row }) => <Money value={row.original.purchasePrice} /> },
    { accessorKey: "sellingPrice", header: "Price", sortKey: "sellingPrice", className: "text-right", cell: ({ row }) => <Money value={row.original.sellingPrice} /> },
    {
      id: "margin",
      header: "Margin",
      className: "text-right",
      cell: ({ row }) => {
        const m = profitMargin(row.original.purchasePrice, row.original.sellingPrice);
        return <span className={m >= 0 ? "text-success" : "text-destructive"}>{m}%</span>;
      },
    },
    {
      accessorKey: "stock",
      header: "Stock",
      sortKey: "stock",
      className: "text-right",
      cell: ({ row }) => (
        <div className="text-right">
          <span className="font-medium">{row.original.stock} {row.original.unit}</span>
        </div>
      ),
    },
    { id: "status", header: "Status", cell: ({ row }) => <StockBadge p={row.original} /> },
    {
      id: "actions",
      header: "",
      className: "w-12 text-right",
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href={`/products/${row.original._id}`}>
                <Eye className="h-4 w-4" /> Details
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAdjust(row.original)}>
              <SlidersHorizontal className="h-4 w-4" /> Adjust Stock
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => { setEditing(row.original); setFormOpen(true); }}>
              <Pencil className="h-4 w-4" /> Edit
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
      <div className="flex justify-end">
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> New Product
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={data.rows}
        page={data.page}
        totalPages={data.totalPages}
        total={data.total}
        pageSize={data.pageSize}
        emptyIcon={Package}
        emptyTitle="No products yet"
        emptyDescription="Add products to manage inventory, pricing and profit."
        emptyAction={<Button onClick={openCreate}><Plus className="h-4 w-4" /> New Product</Button>}
      />

      <ProductFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        product={editing}
        categories={categories}
        suppliers={suppliers}
      />

      {adjust && (
        <StockAdjustDialog
          open={!!adjust}
          onOpenChange={(o) => !o && setAdjust(null)}
          product={adjust}
        />
      )}

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(o) => !o && setDeleteId(null)}
        title="Delete product?"
        description="Products used in invoices cannot be deleted."
        confirmLabel="Delete"
        onConfirm={confirmDelete}
      />
    </>
  );
}
