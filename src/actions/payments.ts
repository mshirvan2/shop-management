"use server";

import { revalidatePath } from "next/cache";
import { Types } from "mongoose";
import { connectDB } from "@/lib/mongoose";
import { requireShopId } from "@/lib/session";
import { Payment, Customer, Supplier } from "@/models";
import { paymentSchema } from "@/validators";
import { recalcCustomerBalance, recalcSupplierBalance } from "@/services/balances";
import { ok, fail, parseOr, serialize, type ActionResult } from "@/lib/action-utils";
import type { Payment as PaymentType, ListParams, Paginated } from "@/types";
import { paginate } from "@/services/query";
import { resolveDatePreset } from "@/lib/dates";

interface PaymentFilters extends ListParams {
  partyType?: string;
  partyId?: string;
}

export async function listPayments(params: PaymentFilters): Promise<Paginated<PaymentType>> {
  const shopId = await requireShopId();
  await connectDB();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const filter: any = { shopId: new Types.ObjectId(shopId) };
  if (params.partyType) filter.partyType = params.partyType;
  if (params.partyId) filter.partyId = new Types.ObjectId(params.partyId);
  if (params.preset) {
    const { from, to } = resolveDatePreset(params.preset, params.from, params.to);
    filter.paymentDate = { $gte: from, $lte: to };
  }

  const result = await paginate<PaymentType>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    model: Payment as any,
    filter,
    params,
    searchFields: ["reference", "notes"],
    defaultSort: { paymentDate: -1 },
  });

  // Attach party names.
  const customerIds = result.rows.filter((r) => r.partyType === "customer").map((r) => r.partyId);
  const supplierIds = result.rows.filter((r) => r.partyType === "supplier").map((r) => r.partyId);
  const [customers, suppliers] = await Promise.all([
    Customer.find({ shopId, _id: { $in: customerIds } }).select("name").lean(),
    Supplier.find({ shopId, _id: { $in: supplierIds } }).select("name").lean(),
  ]);
  const nameMap = new Map<string, string>();
  customers.forEach((c) => nameMap.set(c._id.toString(), c.name));
  suppliers.forEach((s) => nameMap.set(s._id.toString(), s.name));

  result.rows = result.rows.map((r) => ({
    ...r,
    party: { _id: r.partyId, name: nameMap.get(r.partyId) ?? "—" },
  }));

  return result;
}

export async function createPayment(input: unknown): Promise<ActionResult<{ id: string }>> {
  const shopId = await requireShopId();
  const parsed = parseOr(paymentSchema, input);
  if (!parsed.ok) return parsed.result;

  await connectDB();
  const sid = new Types.ObjectId(shopId);
  const data = parsed.data;

  // Consistency: customer payments are "in", supplier payments are "out".
  const expectedType = data.partyType === "customer" ? "in" : "out";
  if (data.type !== expectedType) return fail("Payment direction does not match party type");

  const partyId = new Types.ObjectId(data.partyId);
  const party =
    data.partyType === "customer"
      ? await Customer.findOne({ _id: partyId, shopId: sid }).lean()
      : await Supplier.findOne({ _id: partyId, shopId: sid }).lean();
  if (!party) return fail("Party not found");

  const doc = await Payment.create({
    shopId: sid,
    partyType: data.partyType,
    partyId,
    type: data.type,
    amount: data.amount,
    paymentMethod: data.paymentMethod,
    paymentDate: data.paymentDate,
    reference: data.reference,
    notes: data.notes,
  });

  if (data.partyType === "customer") await recalcCustomerBalance(sid, partyId);
  else await recalcSupplierBalance(sid, partyId);

  revalidatePath("/payments");
  revalidatePath("/customers");
  revalidatePath("/suppliers");
  revalidatePath("/dashboard");
  return ok({ id: doc._id.toString() }, "Payment recorded");
}

export async function deletePayment(id: string): Promise<ActionResult<null>> {
  const shopId = await requireShopId();
  await connectDB();
  const sid = new Types.ObjectId(shopId);

  const payment = await Payment.findOne({ _id: id, shopId: sid });
  if (!payment) return fail("Payment not found");

  const partyType = payment.partyType;
  const partyId = payment.partyId as Types.ObjectId;
  await payment.deleteOne();

  if (partyType === "customer") await recalcCustomerBalance(sid, partyId);
  else await recalcSupplierBalance(sid, partyId);

  revalidatePath("/payments");
  revalidatePath("/dashboard");
  return ok(null, "Payment deleted");
}
