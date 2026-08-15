"use server";

import { revalidatePath } from "next/cache";
import { Types } from "mongoose";
import { connectDB } from "@/lib/mongoose";
import { requireShopId } from "@/lib/session";
import { Category, Product } from "@/models";
import { categorySchema } from "@/validators";
import { paginate } from "@/services/query";
import { ok, fail, parseOr, serialize, type ActionResult } from "@/lib/action-utils";
import type { Category as CategoryType, ListParams, Paginated } from "@/types";

export async function listCategories(params: ListParams): Promise<Paginated<CategoryType>> {
  const shopId = await requireShopId();
  await connectDB();
  return paginate<CategoryType>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    model: Category as any,
    filter: { shopId: new Types.ObjectId(shopId) },
    params,
    searchFields: ["name", "description"],
    defaultSort: { name: 1 },
  });
}

export async function getAllCategories(): Promise<CategoryType[]> {
  const shopId = await requireShopId();
  await connectDB();
  const docs = await Category.find({ shopId }).sort({ name: 1 }).lean();
  return serialize(docs) as CategoryType[];
}

export async function createCategory(input: unknown): Promise<ActionResult<{ id: string }>> {
  const shopId = await requireShopId();
  const parsed = parseOr(categorySchema, input);
  if (!parsed.ok) return parsed.result;

  await connectDB();
  const exists = await Category.findOne({ shopId, name: parsed.data.name }).lean();
  if (exists) return fail("A category with this name already exists");

  const doc = await Category.create({ ...parsed.data, shopId: new Types.ObjectId(shopId) });
  revalidatePath("/categories");
  return ok({ id: doc._id.toString() }, "Category created");
}

export async function updateCategory(id: string, input: unknown): Promise<ActionResult<null>> {
  const shopId = await requireShopId();
  const parsed = parseOr(categorySchema, input);
  if (!parsed.ok) return parsed.result;

  await connectDB();
  const res = await Category.updateOne({ _id: id, shopId }, { $set: parsed.data });
  if (res.matchedCount === 0) return fail("Category not found");

  revalidatePath("/categories");
  return ok(null, "Category updated");
}

export async function deleteCategory(id: string): Promise<ActionResult<null>> {
  const shopId = await requireShopId();
  await connectDB();

  const productCount = await Product.countDocuments({ shopId, categoryId: id });
  if (productCount > 0) return fail("Cannot delete a category that has products");

  const res = await Category.deleteOne({ _id: id, shopId });
  if (res.deletedCount === 0) return fail("Category not found");

  revalidatePath("/categories");
  return ok(null, "Category deleted");
}
