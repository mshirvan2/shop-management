import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Receipt, CreditCard } from "lucide-react";
import { getCustomerLedger } from "@/actions/customers";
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

export const metadata: Metadata = { title: "Customer Ledger" };
export const dynamic = "force-dynamic";

export default async function CustomerLedgerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const ledger = await getCustomerLedger(id);
  if (!ledger) notFound();

  const { customer, sales, payments, totals } = ledger;

  return (
    <div className="space-y-6">
      <PageHeader
        title={customer.name}
        description={[customer.phone, customer.email].filter(Boolean).join(" · ") || "Customer ledger"}
        breadcrumbs={[{ label: "Customers", href: "/customers" }, { label: customer.name }]}
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card className="p-5">
          <p className="text-sm text-muted-foreground">Total Sales</p>
          <Money value={totals.totalSales} className="text-2xl font-bold" />
        </Card>
        <Card className="p-5">
          <p className="text-sm text-muted-foreground">Total Paid</p>
          <Money value={totals.totalPaid} className="text-2xl font-bold text-success" />
        </Card>
        <Card className="p-5">
          <p className="text-sm text-muted-foreground">Outstanding</p>
          <Money value={totals.outstanding} className="text-2xl font-bold text-warning" />
        </Card>
        <Card className="p-5">
          <p className="text-sm text-muted-foreground">Profit Generated</p>
          <Money value={totals.profitGenerated} className="text-2xl font-bold text-success" />
        </Card>
      </div>

      <Tabs defaultValue="sales">
        <TabsList>
          <TabsTrigger value="sales">Purchase History ({sales.length})</TabsTrigger>
          <TabsTrigger value="payments">Payments ({payments.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="sales">
          <Card>
            <CardHeader>
              <CardTitle>Sales</CardTitle>
            </CardHeader>
            <CardContent>
              {sales.length ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Invoice</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead className="text-right">Received</TableHead>
                      <TableHead className="text-right">Due</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sales.map((s: any) => (
                      <TableRow key={s._id}>
                        <TableCell>
                          <Link href={`/sales/${s._id}`} className="font-medium hover:text-primary">
                            {s.invoiceNo}
                          </Link>
                        </TableCell>
                        <TableCell>{formatDate(s.saleDate)}</TableCell>
                        <TableCell className="text-right"><Money value={s.total} /></TableCell>
                        <TableCell className="text-right"><Money value={s.receivedAmount} /></TableCell>
                        <TableCell className="text-right"><Money value={s.remainingAmount} /></TableCell>
                        <TableCell>
                          <Badge variant={s.remainingAmount > 0 ? "warning" : "success"}>
                            {s.remainingAmount > 0 ? "Due" : "Paid"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <EmptyState icon={Receipt} title="No sales" description="This customer has no sales yet." />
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
                <EmptyState icon={CreditCard} title="No payments" description="No payments received yet." />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
