"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { adjustStock } from "@/actions/products";
import type { Product } from "@/types";

export function StockAdjustDialog({
  open,
  onOpenChange,
  product,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  product: Product;
}) {
  const router = useRouter();
  const { register, handleSubmit, formState } = useForm<{ newStock: number; note: string }>({
    defaultValues: { newStock: product.stock, note: "" },
  });

  async function onSubmit(values: { newStock: number; note: string }) {
    const res = await adjustStock({ productId: product._id, newStock: values.newStock, note: values.note });
    if (!res.success) return toast({ variant: "destructive", title: "Error", description: res.error });
    toast({ variant: "success", title: "Stock adjusted" });
    onOpenChange(false);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Adjust Stock</DialogTitle>
          <DialogDescription>
            {product.name} — current stock: {product.stock} {product.unit}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>New Stock Level</Label>
            <Input type="number" step="1" {...register("newStock", { valueAsNumber: true })} />
          </div>
          <div className="space-y-2">
            <Label>Reason / Note</Label>
            <Input {...register("note")} placeholder="e.g. Stock count correction, damage" />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={formState.isSubmitting}>
              {formState.isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
