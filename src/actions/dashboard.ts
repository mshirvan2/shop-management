"use server";

import { Types } from "mongoose";
import { connectDB } from "@/lib/mongoose";
import { requireShopId } from "@/lib/session";
import {
  Sale,
  Purchase,
  Expense,
  Customer,
  Supplier,
  Product,
  Category,
  SaleItem,
} from "@/models";
import { boundaries } from "@/lib/dates";
import { round2 } from "@/lib/utils";
import { serialize } from "@/lib/action-utils";

async function sumField(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  model: any,
  match: Record<string, unknown>,
  field: string
): Promise<number> {
  const res = await model.aggregate([
    { $match: match },
    { $group: { _id: null, total: { $sum: `$${field}` } } },
  ]);
  return round2(res[0]?.total ?? 0);
}

export async function getDashboardData() {
  const shopIdStr = await requireShopId();
  await connectDB();
  const shopId = new Types.ObjectId(shopIdStr);

  const todayStart = boundaries.todayStart();
  const todayEnd = boundaries.todayEnd();
  const weekStart = boundaries.weekStart();
  const monthStart = boundaries.monthStart();
  const yearStart = boundaries.yearStart();
  const ydayStart = boundaries.yesterdayStart();
  const ydayEnd = boundaries.yesterdayEnd();
  const prevWeekStart = boundaries.prevWeekStart();
  const prevWeekEnd = boundaries.prevWeekEnd();
  const prevMonthStart = boundaries.prevMonthStart();
  const prevMonthEnd = boundaries.prevMonthEnd();
  const prevYearStart = boundaries.prevYearStart();
  const prevYearEnd = boundaries.prevYearEnd();

  const saleMatch = (from: Date, to?: Date) => ({
    shopId,
    saleDate: to ? { $gte: from, $lte: to } : { $gte: from },
  });
  const expenseMatch = (from: Date, to?: Date) => ({
    shopId,
    expenseDate: to ? { $gte: from, $lte: to } : { $gte: from },
  });
  const purchaseMatch = (from: Date, to?: Date) => ({
    shopId,
    purchaseDate: to ? { $gte: from, $lte: to } : { $gte: from },
  });

  const [
    todayRevenue,
    todaySalesCount,
    todayProfit,
    todayPurchases,
    todayExpenses,
    weeklyProfit,
    monthlyProfit,
    yearlyProfit,
    overallRevenue,
    overallProfit,
    overallExpenses,
    totalCustomers,
    totalSuppliers,
    totalProducts,
    totalCategories,
    outOfStock,
    lowStock,
    receivablesAgg,
    payablesAgg,
    inventoryAgg,
    latestSales,
    latestPurchases,
    dailySalesRaw,
    monthlySalesRaw,
    topProductsRaw,
    topCustomersRaw,
    // ── period-over-period comparison windows ──
    yesterdayRevenue,
    yesterdayProfit,
    yesterdayExpenses,
    yesterdayPurchases,
    weeklyRevenue,
    weeklyExpenses,
    weeklyOrders,
    monthlyRevenue,
    monthlyExpenses,
    monthlyOrders,
    yearlyRevenue,
    yearlyExpenses,
    yearlyOrders,
    overallOrders,
    prevWeekRevenue,
    prevWeekProfit,
    prevWeekExpenses,
    prevMonthRevenue,
    prevMonthProfit,
    prevMonthExpenses,
    prevYearRevenue,
    prevYearProfit,
    prevYearExpenses,
    lowStockProducts,
  ] = await Promise.all([
    sumField(Sale, saleMatch(todayStart, todayEnd), "total"),
    Sale.countDocuments(saleMatch(todayStart, todayEnd)),
    sumField(Sale, saleMatch(todayStart, todayEnd), "profit"),
    sumField(Purchase, { shopId, purchaseDate: { $gte: todayStart, $lte: todayEnd } }, "total"),
    sumField(Expense, { shopId, expenseDate: { $gte: todayStart, $lte: todayEnd } }, "amount"),
    sumField(Sale, saleMatch(weekStart), "profit"),
    sumField(Sale, saleMatch(monthStart), "profit"),
    sumField(Sale, saleMatch(yearStart), "profit"),
    sumField(Sale, { shopId }, "total"),
    sumField(Sale, { shopId }, "profit"),
    sumField(Expense, { shopId }, "amount"),
    Customer.countDocuments({ shopId }),
    Supplier.countDocuments({ shopId }),
    Product.countDocuments({ shopId }),
    Category.countDocuments({ shopId }),
    Product.countDocuments({ shopId, stock: { $lte: 0 } }),
    Product.countDocuments({ shopId, $expr: { $and: [{ $gt: ["$stock", 0] }, { $lte: ["$stock", "$minimumStock"] }] } }),
    Customer.aggregate([
      { $match: { shopId, currentBalance: { $gt: 0 } } },
      { $group: { _id: null, total: { $sum: "$currentBalance" } } },
    ]),
    Supplier.aggregate([
      { $match: { shopId, currentBalance: { $gt: 0 } } },
      { $group: { _id: null, total: { $sum: "$currentBalance" } } },
    ]),
    Product.aggregate([
      { $match: { shopId } },
      { $group: { _id: null, total: { $sum: { $multiply: ["$purchasePrice", "$stock"] } } } },
    ]),
    Sale.find({ shopId }).sort({ saleDate: -1 }).limit(6).populate("customer", "name").lean(),
    Purchase.find({ shopId }).sort({ purchaseDate: -1 }).limit(6).populate("supplier", "name").lean(),
    dailySeries(shopId),
    monthlySeries(shopId),
    SaleItem.aggregate([
      { $match: { shopId } },
      {
        $group: {
          _id: "$productId",
          qty: { $sum: "$qty" },
          revenue: { $sum: "$total" },
          profit: { $sum: "$profit" },
        },
      },
      { $sort: { revenue: -1 } },
      { $limit: 8 },
      { $lookup: { from: "products", localField: "_id", foreignField: "_id", as: "product" } },
      { $unwind: "$product" },
      { $project: { name: "$product.name", qty: 1, revenue: 1, profit: 1 } },
    ]),
    Sale.aggregate([
      { $match: { shopId, customerId: { $ne: null } } },
      {
        $group: {
          _id: "$customerId",
          revenue: { $sum: "$total" },
          profit: { $sum: "$profit" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { revenue: -1 } },
      { $limit: 8 },
      { $lookup: { from: "customers", localField: "_id", foreignField: "_id", as: "customer" } },
      { $unwind: "$customer" },
      { $project: { name: "$customer.name", revenue: 1, profit: 1, orders: 1 } },
    ]),
    // ── period-over-period comparison windows ──
    sumField(Sale, saleMatch(ydayStart, ydayEnd), "total"),
    sumField(Sale, saleMatch(ydayStart, ydayEnd), "profit"),
    sumField(Expense, expenseMatch(ydayStart, ydayEnd), "amount"),
    sumField(Purchase, purchaseMatch(ydayStart, ydayEnd), "total"),
    sumField(Sale, saleMatch(weekStart), "total"),
    sumField(Expense, expenseMatch(weekStart), "amount"),
    Sale.countDocuments(saleMatch(weekStart)),
    sumField(Sale, saleMatch(monthStart), "total"),
    sumField(Expense, expenseMatch(monthStart), "amount"),
    Sale.countDocuments(saleMatch(monthStart)),
    sumField(Sale, saleMatch(yearStart), "total"),
    sumField(Expense, expenseMatch(yearStart), "amount"),
    Sale.countDocuments(saleMatch(yearStart)),
    Sale.countDocuments({ shopId }),
    sumField(Sale, saleMatch(prevWeekStart, prevWeekEnd), "total"),
    sumField(Sale, saleMatch(prevWeekStart, prevWeekEnd), "profit"),
    sumField(Expense, expenseMatch(prevWeekStart, prevWeekEnd), "amount"),
    sumField(Sale, saleMatch(prevMonthStart, prevMonthEnd), "total"),
    sumField(Sale, saleMatch(prevMonthStart, prevMonthEnd), "profit"),
    sumField(Expense, expenseMatch(prevMonthStart, prevMonthEnd), "amount"),
    sumField(Sale, saleMatch(prevYearStart, prevYearEnd), "total"),
    sumField(Sale, saleMatch(prevYearStart, prevYearEnd), "profit"),
    sumField(Expense, expenseMatch(prevYearStart, prevYearEnd), "amount"),
    Product.find({ shopId, $expr: { $lte: ["$stock", "$minimumStock"] } })
      .select("name sku stock minimumStock")
      .sort({ stock: 1 })
      .limit(5)
      .lean(),
  ]);

  const receivables = round2(receivablesAgg[0]?.total ?? 0);
  const payables = round2(payablesAgg[0]?.total ?? 0);
  const inventoryValue = round2(inventoryAgg[0]?.total ?? 0);

  /** One period row = the four money figures plus the same four from the previous comparable window. */
  const period = (
    key: string,
    label: string,
    compareLabel: string | null,
    revenue: number,
    profit: number,
    expenses: number,
    orders: number,
    prev: { revenue: number; profit: number; expenses: number } | null
  ) => ({
    key,
    label,
    compareLabel,
    revenue,
    profit,
    expenses,
    netProfit: round2(profit - expenses),
    orders,
    margin: revenue ? round2((profit / revenue) * 100) : 0,
    prev: prev ? { ...prev, netProfit: round2(prev.profit - prev.expenses) } : null,
  });

  return serialize({
    cards: {
      todayRevenue,
      todaySalesCount,
      todayProfit,
      todayPurchases,
      todayExpenses,
      todayNetProfit: round2(todayProfit - todayExpenses),
      weeklyProfit,
      monthlyProfit,
      yearlyProfit,
      overallRevenue,
      overallProfit,
      overallExpenses,
      overallNetProfit: round2(overallProfit - overallExpenses),
      inventoryValue,
      totalCustomers,
      totalSuppliers,
      totalProducts,
      totalCategories,
      lowStock,
      outOfStock,
      receivables,
      payables,
      netPosition: round2(receivables - payables),
    },
    today: {
      revenue: todayRevenue,
      profit: todayProfit,
      expenses: todayExpenses,
      purchases: todayPurchases,
      netProfit: round2(todayProfit - todayExpenses),
      salesCount: todaySalesCount,
      margin: todayRevenue ? round2((todayProfit / todayRevenue) * 100) : 0,
      prev: {
        revenue: yesterdayRevenue,
        profit: yesterdayProfit,
        expenses: yesterdayExpenses,
        purchases: yesterdayPurchases,
        netProfit: round2(yesterdayProfit - yesterdayExpenses),
      },
    },
    periods: [
      period("week", "This week", "last week", weeklyRevenue, weeklyProfit, weeklyExpenses, weeklyOrders, {
        revenue: prevWeekRevenue,
        profit: prevWeekProfit,
        expenses: prevWeekExpenses,
      }),
      period("month", "This month", "last month", monthlyRevenue, monthlyProfit, monthlyExpenses, monthlyOrders, {
        revenue: prevMonthRevenue,
        profit: prevMonthProfit,
        expenses: prevMonthExpenses,
      }),
      period("year", "This year", "last year", yearlyRevenue, yearlyProfit, yearlyExpenses, yearlyOrders, {
        revenue: prevYearRevenue,
        profit: prevYearProfit,
        expenses: prevYearExpenses,
      }),
      period("all", "All time", null, overallRevenue, overallProfit, overallExpenses, overallOrders, null),
    ],
    lowStockProducts,
    latestSales,
    latestPurchases,
    charts: {
      dailySales: dailySalesRaw,
      monthlySales: monthlySalesRaw,
      topProducts: topProductsRaw,
      topCustomers: topCustomersRaw,
    },
  });
}

async function dailySeries(shopId: Types.ObjectId) {
  const from = new Date();
  from.setDate(from.getDate() - 29);
  from.setHours(0, 0, 0, 0);

  const rows = await Sale.aggregate<{ _id: string; revenue: number; profit: number }>([
    { $match: { shopId, saleDate: { $gte: from } } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$saleDate" } },
        revenue: { $sum: "$total" },
        profit: { $sum: "$profit" },
      },
    },
  ]);
  const map = new Map(rows.map((r) => [r._id, r]));
  const out: { date: string; revenue: number; profit: number }[] = [];
  for (let i = 0; i < 30; i++) {
    const d = new Date(from);
    d.setDate(from.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    const found = map.get(key);
    out.push({
      date: key.slice(5),
      revenue: round2(found?.revenue ?? 0),
      profit: round2(found?.profit ?? 0),
    });
  }
  return out;
}

async function monthlySeries(shopId: Types.ObjectId) {
  const from = new Date();
  from.setMonth(from.getMonth() - 11);
  from.setDate(1);
  from.setHours(0, 0, 0, 0);

  const [sales, expenses] = await Promise.all([
    Sale.aggregate<{ _id: string; revenue: number; profit: number }>([
      { $match: { shopId, saleDate: { $gte: from } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$saleDate" } },
          revenue: { $sum: "$total" },
          profit: { $sum: "$profit" },
        },
      },
    ]),
    Expense.aggregate<{ _id: string; amount: number }>([
      { $match: { shopId, expenseDate: { $gte: from } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$expenseDate" } },
          amount: { $sum: "$amount" },
        },
      },
    ]),
  ]);

  const salesMap = new Map(sales.map((s) => [s._id, s]));
  const expMap = new Map(expenses.map((e) => [e._id, e]));
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const out: { month: string; revenue: number; profit: number; expenses: number }[] = [];
  for (let i = 0; i < 12; i++) {
    const d = new Date(from);
    d.setMonth(from.getMonth() + i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const s = salesMap.get(key);
    const e = expMap.get(key);
    out.push({
      month: `${months[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`,
      revenue: round2(s?.revenue ?? 0),
      profit: round2(s?.profit ?? 0),
      expenses: round2(e?.amount ?? 0),
    });
  }
  return out;
}
