import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShoppingCart, CreditCard } from "lucide-react";
import { getSupplierLedger } from "@/actions/suppliers";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/shared/empty-state";
import { Money } from "@/components/shared/money";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Supplier Ledger" };
export const dynamic = "force-dynamic";

export default async function SupplierLedgerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const ledger = await getSupplierLedger(id);
  if (!ledger) notFound();

  const { supplier, purchases, payments, totals } = ledger;

  return (
    <div className="space-y-6">
      <PageHeader
        title={supplier.name}
        description={[supplier.company, supplier.phone].filter(Boolean).join(" · ") || "Supplier ledger"}
        breadcrumbs={[{ label: "Suppliers", href: "/suppliers" }, { label: supplier.name }]}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm text-muted-foreground">Total Purchases</p>
          <Money value={totals.totalPurchases} className="text-2xl font-bold" />
        </Card>
        <Card className="p-5">
          <p className="text-sm text-muted-foreground">Total Paid</p>
          <Money value={totals.totalPaid} className="text-2xl font-bold text-success" />
        </Card>
        <Card className="p-5">
          <p className="text-sm text-muted-foreground">Outstanding Payable</p>
          <Money value={totals.outstanding} className="text-2xl font-bold text-warning" />
        </Card>
      </div>

      <Tabs defaultValue="purchases">
        <TabsList>
          <TabsTrigger value="purchases">Purchase History ({purchases.length})</TabsTrigger>
          <TabsTrigger value="payments">Payments ({payments.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="purchases">
          <Card>
            <CardHeader>
              <CardTitle>Purchases</CardTitle>
            </CardHeader>
            <CardContent>
              {purchases.length ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Invoice</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead className="text-right">Paid</TableHead>
                      <TableHead className="text-right">Due</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {purchases.map((p: any) => (
                      <TableRow key={p._id}>
                        <TableCell>
                          <Link href={`/purchases/${p._id}`} className="font-medium hover:text-primary">
                            {p.invoiceNo}
                          </Link>
                        </TableCell>
                        <TableCell>{formatDate(p.purchaseDate)}</TableCell>
                        <TableCell className="text-right"><Money value={p.total} /></TableCell>
                        <TableCell className="text-right"><Money value={p.paidAmount} /></TableCell>
                        <TableCell className="text-right"><Money value={p.remainingAmount} /></TableCell>
                        <TableCell>
                          <Badge variant={p.remainingAmount > 0 ? "warning" : "success"}>
                            {p.remainingAmount > 0 ? "Due" : "Paid"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <EmptyState icon={ShoppingCart} title="No purchases" description="No purchases recorded for this supplier." />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments">
          <Card>
            <CardHeader>
              <CardTitle>Payment History</CardTitle>
            </CardHeader>
            <CardContent>
              {payments.length ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead>Reference</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payments.map((p: any) => (
                      <TableRow key={p._id}>
                        <TableCell>{formatDate(p.paymentDate)}</TableCell>
                        <TableCell className="capitalize">{p.paymentMethod}</TableCell>
                        <TableCell>{p.reference || "—"}</TableCell>
                        <TableCell className="text-right font-medium text-success">
                          <Money value={p.amount} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <EmptyState icon={CreditCard} title="No payments" description="No payments made yet." />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
