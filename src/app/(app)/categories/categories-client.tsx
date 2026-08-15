"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Pencil, Trash2, MoreHorizontal, Loader2, Tags } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { toast } from "@/hooks/use-toast";
import { categorySchema, type CategoryInput } from "@/validators";
import { createCategory, updateCategory, deleteCategory } from "@/actions/categories";
import { formatDate } from "@/lib/utils";
import type { Category, Paginated } from "@/types";

export function CategoriesClient({ data }: { data: Paginated<Category> }) {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Category | null>(null);
  const [deleteId, setDeleteId] = React.useState<string | null>(null);

  const form = useForm<CategoryInput>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", description: "" },
  });

  function openCreate() {
    setEditing(null);
    form.reset({ name: "", description: "" });
    setDialogOpen(true);
  }

  function openEdit(cat: Category) {
    setEditing(cat);
    form.reset({ name: cat.name, description: cat.description });
    setDialogOpen(true);
  }

  async function onSubmit(values: CategoryInput) {
    const res = editing
      ? await updateCategory(editing._id, values)
      : await createCategory(values);
    if (!res.success) {
      toast({ variant: "destructive", title: "Error", description: res.error });
      return;
    }
    toast({ variant: "success", title: res.message ?? "Saved" });
    setDialogOpen(false);
    router.refresh();
  }

  async function confirmDelete() {
    if (!deleteId) return;
    const res = await deleteCategory(deleteId);
    if (!res.success) {
      toast({ variant: "destructive", title: "Error", description: res.error });
      return;
    }
    toast({ variant: "success", title: "Category deleted" });
    router.refresh();
  }

  const columns: DataTableColumn<Category>[] = [
    { accessorKey: "name", header: "Name", sortKey: "name", cell: ({ row }) => <span className="font-medium">{row.original.name}</span> },
    { accessorKey: "description", header: "Description", cell: ({ row }) => <span className="text-muted-foreground">{row.original.description || "—"}</span> },
    { accessorKey: "createdAt", header: "Created", sortKey: "createdAt", cell: ({ row }) => formatDate(row.original.createdAt!) },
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
          <Plus className="h-4 w-4" /> New Category
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={data.rows}
        page={data.page}
        totalPages={data.totalPages}
        total={data.total}
        pageSize={data.pageSize}
        emptyIcon={Tags}
        emptyTitle="No categories yet"
        emptyDescription="Organize your products by creating categories."
        emptyAction={<Button onClick={openCreate}><Plus className="h-4 w-4" /> New Category</Button>}
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Category" : "New Category"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" {...form.register("name")} />
              {form.formState.errors.name && (
                <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" {...form.register("description")} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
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
        title="Delete category?"
        description="This will permanently remove the category. Products must be reassigned first."
        confirmLabel="Delete"
        onConfirm={confirmDelete}
      />
    </>
  );
}
