"use server";

import { Types } from "mongoose";
import { connectDB } from "@/lib/mongoose";
import { requireShopId } from "@/lib/session";
import {
  Sale,
  SaleItem,
  Purchase,
  Expense,
  Customer,
  Supplier,
  Product,
  Payment,
} from "@/models";
import { resolveDatePreset } from "@/lib/dates";
import { round2 } from "@/lib/utils";
import { serialize } from "@/lib/action-utils";

export interface ReportParams {
  type: string;
  preset?: string;
  from?: string;
  to?: string;
}

export interface ReportColumn {
  key: string;
  label: string;
  format?: "currency" | "number" | "date" | "text";
}

export interface ReportResult {
  title: string;
  columns: ReportColumn[];
  rows: Record<string, unknown>[];
  summary: { label: string; value: number; format?: "currency" | "number" }[];
}

export async function runReport(params: ReportParams): Promise<ReportResult> {
  const shopIdStr = await requireShopId();
  await connectDB();
  const shopId = new Types.ObjectId(shopIdStr);
  const { from, to } = resolveDatePreset(params.preset ?? "thisMonth", params.from, params.to);

  switch (params.type) {
    case "sales":
      return salesReport(shopId, from, to);
    case "purchases":
      return purchaseReport(shopId, from, to);
    case "expenses":
      return expenseReport(shopId, from, to);
    case "profit":
      return profitReport(shopId, from, to);
    case "net-profit":
      return netProfitReport(shopId, from, to);
    case "customer-profit":
      return customerProfitReport(shopId, from, to);
    case "supplier-purchase":
      return supplierPurchaseReport(shopId, from, to);
    case "inventory":
      return inventoryReport(shopId);
    case "low-stock":
      return lowStockReport(shopId);
    case "payments":
      return paymentReport(shopId, from, to);
    case "receivables":
      return receivablesReport(shopId);
    case "payables":
      return payablesReport(shopId);
    case "top-products":
      return topProductsReport(shopId, from, to);
    case "top-customers":
      return topCustomersReport(shopId, from, to);
    case "profitable-products":
      return profitableProductsReport(shopId, from, to);
    default:
      return salesReport(shopId, from, to);
  }
}

async function salesReport(shopId: Types.ObjectId, from: Date, to: Date): Promise<ReportResult> {
  const rows = await Sale.find({ shopId, saleDate: { $gte: from, $lte: to } })
    .sort({ saleDate: -1 })
    .populate("customer", "name")
    .lean();
  const mapped = rows.map((r) => ({
    invoiceNo: r.invoiceNo,
    saleDate: r.saleDate,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    customer: (r as any).customer?.name ?? "Walk-in",
    total: r.total,
    profit: r.profit,
    receivedAmount: r.receivedAmount,
    remainingAmount: r.remainingAmount,
  }));
  return serialize({
    title: "Sales Report",
    columns: [
      { key: "invoiceNo", label: "Invoice", format: "text" },
      { key: "saleDate", label: "Date", format: "date" },
      { key: "customer", label: "Customer", format: "text" },
      { key: "total", label: "Total", format: "currency" },
      { key: "profit", label: "Profit", format: "currency" },
      { key: "receivedAmount", label: "Received", format: "currency" },
      { key: "remainingAmount", label: "Due", format: "currency" },
    ],
    rows: mapped,
    summary: [
      { label: "Total Sales", value: round2(mapped.reduce((s, r) => s + r.total, 0)), format: "currency" },
      { label: "Total Profit", value: round2(mapped.reduce((s, r) => s + r.profit, 0)), format: "currency" },
      { label: "Received", value: round2(mapped.reduce((s, r) => s + r.receivedAmount, 0)), format: "currency" },
      { label: "Outstanding", value: round2(mapped.reduce((s, r) => s + r.remainingAmount, 0)), format: "currency" },
      { label: "Invoices", value: mapped.length, format: "number" },
    ],
  });
}

async function purchaseReport(shopId: Types.ObjectId, from: Date, to: Date): Promise<ReportResult> {
  const rows = await Purchase.find({ shopId, purchaseDate: { $gte: from, $lte: to } })
    .sort({ purchaseDate: -1 })
    .populate("supplier", "name")
    .lean();
  const mapped = rows.map((r) => ({
    invoiceNo: r.invoiceNo,
    purchaseDate: r.purchaseDate,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    supplier: (r as any).supplier?.name ?? "—",
    total: r.total,
    paidAmount: r.paidAmount,
    remainingAmount: r.remainingAmount,
  }));
  return serialize({
    title: "Purchase Report",
    columns: [
      { key: "invoiceNo", label: "Invoice", format: "text" },
      { key: "purchaseDate", label: "Date", format: "date" },
      { key: "supplier", label: "Supplier", format: "text" },
      { key: "total", label: "Total", format: "currency" },
      { key: "paidAmount", label: "Paid", format: "currency" },
      { key: "remainingAmount", label: "Due", format: "currency" },
    ],
    rows: mapped,
    summary: [
      { label: "Total Purchases", value: round2(mapped.reduce((s, r) => s + r.total, 0)), format: "currency" },
      { label: "Paid", value: round2(mapped.reduce((s, r) => s + r.paidAmount, 0)), format: "currency" },
      { label: "Outstanding", value: round2(mapped.reduce((s, r) => s + r.remainingAmount, 0)), format: "currency" },
      { label: "Invoices", value: mapped.length, format: "number" },
    ],
  });
}

async function expenseReport(shopId: Types.ObjectId, from: Date, to: Date): Promise<ReportResult> {
  const rows = await Expense.find({ shopId, expenseDate: { $gte: from, $lte: to } })
    .sort({ expenseDate: -1 })
    .lean();
  const mapped = rows.map((r) => ({
    title: r.title,
    category: r.category,
    expenseDate: r.expenseDate,
    paymentMethod: r.paymentMethod,
    amount: r.amount,
  }));
  return serialize({
    title: "Expense Report",
    columns: [
      { key: "title", label: "Title", format: "text" },
      { key: "category", label: "Category", format: "text" },
      { key: "expenseDate", label: "Date", format: "date" },
      { key: "paymentMethod", label: "Method", format: "text" },
      { key: "amount", label: "Amount", format: "currency" },
    ],
    rows: mapped,
    summary: [
      { label: "Total Expenses", value: round2(mapped.reduce((s, r) => s + r.amount, 0)), format: "currency" },
      { label: "Entries", value: mapped.length, format: "number" },
    ],
  });
}

async function profitReport(shopId: Types.ObjectId, from: Date, to: Date): Promise<ReportResult> {
  const rows = await Sale.aggregate<{ _id: string; revenue: number; profit: number; orders: number }>([
    { $match: { shopId, saleDate: { $gte: from, $lte: to } } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$saleDate" } },
        revenue: { $sum: "$total" },
        profit: { $sum: "$profit" },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: -1 } },
  ]);
  const mapped = rows.map((r) => ({ date: r._id, orders: r.orders, revenue: r.revenue, profit: r.profit }));
  return serialize({
    title: "Profit Report",
    columns: [
      { key: "date", label: "Date", format: "text" },
      { key: "orders", label: "Orders", format: "number" },
      { key: "revenue", label: "Revenue", format: "currency" },
      { key: "profit", label: "Profit", format: "currency" },
    ],
    rows: mapped,
    summary: [
      { label: "Revenue", value: round2(mapped.reduce((s, r) => s + r.revenue, 0)), format: "currency" },
      { label: "Gross Profit", value: round2(mapped.reduce((s, r) => s + r.profit, 0)), format: "currency" },
    ],
  });
}

async function netProfitReport(shopId: Types.ObjectId, from: Date, to: Date): Promise<ReportResult> {
  const [salesAgg, expAgg] = await Promise.all([
    Sale.aggregate<{ revenue: number; profit: number }>([
      { $match: { shopId, saleDate: { $gte: from, $lte: to } } },
      { $group: { _id: null, revenue: { $sum: "$total" }, profit: { $sum: "$profit" } } },
    ]),
    Expense.aggregate<{ amount: number }>([
      { $match: { shopId, expenseDate: { $gte: from, $lte: to } } },
      { $group: { _id: null, amount: { $sum: "$amount" } } },
    ]),
  ]);
  const revenue = round2(salesAgg[0]?.revenue ?? 0);
  const grossProfit = round2(salesAgg[0]?.profit ?? 0);
  const expenses = round2(expAgg[0]?.amount ?? 0);
  const netProfit = round2(grossProfit - expenses);
  return serialize({
    title: "Net Profit Report",
    columns: [
      { key: "metric", label: "Metric", format: "text" },
      { key: "value", label: "Value", format: "currency" },
    ],
    rows: [
      { metric: "Total Revenue", value: revenue },
      { metric: "Gross Profit", value: grossProfit },
      { metric: "Total Expenses", value: expenses },
      { metric: "Net Profit", value: netProfit },
    ],
    summary: [
      { label: "Gross Profit", value: grossProfit, format: "currency" },
      { label: "Expenses", value: expenses, format: "currency" },
      { label: "Net Profit", value: netProfit, format: "currency" },
    ],
  });
}

async function customerProfitReport(shopId: Types.ObjectId, from: Date, to: Date): Promise<ReportResult> {
  const rows = await SaleItem.aggregate([
    { $match: { shopId } },
    { $lookup: { from: "sales", localField: "saleId", foreignField: "_id", as: "sale" } },
    { $unwind: "$sale" },
    { $match: { "sale.saleDate": { $gte: from, $lte: to }, "sale.customerId": { $ne: null } } },
    {
      $group: {
        _id: "$sale.customerId",
        revenue: { $sum: "$total" },
        profit: { $sum: "$profit" },
      },
    },
    { $lookup: { from: "customers", localField: "_id", foreignField: "_id", as: "customer" } },
    { $unwind: "$customer" },
    { $project: { name: "$customer.name", revenue: 1, profit: 1 } },
    { $sort: { profit: -1 } },
  ]);
  return serialize({
    title: "Customer Profit Report",
    columns: [
      { key: "name", label: "Customer", format: "text" },
      { key: "revenue", label: "Revenue", format: "currency" },
      { key: "profit", label: "Profit", format: "currency" },
    ],
    rows,
    summary: [
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      { label: "Total Profit", value: round2(rows.reduce((s, r: any) => s + r.profit, 0)), format: "currency" },
      { label: "Customers", value: rows.length, format: "number" },
    ],
  });
}

async function supplierPurchaseReport(shopId: Types.ObjectId, from: Date, to: Date): Promise<ReportResult> {
  const rows = await Purchase.aggregate([
    { $match: { shopId, purchaseDate: { $gte: from, $lte: to } } },
    { $group: { _id: "$supplierId", total: { $sum: "$total" }, orders: { $sum: 1 } } },
    { $lookup: { from: "suppliers", localField: "_id", foreignField: "_id", as: "supplier" } },
    { $unwind: "$supplier" },
    { $project: { name: "$supplier.name", total: 1, orders: 1 } },
    { $sort: { total: -1 } },
  ]);
  return serialize({
    title: "Supplier Purchase Report",
    columns: [
      { key: "name", label: "Supplier", format: "text" },
      { key: "orders", label: "Orders", format: "number" },
      { key: "total", label: "Total", format: "currency" },
    ],
    rows,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    summary: [{ label: "Total Purchases", value: round2(rows.reduce((s, r: any) => s + r.total, 0)), format: "currency" }],
  });
}

async function inventoryReport(shopId: Types.ObjectId): Promise<ReportResult> {
  const products = await Product.find({ shopId }).sort({ name: 1 }).lean();
  const mapped = products.map((p) => ({
    name: p.name,
    sku: p.sku,
    stock: p.stock,
    purchasePrice: p.purchasePrice,
    value: round2(p.purchasePrice * p.stock),
  }));
  return serialize({
    title: "Inventory Report",
    columns: [
      { key: "name", label: "Product", format: "text" },
      { key: "sku", label: "SKU", format: "text" },
      { key: "stock", label: "Stock", format: "number" },
      { key: "purchasePrice", label: "Cost", format: "currency" },
      { key: "value", label: "Value", format: "currency" },
    ],
    rows: mapped,
    summary: [
      { label: "Inventory Value", value: round2(mapped.reduce((s, r) => s + r.value, 0)), format: "currency" },
      { label: "Products", value: mapped.length, format: "number" },
    ],
  });
}

async function lowStockReport(shopId: Types.ObjectId): Promise<ReportResult> {
  const products = await Product.find({
    shopId,
    $expr: { $lte: ["$stock", "$minimumStock"] },
  })
    .sort({ stock: 1 })
    .lean();
  const mapped = products.map((p) => ({
    name: p.name,
    sku: p.sku,
    stock: p.stock,
    minimumStock: p.minimumStock,
    status: p.stock <= 0 ? "Out of Stock" : "Low Stock",
  }));
  return serialize({
    title: "Low Stock Report",
    columns: [
      { key: "name", label: "Product", format: "text" },
      { key: "sku", label: "SKU", format: "text" },
      { key: "stock", label: "Stock", format: "number" },
      { key: "minimumStock", label: "Min", format: "number" },
      { key: "status", label: "Status", format: "text" },
    ],
    rows: mapped,
    summary: [{ label: "Products Below Threshold", value: mapped.length, format: "number" }],
  });
}

async function paymentReport(shopId: Types.ObjectId, from: Date, to: Date): Promise<ReportResult> {
  const rows = await Payment.find({ shopId, paymentDate: { $gte: from, $lte: to } })
    .sort({ paymentDate: -1 })
    .lean();
  const mapped = rows.map((r) => ({
    paymentDate: r.paymentDate,
    partyType: r.partyType,
    type: r.type === "in" ? "Received" : "Paid",
    paymentMethod: r.paymentMethod,
    reference: r.reference,
    amount: r.amount,
  }));
  const received = round2(rows.filter((r) => r.type === "in").reduce((s, r) => s + r.amount, 0));
  const paid = round2(rows.filter((r) => r.type === "out").reduce((s, r) => s + r.amount, 0));
  return serialize({
    title: "Payment Report",
    columns: [
      { key: "paymentDate", label: "Date", format: "date" },
      { key: "partyType", label: "Party", format: "text" },
      { key: "type", label: "Type", format: "text" },
      { key: "paymentMethod", label: "Method", format: "text" },
      { key: "reference", label: "Reference", format: "text" },
      { key: "amount", label: "Amount", format: "currency" },
    ],
    rows: mapped,
    summary: [
      { label: "Received", value: received, format: "currency" },
      { label: "Paid", value: paid, format: "currency" },
    ],
  });
}

async function receivablesReport(shopId: Types.ObjectId): Promise<ReportResult> {
  const rows = await Customer.find({ shopId, currentBalance: { $gt: 0 } })
    .sort({ currentBalance: -1 })
    .lean();
  const mapped = rows.map((r) => ({ name: r.name, phone: r.phone, currentBalance: r.currentBalance }));
  return serialize({
    title: "Outstanding Receivables",
    columns: [
      { key: "name", label: "Customer", format: "text" },
      { key: "phone", label: "Phone", format: "text" },
      { key: "currentBalance", label: "Receivable", format: "currency" },
    ],
    rows: mapped,
    summary: [{ label: "Total Receivable", value: round2(mapped.reduce((s, r) => s + r.currentBalance, 0)), format: "currency" }],
  });
}

async function payablesReport(shopId: Types.ObjectId): Promise<ReportResult> {
  const rows = await Supplier.find({ shopId, currentBalance: { $gt: 0 } })
    .sort({ currentBalance: -1 })
    .lean();
  const mapped = rows.map((r) => ({ name: r.name, phone: r.phone, currentBalance: r.currentBalance }));
  return serialize({
    title: "Outstanding Payables",
    columns: [
      { key: "name", label: "Supplier", format: "text" },
      { key: "phone", label: "Phone", format: "text" },
      { key: "currentBalance", label: "Payable", format: "currency" },
    ],
    rows: mapped,
    summary: [{ label: "Total Payable", value: round2(mapped.reduce((s, r) => s + r.currentBalance, 0)), format: "currency" }],
  });
}

async function topProductsReport(shopId: Types.ObjectId, from: Date, to: Date): Promise<ReportResult> {
  const rows = await SaleItem.aggregate([
    { $match: { shopId } },
    { $lookup: { from: "sales", localField: "saleId", foreignField: "_id", as: "sale" } },
    { $unwind: "$sale" },
    { $match: { "sale.saleDate": { $gte: from, $lte: to } } },
    { $group: { _id: "$productId", qty: { $sum: "$qty" }, revenue: { $sum: "$total" }, profit: { $sum: "$profit" } } },
    { $lookup: { from: "products", localField: "_id", foreignField: "_id", as: "product" } },
    { $unwind: "$product" },
    { $project: { name: "$product.name", qty: 1, revenue: 1, profit: 1 } },
    { $sort: { qty: -1 } },
    { $limit: 50 },
  ]);
  return serialize({
    title: "Top Selling Products",
    columns: [
      { key: "name", label: "Product", format: "text" },
      { key: "qty", label: "Qty Sold", format: "number" },
      { key: "revenue", label: "Revenue", format: "currency" },
      { key: "profit", label: "Profit", format: "currency" },
    ],
    rows,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    summary: [{ label: "Revenue", value: round2(rows.reduce((s, r: any) => s + r.revenue, 0)), format: "currency" }],
  });
}

async function profitableProductsReport(shopId: Types.ObjectId, from: Date, to: Date): Promise<ReportResult> {
  const rows = await SaleItem.aggregate([
    { $match: { shopId } },
    { $lookup: { from: "sales", localField: "saleId", foreignField: "_id", as: "sale" } },
    { $unwind: "$sale" },
    { $match: { "sale.saleDate": { $gte: from, $lte: to } } },
    { $group: { _id: "$productId", qty: { $sum: "$qty" }, profit: { $sum: "$profit" } } },
    { $lookup: { from: "products", localField: "_id", foreignField: "_id", as: "product" } },
    { $unwind: "$product" },
    { $project: { name: "$product.name", qty: 1, profit: 1 } },
    { $sort: { profit: -1 } },
    { $limit: 50 },
  ]);
  return serialize({
    title: "Most Profitable Products",
    columns: [
      { key: "name", label: "Product", format: "text" },
      { key: "qty", label: "Qty Sold", format: "number" },
      { key: "profit", label: "Profit", format: "currency" },
    ],
    rows,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    summary: [{ label: "Total Profit", value: round2(rows.reduce((s, r: any) => s + r.profit, 0)), format: "currency" }],
  });
}

async function topCustomersReport(shopId: Types.ObjectId, from: Date, to: Date): Promise<ReportResult> {
  const rows = await Sale.aggregate([
    { $match: { shopId, saleDate: { $gte: from, $lte: to }, customerId: { $ne: null } } },
    { $group: { _id: "$customerId", revenue: { $sum: "$total" }, profit: { $sum: "$profit" }, orders: { $sum: 1 } } },
    { $lookup: { from: "customers", localField: "_id", foreignField: "_id", as: "customer" } },
    { $unwind: "$customer" },
    { $project: { name: "$customer.name", revenue: 1, profit: 1, orders: 1 } },
    { $sort: { revenue: -1 } },
    { $limit: 50 },
  ]);
  return serialize({
    title: "Top Customers",
    columns: [
      { key: "name", label: "Customer", format: "text" },
      { key: "orders", label: "Orders", format: "number" },
      { key: "revenue", label: "Revenue", format: "currency" },
      { key: "profit", label: "Profit", format: "currency" },
    ],
    rows,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    summary: [{ label: "Revenue", value: round2(rows.reduce((s, r: any) => s + r.revenue, 0)), format: "currency" }],
  });
}
