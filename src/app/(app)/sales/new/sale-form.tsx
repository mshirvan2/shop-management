"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Loader2, Receipt } from "lucide-react";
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
import { createSale } from "@/actions/sales";
import { useMoney } from "@/components/shared/money";
import { round2, toDateInputValue } from "@/lib/utils";
import { PAYMENT_METHODS } from "@/lib/constants";
import type { Product, Customer } from "@/types";

const NONE = "__none__";

interface Line {
  key: string;
  productId: string;
  qty: number;
  sellingPrice: number;
}

let counter = 0;
const newKey = () => `line-${counter++}`;

export function SaleForm({ products, customers }: { products: Product[]; customers: Customer[] }) {
  const router = useRouter();
  const money = useMoney();
  const productMap = React.useMemo(() => new Map(products.map((p) => [p._id, p])), [products]);

  const [customerId, setCustomerId] = React.useState<string>(NONE);
  const [saleDate, setSaleDate] = React.useState(toDateInputValue());
  const [invoiceNo, setInvoiceNo] = React.useState("");
  const [discount, setDiscount] = React.useState(0);
  const [extraCharges, setExtraCharges] = React.useState(0);
  const [receivedAmount, setReceivedAmount] = React.useState(0);
  const [paymentMethod, setPaymentMethod] = React.useState("cash");
  const [notes, setNotes] = React.useState("");
  const [lines, setLines] = React.useState<Line[]>([{ key: newKey(), productId: "", qty: 1, sellingPrice: 0 }]);
  const [saving, setSaving] = React.useState(false);

  function addLine() {
    setLines((l) => [...l, { key: newKey(), productId: "", qty: 1, sellingPrice: 0 }]);
  }
  function removeLine(key: string) {
    setLines((l) => (l.length > 1 ? l.filter((x) => x.key !== key) : l));
  }
  function updateLine(key: string, patch: Partial<Line>) {
    setLines((l) => l.map((x) => (x.key === key ? { ...x, ...patch } : x)));
  }
  function onSelectProduct(key: string, productId: string) {
    const p = productMap.get(productId);
    updateLine(key, { productId, sellingPrice: p ? p.sellingPrice : 0 });
  }

  const computed = lines.map((line) => {
    const product = productMap.get(line.productId);
    const total = round2(line.qty * line.sellingPrice);
    const profit = product ? round2((line.sellingPrice - product.purchasePrice) * line.qty) : 0;
    return { line, product, total, profit };
  });

  const subtotal = round2(computed.reduce((s, c) => s + c.total, 0));
  const total = round2(subtotal - discount + extraCharges);
  const grossProfit = round2(computed.reduce((s, c) => s + c.profit, 0) - discount);
  const remaining = round2(total - receivedAmount);

  async function submit() {
    const items = lines
      .filter((l) => l.productId && l.qty > 0)
      .map((l) => ({ productId: l.productId, qty: l.qty, sellingPrice: l.sellingPrice }));
    if (!items.length) return toast({ variant: "destructive", title: "Add at least one product" });

    setSaving(true);
    const res = await createSale({
      customerId: customerId === NONE ? null : customerId,
      invoiceNo,
      saleDate,
      discount,
      extraCharges,
      receivedAmount,
      paymentMethod,
      notes,
      items,
    });
    setSaving(false);
    if (!res.success) return toast({ variant: "destructive", title: "Error", description: res.error });
    toast({ variant: "success", title: "Sale recorded" });
    router.push(`/sales/${res.data.id}`);
    router.refresh();
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>Invoice Details</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Customer</Label>
              <Select value={customerId} onValueChange={setCustomerId}>
                <SelectTrigger><SelectValue placeholder="Walk-in customer" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>Walk-in customer</SelectItem>
                  {customers.map((c) => (
                    <SelectItem key={c._id} value={c._id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Sale Date</Label>
              <Input type="date" value={saleDate} onChange={(e) => setSaleDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Invoice No (optional)</Label>
              <Input value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)} placeholder="Auto-generated" />
            </div>
            <div className="space-y-2">
              <Label>Payment Method</Label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PAYMENT_METHODS.map((m) => (
                    <SelectItem key={m} value={m} className="capitalize">{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
                  <TableHead className="w-32">Price</TableHead>
                  <TableHead className="w-32 text-right">Total</TableHead>
                  <TableHead className="w-10"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {computed.map(({ line, product, total }) => (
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
                      {product && line.qty > product.stock && (
                        <p className="mt-1 text-xs text-destructive">Only {product.stock} in stock</p>
                      )}
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        min="1"
                        value={line.qty}
                        onChange={(e) => updateLine(line.key, { qty: Number(e.target.value) })}
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        step="0.01"
                        value={line.sellingPrice}
                        onChange={(e) => updateLine(line.key, { sellingPrice: Number(e.target.value) })}
                      />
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
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional notes for this invoice" />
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
              <span className="text-muted-foreground">Received</span>
              <Input type="number" step="0.01" className="w-28 text-right" value={receivedAmount} onChange={(e) => setReceivedAmount(Number(e.target.value))} />
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Remaining</span>
              <span className={remaining > 0 ? "font-medium text-warning" : "font-medium text-success"}>{money(remaining)}</span>
            </div>
            <div className="flex justify-between rounded-lg bg-success/10 p-3 text-sm">
              <span className="font-medium text-success">Estimated Profit</span>
              <span className="font-bold text-success">{money(grossProfit)}</span>
            </div>
            <Button className="w-full" onClick={submit} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Receipt className="h-4 w-4" />}
              Save Sale
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
