"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Pencil, Trash2, MoreHorizontal, Loader2, Wallet } from "lucide-react";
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
import { expenseSchema, type ExpenseInput } from "@/validators";
import { createExpense, updateExpense, deleteExpense } from "@/actions/expenses";
import { EXPENSE_CATEGORIES, PAYMENT_METHODS } from "@/lib/constants";
import { formatDate, toDateInputValue } from "@/lib/utils";
import type { Expense, Paginated } from "@/types";

export function ExpensesClient({ data }: { data: Paginated<Expense> }) {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Expense | null>(null);
  const [deleteId, setDeleteId] = React.useState<string | null>(null);

  const form = useForm<ExpenseInput>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      title: "",
      category: "Miscellaneous",
      amount: 0,
      expenseDate: new Date(),
      paymentMethod: "cash",
      notes: "",
    },
  });

  function openCreate() {
    setEditing(null);
    form.reset({
      title: "",
      category: "Miscellaneous",
      amount: 0,
      expenseDate: new Date(),
      paymentMethod: "cash",
      notes: "",
    });
    setDialogOpen(true);
  }

  function openEdit(e: Expense) {
    setEditing(e);
    form.reset({
      title: e.title,
      category: e.category,
      amount: e.amount,
      expenseDate: new Date(e.expenseDate),
      paymentMethod: e.paymentMethod as ExpenseInput["paymentMethod"],
      notes: e.notes,
    });
    setDialogOpen(true);
  }

  async function onSubmit(values: ExpenseInput) {
    const res = editing ? await updateExpense(editing._id, values) : await createExpense(values);
    if (!res.success) return toast({ variant: "destructive", title: "Error", description: res.error });
    toast({ variant: "success", title: res.message ?? "Saved" });
    setDialogOpen(false);
    router.refresh();
  }

  async function confirmDelete() {
    if (!deleteId) return;
    const res = await deleteExpense(deleteId);
    if (!res.success) return toast({ variant: "destructive", title: "Error", description: res.error });
    toast({ variant: "success", title: "Expense deleted" });
    router.refresh();
  }

  const columns: DataTableColumn<Expense>[] = [
    { accessorKey: "title", header: "Title", sortKey: "title", cell: ({ row }) => <span className="font-medium">{row.original.title}</span> },
    { accessorKey: "category", header: "Category", cell: ({ row }) => <Badge variant="secondary">{row.original.category}</Badge> },
    { accessorKey: "expenseDate", header: "Date", sortKey: "expenseDate", cell: ({ row }) => formatDate(row.original.expenseDate) },
    { accessorKey: "paymentMethod", header: "Method", cell: ({ row }) => <span className="capitalize">{row.original.paymentMethod}</span> },
    { accessorKey: "amount", header: "Amount", sortKey: "amount", className: "text-right", cell: ({ row }) => <Money value={row.original.amount} className="font-semibold" /> },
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
          <Plus className="h-4 w-4" /> New Expense
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={data.rows}
        page={data.page}
        totalPages={data.totalPages}
        total={data.total}
        pageSize={data.pageSize}
        emptyIcon={Wallet}
        emptyTitle="No expenses recorded"
        emptyDescription="Track operating costs to measure true net profit."
        emptyAction={<Button onClick={openCreate}><Plus className="h-4 w-4" /> New Expense</Button>}
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Expense" : "New Expense"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input {...form.register("title")} />
              {form.formState.errors.title && <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={form.watch("category")} onValueChange={(v) => form.setValue("category", v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {EXPENSE_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Amount</Label>
                <Input type="number" step="0.01" {...form.register("amount")} />
                {form.formState.errors.amount && <p className="text-xs text-destructive">{form.formState.errors.amount.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Date</Label>
                <Input
                  type="date"
                  defaultValue={toDateInputValue(form.getValues("expenseDate"))}
                  onChange={(e) => form.setValue("expenseDate", new Date(e.target.value))}
                />
              </div>
              <div className="space-y-2">
                <Label>Payment Method</Label>
                <Select value={form.watch("paymentMethod")} onValueChange={(v) => form.setValue("paymentMethod", v as ExpenseInput["paymentMethod"])}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PAYMENT_METHODS.map((m) => (
                      <SelectItem key={m} value={m} className="capitalize">{m}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea {...form.register("notes")} />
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

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(o) => !o && setDeleteId(null)}
        title="Delete expense?"
        confirmLabel="Delete"
        onConfirm={confirmDelete}
      />
    </>
  );
}
