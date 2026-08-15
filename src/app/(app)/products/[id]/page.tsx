import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowUp, SlidersHorizontal, History } from "lucide-react";
import { getProduct, getInventoryHistory } from "@/actions/products";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { formatDateTime, profitMargin } from "@/lib/utils";

export const metadata: Metadata = { title: "Product Details" };
export const dynamic = "force-dynamic";

const typeMeta: Record<string, { label: string; icon: typeof ArrowUp; cls: string }> = {
  in: { label: "Stock In", icon: ArrowUp, cls: "text-success" },
  out: { label: "Stock Out", icon: ArrowDown, cls: "text-destructive" },
  adjustment: { label: "Adjustment", icon: SlidersHorizontal, cls: "text-warning" },
};

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, history] = await Promise.all([getProduct(id), getInventoryHistory(id)]);
  if (!product) notFound();

  const margin = profitMargin(product.purchasePrice, product.sellingPrice);

  return (
    <div className="space-y-6">
      <PageHeader
        title={product.name}
        description={product.description || "Product details & inventory movement"}
        breadcrumbs={[{ label: "Products", href: "/products" }, { label: product.name }]}
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card className="p-5">
          <p className="text-sm text-muted-foreground">Purchase Price</p>
          <Money value={product.purchasePrice} className="text-2xl font-bold" />
        </Card>
        <Card className="p-5">
          <p className="text-sm text-muted-foreground">Selling Price</p>
          <Money value={product.sellingPrice} className="text-2xl font-bold" />
          <p className="mt-1 text-xs">Margin: <span className={margin >= 0 ? "text-success" : "text-destructive"}>{margin}%</span></p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-muted-foreground">Current Stock</p>
          <p className="text-2xl font-bold">{product.stock} {product.unit}</p>
          {product.stock <= 0 ? (
            <Badge variant="destructive" className="mt-1">Out of stock</Badge>
          ) : product.stock <= product.minimumStock ? (
            <Badge variant="warning" className="mt-1">Low stock</Badge>
          ) : (
            <Badge variant="success" className="mt-1">In stock</Badge>
          )}
        </Card>
        <Card className="p-5">
          <p className="text-sm text-muted-foreground">Inventory Value</p>
          <Money value={product.purchasePrice * product.stock} className="text-2xl font-bold" />
          <p className="mt-1 text-xs text-muted-foreground">Min stock: {product.minimumStock}</p>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" /> Inventory History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {history.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Change</TableHead>
                  <TableHead className="text-right">Previous</TableHead>
                  <TableHead className="text-right">New</TableHead>
                  <TableHead>Reference</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((h) => {
                  const meta = typeMeta[h.type];
                  const Icon = meta.icon;
                  return (
                    <TableRow key={h._id}>
                      <TableCell>{formatDateTime(h.createdAt!)}</TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center gap-1 ${meta.cls}`}>
                          <Icon className="h-4 w-4" /> {meta.label}
                        </span>
                      </TableCell>
                      <TableCell className={`text-right font-medium ${h.quantity >= 0 ? "text-success" : "text-destructive"}`}>
                        {h.quantity >= 0 ? "+" : ""}{h.quantity}
                      </TableCell>
                      <TableCell className="text-right">{h.previousStock}</TableCell>
                      <TableCell className="text-right font-medium">{h.newStock}</TableCell>
                      <TableCell className="capitalize text-muted-foreground">{h.referenceType}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <EmptyState icon={History} title="No movement yet" description="Stock changes will appear here." />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
