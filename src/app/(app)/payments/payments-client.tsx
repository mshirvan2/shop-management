"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Plus, Trash2, MoreHorizontal, Loader2, CreditCard, ArrowDownCircle, ArrowUpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { createPayment, deletePayment } from "@/actions/payments";
import { PAYMENT_METHODS } from "@/lib/constants";
import { formatDate, toDateInputValue } from "@/lib/utils";
import type { Payment, Customer, Supplier, Paginated } from "@/types";

interface Props {
  data: Paginated<Payment>;
  customers: Customer[];
  suppliers: Supplier[];
}

interface FormValues {
  partyType: "customer" | "supplier";
  partyId: string;
  amount: number;
  paymentMethod: string;
  paymentDate: string;
  reference: string;
  notes: string;
}

export function PaymentsClient({ data, customers, suppliers }: Props) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [deleteId, setDeleteId] = React.useState<string | null>(null);

  const { register, handleSubmit, watch, setValue, reset, formState } = useForm<FormValues>({
    defaultValues: {
      partyType: "customer",
      partyId: "",
      amount: 0,
      paymentMethod: "cash",
      paymentDate: toDateInputValue(),
      reference: "",
      notes: "",
    },
  });

  const partyType = watch("partyType");
  const parties = partyType === "customer" ? customers : suppliers;

  function openCreate() {
    reset({
      partyType: "customer",
      partyId: "",
      amount: 0,
      paymentMethod: "cash",
      paymentDate: toDateInputValue(),
      reference: "",
      notes: "",
    });
    setOpen(true);
  }

  async function onSubmit(values: FormValues) {
    if (!values.partyId) return toast({ variant: "destructive", title: "Select a party" });
    const res = await createPayment({
      partyType: values.partyType,
      partyId: values.partyId,
      type: values.partyType === "customer" ? "in" : "out",
      amount: values.amount,
      paymentMethod: values.paymentMethod,
      paymentDate: values.paymentDate,
      reference: values.reference,
      notes: values.notes,
    });
    if (!res.success) return toast({ variant: "destructive", title: "Error", description: res.error });
    toast({ variant: "success", title: "Payment recorded" });
    setOpen(false);
    router.refresh();
  }

  async function confirmDelete() {
    if (!deleteId) return;
    const res = await deletePayment(deleteId);
    if (!res.success) return toast({ variant: "destructive", title: "Error", description: res.error });
    toast({ variant: "success", title: "Payment deleted" });
    router.refresh();
  }

  const columns: DataTableColumn<Payment>[] = [
    { accessorKey: "paymentDate", header: "Date", sortKey: "paymentDate", cell: ({ row }) => formatDate(row.original.paymentDate) },
    { id: "party", header: "Party", cell: ({ row }) => <span className="font-medium">{row.original.party?.name ?? "—"}</span> },
    {
      accessorKey: "type",
      header: "Type",
      cell: ({ row }) =>
        row.original.type === "in" ? (
          <span className="inline-flex items-center gap-1 text-success"><ArrowDownCircle className="h-4 w-4" /> Received</span>
        ) : (
          <span className="inline-flex items-center gap-1 text-destructive"><ArrowUpCircle className="h-4 w-4" /> Paid</span>
        ),
    },
    { accessorKey: "paymentMethod", header: "Method", cell: ({ row }) => <span className="capitalize">{row.original.paymentMethod}</span> },
    { accessorKey: "reference", header: "Reference", cell: ({ row }) => row.original.reference || "—" },
    { accessorKey: "amount", header: "Amount", sortKey: "amount", className: "text-right", cell: ({ row }) => <Money value={row.original.amount} className="font-semibold" /> },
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
          <Plus className="h-4 w-4" /> Record Payment
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={data.rows}
        page={data.page}
        totalPages={data.totalPages}
        total={data.total}
        pageSize={data.pageSize}
        emptyIcon={CreditCard}
        emptyTitle="No payments yet"
        emptyDescription="Record customer receipts and supplier payments here."
        emptyAction={<Button onClick={openCreate}><Plus className="h-4 w-4" /> Record Payment</Button>}
      />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Party Type</Label>
                <Select
                  value={partyType}
                  onValueChange={(v) => {
                    setValue("partyType", v as "customer" | "supplier");
                    setValue("partyId", "");
                  }}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="customer">Customer (Receive)</SelectItem>
                    <SelectItem value="supplier">Supplier (Pay)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{partyType === "customer" ? "Customer" : "Supplier"}</Label>
                <Select value={watch("partyId")} onValueChange={(v) => setValue("partyId", v)}>
                  <SelectTrigger><SelectValue placeholder="Select…" /></SelectTrigger>
                  <SelectContent>
                    {parties.map((p) => (
                      <SelectItem key={p._id} value={p._id}>{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Amount</Label>
                <Input type="number" step="0.01" min="0" {...register("amount", { valueAsNumber: true })} />
              </div>
              <div className="space-y-2">
                <Label>Date</Label>
                <Input type="date" {...register("paymentDate")} />
              </div>
              <div className="space-y-2">
                <Label>Method</Label>
                <Select value={watch("paymentMethod")} onValueChange={(v) => setValue("paymentMethod", v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PAYMENT_METHODS.map((m) => (
                      <SelectItem key={m} value={m} className="capitalize">{m}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Reference</Label>
                <Input {...register("reference")} />
              </div>
              <div className="col-span-2 space-y-2">
                <Label>Notes</Label>
                <Input {...register("notes")} />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={formState.isSubmitting}>
                {formState.isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Payment
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(o) => !o && setDeleteId(null)}
        title="Delete payment?"
        description="Deleting this payment will recalculate the party balance."
        confirmLabel="Delete"
        onConfirm={confirmDelete}
      />
    </>
  );
}
