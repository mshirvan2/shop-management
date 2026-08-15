"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Pencil, Trash2, MoreHorizontal, Loader2, Users, Eye, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { PaymentDialog } from "@/components/shared/payment-dialog";
import { Money } from "@/components/shared/money";
import { toast } from "@/hooks/use-toast";
import { customerSchema, type CustomerInput } from "@/validators";
import { createCustomer, updateCustomer, deleteCustomer } from "@/actions/customers";
import type { Customer, Paginated } from "@/types";

export function CustomersClient({ data }: { data: Paginated<Customer> }) {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Customer | null>(null);
  const [deleteId, setDeleteId] = React.useState<string | null>(null);
  const [payFor, setPayFor] = React.useState<Customer | null>(null);

  const form = useForm<CustomerInput>({
    resolver: zodResolver(customerSchema),
    defaultValues: { name: "", phone: "", email: "", address: "", openingBalance: 0, notes: "" },
  });

  function openCreate() {
    setEditing(null);
    form.reset({ name: "", phone: "", email: "", address: "", openingBalance: 0, notes: "" });
    setDialogOpen(true);
  }

  function openEdit(c: Customer) {
    setEditing(c);
    form.reset({
      name: c.name,
      phone: c.phone,
      email: c.email,
      address: c.address,
      openingBalance: c.openingBalance,
      notes: c.notes,
    });
    setDialogOpen(true);
  }

  async function onSubmit(values: CustomerInput) {
    const res = editing ? await updateCustomer(editing._id, values) : await createCustomer(values);
    if (!res.success) return toast({ variant: "destructive", title: "Error", description: res.error });
    toast({ variant: "success", title: res.message ?? "Saved" });
    setDialogOpen(false);
    router.refresh();
  }

  async function confirmDelete() {
    if (!deleteId) return;
    const res = await deleteCustomer(deleteId);
    if (!res.success) return toast({ variant: "destructive", title: "Error", description: res.error });
    toast({ variant: "success", title: "Customer deleted" });
    router.refresh();
  }

  const columns: DataTableColumn<Customer>[] = [
    {
      accessorKey: "name",
      header: "Customer",
      sortKey: "name",
      cell: ({ row }) => (
        <Link href={`/customers/${row.original._id}`} className="font-medium hover:text-primary">
          {row.original.name}
        </Link>
      ),
    },
    { accessorKey: "phone", header: "Phone", cell: ({ row }) => row.original.phone || "—" },
    { accessorKey: "email", header: "Email", cell: ({ row }) => row.original.email || "—" },
    {
      accessorKey: "currentBalance",
      header: "Balance",
      sortKey: "currentBalance",
      className: "text-right",
      cell: ({ row }) => {
        const bal = row.original.currentBalance;
        return (
          <div className="text-right">
            <Money value={Math.abs(bal)} className="font-semibold" />
            {bal > 0 ? (
              <Badge variant="warning" className="ml-2">Due</Badge>
            ) : bal < 0 ? (
              <Badge variant="success" className="ml-2">Advance</Badge>
            ) : (
              <Badge variant="secondary" className="ml-2">Clear</Badge>
            )}
          </div>
        );
      },
    },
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
              <Link href={`/customers/${row.original._id}`}>
                <Eye className="h-4 w-4" /> Ledger
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setPayFor(row.original)}>
              <CreditCard className="h-4 w-4" /> Receive Payment
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => openEdit(row.original)}>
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
          <Plus className="h-4 w-4" /> New Customer
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={data.rows}
        page={data.page}
        totalPages={data.totalPages}
        total={data.total}
        pageSize={data.pageSize}
        emptyIcon={Users}
        emptyTitle="No customers yet"
        emptyDescription="Add your first customer to start tracking sales and balances."
        emptyAction={<Button onClick={openCreate}><Plus className="h-4 w-4" /> New Customer</Button>}
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Customer" : "New Customer"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 space-y-2">
                <Label>Name</Label>
                <Input {...form.register("name")} />
                {form.formState.errors.name && <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input {...form.register("phone")} />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" {...form.register("email")} />
                {form.formState.errors.email && <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>}
              </div>
              <div className="col-span-2 space-y-2">
                <Label>Address</Label>
                <Input {...form.register("address")} />
              </div>
              <div className="space-y-2">
                <Label>Opening Balance</Label>
                <Input type="number" step="0.01" {...form.register("openingBalance")} />
              </div>
              <div className="col-span-2 space-y-2">
                <Label>Notes</Label>
                <Textarea {...form.register("notes")} />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Save
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {payFor && (
        <PaymentDialog
          open={!!payFor}
          onOpenChange={(o) => !o && setPayFor(null)}
          partyType="customer"
          partyId={payFor._id}
          partyName={payFor.name}
        />
      )}

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(o) => !o && setDeleteId(null)}
        title="Delete customer?"
        description="Customers with sales history cannot be deleted."
        confirmLabel="Delete"
        onConfirm={confirmDelete}
      />
    </>
  );
}
