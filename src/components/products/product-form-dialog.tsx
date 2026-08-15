"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { productSchema, type ProductInput } from "@/validators";
import { createProduct, updateProduct } from "@/actions/products";
import { PRODUCT_UNITS } from "@/lib/constants";
import { profitMargin } from "@/lib/utils";
import type { Product, Category, Supplier } from "@/types";

const NONE = "__none__";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product | null;
  categories: Category[];
  suppliers: Supplier[];
}

export function ProductFormDialog({ open, onOpenChange, product, categories, suppliers }: Props) {
  const router = useRouter();
  const form = useForm<ProductInput>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      sku: "",
      barcode: "",
      categoryId: null,
      supplierId: null,
      purchasePrice: 0,
      sellingPrice: 0,
      stock: 0,
      minimumStock: 0,
      unit: "pcs",
      description: "",
    },
  });

  React.useEffect(() => {
    if (open) {
      form.reset(
        product
          ? {
              name: product.name,
              sku: product.sku,
              barcode: product.barcode,
              categoryId: product.categoryId,
              supplierId: product.supplierId,
              purchasePrice: product.purchasePrice,
              sellingPrice: product.sellingPrice,
              stock: product.stock,
              minimumStock: product.minimumStock,
              unit: product.unit,
              description: product.description,
            }
          : {
              name: "",
              sku: "",
              barcode: "",
              categoryId: null,
              supplierId: null,
              purchasePrice: 0,
              sellingPrice: 0,
              stock: 0,
              minimumStock: 0,
              unit: "pcs",
              description: "",
            }
      );
    }
  }, [open, product, form]);

  const pp = Number(form.watch("purchasePrice")) || 0;
  const sp = Number(form.watch("sellingPrice")) || 0;
  const margin = profitMargin(pp, sp);

  async function onSubmit(values: ProductInput) {
    const res = product ? await updateProduct(product._id, values) : await createProduct(values);
    if (!res.success) return toast({ variant: "destructive", title: "Error", description: res.error });
    toast({ variant: "success", title: res.message ?? "Saved" });
    onOpenChange(false);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{product ? "Edit Product" : "New Product"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-2">
              <Label>Name</Label>
              <Input {...form.register("name")} />
              {form.formState.errors.name && <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>SKU</Label>
              <Input {...form.register("sku")} />
            </div>
            <div className="space-y-2">
              <Label>Barcode</Label>
              <Input {...form.register("barcode")} />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select
                value={form.watch("categoryId") ?? NONE}
                onValueChange={(v) => form.setValue("categoryId", v === NONE ? null : v)}
              >
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>Uncategorized</SelectItem>
                  {categories.map((c) => (
                    <SelectItem key={c._id} value={c._id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Supplier</Label>
              <Select
                value={form.watch("supplierId") ?? NONE}
                onValueChange={(v) => form.setValue("supplierId", v === NONE ? null : v)}
              >
                <SelectTrigger><SelectValue placeholder="Select supplier" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>None</SelectItem>
                  {suppliers.map((s) => (
                    <SelectItem key={s._id} value={s._id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Purchase Price</Label>
              <Input type="number" step="0.01" {...form.register("purchasePrice")} />
            </div>
            <div className="space-y-2">
              <Label>Selling Price</Label>
              <Input type="number" step="0.01" {...form.register("sellingPrice")} />
              <p className="text-xs text-muted-foreground">Profit margin: <span className={margin >= 0 ? "text-success" : "text-destructive"}>{margin}%</span></p>
            </div>
            <div className="space-y-2">
              <Label>{product ? "Stock" : "Opening Stock"}</Label>
              <Input type="number" step="1" {...form.register("stock")} />
            </div>
            <div className="space-y-2">
              <Label>Minimum Stock</Label>
              <Input type="number" step="1" {...form.register("minimumStock")} />
            </div>
            <div className="space-y-2">
              <Label>Unit</Label>
              <Select value={form.watch("unit")} onValueChange={(v) => form.setValue("unit", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PRODUCT_UNITS.map((u) => (
                    <SelectItem key={u} value={u}>{u}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-2 space-y-2">
              <Label>Description</Label>
              <Textarea {...form.register("description")} />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
