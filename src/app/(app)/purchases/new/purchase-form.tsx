"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Loader2, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "@/hooks/use-toast";
import { createPurchase } from "@/actions/purchases";
import { useMoney } from "@/components/shared/money";
import { round2, toDateInputValue } from "@/lib/utils";
import type { Product, Supplier } from "@/types";

interface Line {
  key: string;
  productId: string;
  qty: number;
  purchasePrice: number;
}

let counter = 0;
const newKey = () => `pline-${counter++}`;

export function PurchaseForm({ products, suppliers }: { products: Product[]; suppliers: Supplier[] }) {
  const router = useRouter();
  const money = useMoney();
  const productMap = React.useMemo(() => new Map(products.map((p) => [p._id, p])), [products]);

  const [supplierId, setSupplierId] = React.useState("");
  const [purchaseDate, setPurchaseDate] = React.useState(toDateInputValue());
  const [invoiceNo, setInvoiceNo] = React.useState("");
  const [discount, setDiscount] = React.useState(0);
  const [extraCharges, setExtraCharges] = React.useState(0);
  const [paidAmount, setPaidAmount] = React.useState(0);
  const [notes, setNotes] = React.useState("");
  const [lines, setLines] = React.useState<Line[]>([{ key: newKey(), productId: "", qty: 1, purchasePrice: 0 }]);
  const [saving, setSaving] = React.useState(false);

  function addLine() {
    setLines((l) => [...l, { key: newKey(), productId: "", qty: 1, purchasePrice: 0 }]);
  }
  function removeLine(key: string) {
    setLines((l) => (l.length > 1 ? l.filter((x) => x.key !== key) : l));
  }
  function updateLine(key: string, patch: Partial<Line>) {
    setLines((l) => l.map((x) => (x.key === key ? { ...x, ...patch } : x)));
  }
  function onSelectProduct(key: string, productId: string) {
    const p = productMap.get(productId);
    updateLine(key, { productId, purchasePrice: p ? p.purchasePrice : 0 });
  }

  const computed = lines.map((line) => ({ line, total: round2(line.qty * line.purchasePrice) }));
  const subtotal = round2(computed.reduce((s, c) => s + c.total, 0));
  const total = round2(subtotal - discount + extraCharges);
  const remaining = round2(total - paidAmount);

  async function submit() {
    if (!supplierId) return toast({ variant: "destructive", title: "Select a supplier" });
    const items = lines
      .filter((l) => l.productId && l.qty > 0)
      .map((l) => ({ productId: l.productId, qty: l.qty, purchasePrice: l.purchasePrice }));
    if (!items.length) return toast({ variant: "destructive", title: "Add at least one product" });

    setSaving(true);
    const res = await createPurchase({
      supplierId,
      invoiceNo,
      purchaseDate,
      discount,
      extraCharges,
      paidAmount,
      notes,
      items,
    });
    setSaving(false);
    if (!res.success) return toast({ variant: "destructive", title: "Error", description: res.error });
    toast({ variant: "success", title: "Purchase recorded" });
    router.push(`/purchases/${res.data.id}`);
    router.refresh();
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Card>
          <CardHeader><CardTitle>Purchase Details</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Supplier</Label>
              <Select value={supplierId} onValueChange={setSupplierId}>
                <SelectTrigger><SelectValue placeholder="Select supplier" /></SelectTrigger>
                <SelectContent>
                  {suppliers.map((s) => (
                    <SelectItem key={s._id} value={s._id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Purchase Date</Label>
              <Input type="date" value={purchaseDate} onChange={(e) => setPurchaseDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Invoice No (optional)</Label>
              <Input value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)} placeholder="Auto-generated" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Products</CardTitle>
            <Button size="sm" variant="outline" onClick={addLine}>
              <Plus className="h-4 w-4" /> Add Line
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[220px]">Product</TableHead>
                  <TableHead className="w-24">Qty</TableHead>
                  <TableHead className="w-32">Cost</TableHead>
                  <TableHead className="w-32 text-right">Total</TableHead>
                  <TableHead className="w-10"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {computed.map(({ line, total }) => (
                  <TableRow key={line.key}>
                    <TableCell>
                      <Select value={line.productId} onValueChange={(v) => onSelectProduct(line.key, v)}>
                        <SelectTrigger><SelectValue placeholder="Select product" /></SelectTrigger>
                        <SelectContent>
                          {products.map((p) => (
                            <SelectItem key={p._id} value={p._id}>
                              {p.name} — {p.stock} {p.unit}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Input type="number" min="1" value={line.qty} onChange={(e) => updateLine(line.key, { qty: Number(e.target.value) })} />
                    </TableCell>
                    <TableCell>
                      <Input type="number" step="0.01" value={line.purchasePrice} onChange={(e) => updateLine(line.key, { purchasePrice: Number(e.target.value) })} />
                    </TableCell>
                    <TableCell className="text-right font-medium">{money(total)}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon-sm" onClick={() => removeLine(line.key)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Notes</CardTitle></CardHeader>
          <CardContent>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional notes" />
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-1">
        <Card className="sticky top-20">
          <CardHeader><CardTitle>Summary</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-medium">{money(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-muted-foreground">Discount</span>
              <Input type="number" step="0.01" className="w-28 text-right" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} />
            </div>
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-muted-foreground">Extra Charges</span>
              <Input type="number" step="0.01" className="w-28 text-right" value={extraCharges} onChange={(e) => setExtraCharges(Number(e.target.value))} />
            </div>
            <div className="flex justify-between border-t pt-3 text-base font-semibold">
              <span>Total</span>
              <span>{money(total)}</span>
            </div>
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-muted-foreground">Paid</span>
              <Input type="number" step="0.01" className="w-28 text-right" value={paidAmount} onChange={(e) => setPaidAmount(Number(e.target.value))} />
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Remaining</span>
              <span className={remaining > 0 ? "font-medium text-warning" : "font-medium text-success"}>{money(remaining)}</span>
            </div>
            <Button className="w-full" onClick={submit} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShoppingCart className="h-4 w-4" />}
              Save Purchase
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
