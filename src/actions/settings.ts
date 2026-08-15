"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongoose";
import { requireShopId } from "@/lib/session";
import { Account } from "@/models";
import { settingsSchema, changePasswordSchema } from "@/validators/auth";
import { ok, fail, parseOr, serialize, type ActionResult } from "@/lib/action-utils";

export async function getAccountSettings() {
  const shopId = await requireShopId();
  await connectDB();
  const account = await Account.findById(shopId).lean();
  if (!account) return null;
  return serialize(account);
}

export async function updateSettings(input: unknown): Promise<ActionResult<null>> {
  const shopId = await requireShopId();
  const parsed = parseOr(settingsSchema, input);
  if (!parsed.ok) return parsed.result;

  await connectDB();
  const res = await Account.updateOne({ _id: shopId }, { $set: parsed.data });
  if (res.matchedCount === 0) return fail("Account not found");

  revalidatePath("/settings");
  revalidatePath("/dashboard");
  return ok(null, "Settings updated");
}

export async function changePassword(input: unknown): Promise<ActionResult<null>> {
  const shopId = await requireShopId();
  const parsed = parseOr(changePasswordSchema, input);
  if (!parsed.ok) return parsed.result;

  await connectDB();
  const account = await Account.findById(shopId).select("+password");
  if (!account) return fail("Account not found");

  const valid = await bcrypt.compare(parsed.data.currentPassword, account.password);
  if (!valid) return fail("Current password is incorrect");

  account.password = await bcrypt.hash(parsed.data.newPassword, 12);
  await account.save();
  return ok(null, "Password changed");
}
