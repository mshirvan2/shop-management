"use server";

import { revalidatePath } from "next/cache";
import { Types } from "mongoose";
import { connectDB } from "@/lib/mongoose";
import { requireShopId } from "@/lib/session";
import { Customer, Sale, SaleItem, Payment } from "@/models";
import { customerSchema } from "@/validators";
import { paginate } from "@/services/query";
import { recalcCustomerBalance } from "@/services/balances";
import { ok, fail, parseOr, serialize, type ActionResult } from "@/lib/action-utils";
import type { Customer as CustomerType, ListParams, Paginated } from "@/types";
import { round2 } from "@/lib/utils";

export async function listCustomers(params: ListParams): Promise<Paginated<CustomerType>> {
  const shopId = await requireShopId();
  await connectDB();
  return paginate<CustomerType>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    model: Customer as any,
    filter: { shopId: new Types.ObjectId(shopId) },
    params,
    searchFields: ["name", "phone", "email", "company"],
  });
}

export async function getAllCustomers(): Promise<CustomerType[]> {
  const shopId = await requireShopId();
  await connectDB();
  const docs = await Customer.find({ shopId }).sort({ name: 1 }).lean();
  return serialize(docs) as CustomerType[];
}

export async function getCustomer(id: string): Promise<CustomerType | null> {
  const shopId = await requireShopId();
  await connectDB();
  const doc = await Customer.findOne({ _id: id, shopId }).lean();
  return doc ? (serialize(doc) as CustomerType) : null;
}

export async function createCustomer(input: unknown): Promise<ActionResult<{ id: string }>> {
  const shopId = await requireShopId();
  const parsed = parseOr(customerSchema, input);
  if (!parsed.ok) return parsed.result;

  await connectDB();
  const doc = await Customer.create({
    ...parsed.data,
    shopId: new Types.ObjectId(shopId),
    currentBalance: round2(parsed.data.openingBalance),
  });

  revalidatePath("/customers");
  return ok({ id: doc._id.toString() }, "Customer created");
}

export async function updateCustomer(id: string, input: unknown): Promise<ActionResult<null>> {
  const shopId = await requireShopId();
  const parsed = parseOr(customerSchema, input);
  if (!parsed.ok) return parsed.result;

  await connectDB();
  const doc = await Customer.findOne({ _id: id, shopId });
  if (!doc) return fail("Customer not found");

  Object.assign(doc, parsed.data);
  await doc.save();
  await recalcCustomerBalance(new Types.ObjectId(shopId), doc._id);

  revalidatePath("/customers");
  revalidatePath(`/customers/${id}`);
  return ok(null, "Customer updated");
}

export async function deleteCustomer(id: string): Promise<ActionResult<null>> {
  const shopId = await requireShopId();
  await connectDB();

  const salesCount = await Sale.countDocuments({ shopId, customerId: id });
  if (salesCount > 0) return fail("Cannot delete a customer with sales history");

  const res = await Customer.deleteOne({ _id: id, shopId });
  if (res.deletedCount === 0) return fail("Customer not found");

  await Payment.deleteMany({ shopId, partyType: "customer", partyId: id });
  revalidatePath("/customers");
  return ok(null, "Customer deleted");
}

export async function getCustomerLedger(id: string) {
  const shopId = await requireShopId();
  await connectDB();
  const sid = new Types.ObjectId(shopId);
  const cid = new Types.ObjectId(id);

  const [customer, sales, payments, items] = await Promise.all([
    Customer.findOne({ _id: cid, shopId: sid }).lean(),
    Sale.find({ shopId: sid, customerId: cid }).sort({ saleDate: -1 }).lean(),
    Payment.find({ shopId: sid, partyType: "customer", partyId: cid })
      .sort({ paymentDate: -1 })
      .lean(),
    SaleItem.aggregate<{ profit: number }>([
      { $match: { shopId: sid } },
      { $lookup: { from: "sales", localField: "saleId", foreignField: "_id", as: "sale" } },
      { $unwind: "$sale" },
      { $match: { "sale.customerId": cid } },
      { $group: { _id: null, profit: { $sum: "$profit" } } },
    ]),
  ]);

  if (!customer) return null;

  const totalSales = sales.reduce((s, x) => s + x.total, 0);
  const totalPaid = payments.reduce((s, x) => s + x.amount, 0);

  return serialize({
    customer,
    sales,
    payments,
    totals: {
      totalSales: round2(totalSales),
      totalPaid: round2(totalPaid),
      outstanding: round2(customer.currentBalance),
      profitGenerated: round2(items[0]?.profit ?? 0),
    },
  });
}
