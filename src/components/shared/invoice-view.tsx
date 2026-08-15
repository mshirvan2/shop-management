"use client";

import { Printer, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useMoney } from "@/components/shared/money";
import { formatDate } from "@/lib/utils";

interface Party {
  name: string;
  phone?: string;
  address?: string;
}

interface Line {
  name: string;
  qty: number;
  unit?: string;
  price: number;
  total: number;
}

interface InvoiceViewProps {
  kind: "sale" | "purchase";
  shop: { shopName: string; address?: string; phone?: string };
  invoiceNo: string;
  date: string;
  party: Party;
  partyLabel: string;
  lines: Line[];
  subtotal: number;
  discount: number;
  extraCharges: number;
  total: number;
  paid: number;
  remaining: number;
  profit?: number;
  notes?: string;
  backHref: string;
}

export function InvoiceView(props: InvoiceViewProps) {
  const money = useMoney();
  const paidLabel = props.kind === "sale" ? "Received" : "Paid";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between print:hidden">
        <Button variant="outline" size="sm" asChild>
          <Link href={props.backHref}>
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
        </Button>
        <Button size="sm" onClick={() => window.print()}>
          <Printer className="h-4 w-4" /> Print Invoice
        </Button>
      </div>

      <Card className="mx-auto max-w-3xl p-8 print:border-0 print:shadow-none" id="invoice">
        <div className="flex items-start justify-between border-b pb-6">
          <div>
            <h2 className="text-2xl font-bold">{props.shop.shopName}</h2>
            {props.shop.address && <p className="text-sm text-muted-foreground">{props.shop.address}</p>}
            {props.shop.phone && <p className="text-sm text-muted-foreground">{props.shop.phone}</p>}
          </div>
          <div className="text-right">
            <p className="text-lg font-semibold uppercase tracking-wide text-muted-foreground">
              {props.kind === "sale" ? "Sales Invoice" : "Purchase Invoice"}
            </p>
            <p className="mt-1 font-mono text-sm">{props.invoiceNo}</p>
            <p className="text-sm text-muted-foreground">{formatDate(props.date)}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 py-6">
          <div>
            <p className="text-xs font-semibold uppercase text-muted-foreground">{props.partyLabel}</p>
            <p className="font-medium">{props.party.name}</p>
            {props.party.phone && <p className="text-sm text-muted-foreground">{props.party.phone}</p>}
            {props.party.address && <p className="text-sm text-muted-foreground">{props.party.address}</p>}
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Item</TableHead>
              <TableHead className="text-right">Qty</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead className="text-right">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {props.lines.map((l, i) => (
              <TableRow key={i}>
                <TableCell className="font-medium">{l.name}</TableCell>
                <TableCell className="text-right">{l.qty} {l.unit}</TableCell>
                <TableCell className="text-right">{money(l.price)}</TableCell>
                <TableCell className="text-right">{money(l.total)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <div className="mt-6 flex justify-end">
          <div className="w-full max-w-xs space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{money(props.subtotal)}</span>
            </div>
            {props.discount > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Discount</span>
                <span>- {money(props.discount)}</span>
              </div>
            )}
            {props.extraCharges > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Extra Charges</span>
                <span>{money(props.extraCharges)}</span>
              </div>
            )}
            <div className="flex justify-between border-t pt-2 text-base font-bold">
              <span>Total</span>
              <span>{money(props.total)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">{paidLabel}</span>
              <span>{money(props.paid)}</span>
            </div>
            <div className="flex justify-between font-medium">
              <span className="text-muted-foreground">Balance Due</span>
              <span className={props.remaining > 0 ? "text-warning" : "text-success"}>{money(props.remaining)}</span>
            </div>
            {typeof props.profit === "number" && (
              <div className="flex justify-between rounded-md bg-success/10 px-2 py-1 text-success print:bg-transparent">
                <span>Profit</span>
                <span className="font-semibold">{money(props.profit)}</span>
              </div>
            )}
          </div>
        </div>

        {props.notes && (
          <div className="mt-6 border-t pt-4 text-sm">
            <p className="font-medium">Notes</p>
            <p className="text-muted-foreground">{props.notes}</p>
          </div>
        )}

        <p className="mt-8 text-center text-xs text-muted-foreground">Thank you for your business.</p>
      </Card>
    </div>
  );
}
