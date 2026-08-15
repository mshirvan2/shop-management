"use server";

import { revalidatePath } from "next/cache";
import { Types } from "mongoose";
import { connectDB } from "@/lib/mongoose";
import { requireShopId } from "@/lib/session";
import { Expense } from "@/models";
import { expenseSchema } from "@/validators";
import { paginate } from "@/services/query";
import { ok, fail, parseOr, serialize, type ActionResult } from "@/lib/action-utils";
import type { Expense as ExpenseType, ListParams, Paginated } from "@/types";
import { resolveDatePreset } from "@/lib/dates";

interface ExpenseFilters extends ListParams {
  category?: string;
}

export async function listExpenses(params: ExpenseFilters): Promise<Paginated<ExpenseType>> {
  const shopId = await requireShopId();
  await connectDB();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const filter: any = { shopId: new Types.ObjectId(shopId) };
  if (params.category) filter.category = params.category;
  if (params.preset) {
    const { from, to } = resolveDatePreset(params.preset, params.from, params.to);
    filter.expenseDate = { $gte: from, $lte: to };
  }

  return paginate<ExpenseType>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    model: Expense as any,
    filter,
    params,
    searchFields: ["title", "notes", "category"],
    defaultSort: { expenseDate: -1 },
  });
}

export async function getExpense(id: string): Promise<ExpenseType | null> {
  const shopId = await requireShopId();
  await connectDB();
  const doc = await Expense.findOne({ _id: id, shopId }).lean();
  return doc ? (serialize(doc) as ExpenseType) : null;
}

export async function createExpense(input: unknown): Promise<ActionResult<{ id: string }>> {
  const shopId = await requireShopId();
  const parsed = parseOr(expenseSchema, input);
  if (!parsed.ok) return parsed.result;

  await connectDB();
  const doc = await Expense.create({ ...parsed.data, shopId: new Types.ObjectId(shopId) });
  revalidatePath("/expenses");
  revalidatePath("/dashboard");
  return ok({ id: doc._id.toString() }, "Expense recorded");
}

export async function updateExpense(id: string, input: unknown): Promise<ActionResult<null>> {
  const shopId = await requireShopId();
  const parsed = parseOr(expenseSchema, input);
  if (!parsed.ok) return parsed.result;

  await connectDB();
  const res = await Expense.updateOne({ _id: id, shopId }, { $set: parsed.data });
  if (res.matchedCount === 0) return fail("Expense not found");
  revalidatePath("/expenses");
  revalidatePath("/dashboard");
  return ok(null, "Expense updated");
}

export async function deleteExpense(id: string): Promise<ActionResult<null>> {
  const shopId = await requireShopId();
  await connectDB();
  const res = await Expense.deleteOne({ _id: id, shopId });
  if (res.deletedCount === 0) return fail("Expense not found");
  revalidatePath("/expenses");
  revalidatePath("/dashboard");
  return ok(null, "Expense deleted");
}
