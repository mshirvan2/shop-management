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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { createPayment } from "@/actions/payments";
import { PAYMENT_METHODS } from "@/lib/constants";
import { toDateInputValue } from "@/lib/utils";

interface PaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  partyType: "customer" | "supplier";
  partyId: string;
  partyName: string;
}

interface FormValues {
  amount: number;
  paymentMethod: string;
  paymentDate: string;
  reference: string;
  notes: string;
}

export function PaymentDialog({ open, onOpenChange, partyType, partyId, partyName }: PaymentDialogProps) {
  const router = useRouter();
  const isCustomer = partyType === "customer";
  const { register, handleSubmit, setValue, watch, reset, formState } = useForm<FormValues>({
    defaultValues: {
      amount: 0,
      paymentMethod: "cash",
      paymentDate: toDateInputValue(),
      reference: "",
      notes: "",
    },
  });

  async function onSubmit(values: FormValues) {
    const res = await createPayment({
      partyType,
      partyId,
      type: isCustomer ? "in" : "out",
      amount: values.amount,
      paymentMethod: values.paymentMethod,
      paymentDate: values.paymentDate,
      reference: values.reference,
      notes: values.notes,
    });
    if (!res.success) return toast({ variant: "destructive", title: "Error", description: res.error });
    toast({ variant: "success", title: "Payment recorded" });
    reset();
    onOpenChange(false);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isCustomer ? "Receive Payment" : "Pay Supplier"}</DialogTitle>
          <DialogDescription>
            {isCustomer ? "Record a payment received from" : "Record a payment made to"} {partyName}.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Amount</Label>
              <Input type="number" step="0.01" min="0" {...register("amount", { valueAsNumber: true, required: true })} />
            </div>
            <div className="space-y-2">
              <Label>Date</Label>
              <Input type="date" {...register("paymentDate")} />
            </div>
            <div className="space-y-2">
              <Label>Method</Label>
              <Select value={watch("paymentMethod")} onValueChange={(v) => setValue("paymentMethod", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAYMENT_METHODS.map((m) => (
                    <SelectItem key={m} value={m} className="capitalize">
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Reference</Label>
              <Input {...register("reference")} placeholder="Txn / cheque no." />
            </div>
            <div className="col-span-2 space-y-2">
              <Label>Notes</Label>
              <Input {...register("notes")} />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={formState.isSubmitting}>
              {formState.isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Payment
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
