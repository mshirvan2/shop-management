"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { connectDB } from "@/lib/mongoose";
import { Account } from "@/models";
import { signIn, signOut } from "@/lib/auth";
import { registerSchema, loginSchema } from "@/validators/auth";
import { ok, fail, parseOr, type ActionResult } from "@/lib/action-utils";

export async function registerAccount(input: unknown): Promise<ActionResult<{ id: string }>> {
  const parsed = parseOr(registerSchema, input);
  if (!parsed.ok) return parsed.result;

  const data = parsed.data;
  await connectDB();

  const existing = await Account.findOne({ email: data.email.toLowerCase() }).lean();
  if (existing) return fail("An account with this email already exists");

  const hashed = await bcrypt.hash(data.password, 12);
  const account = await Account.create({
    shopName: data.shopName,
    ownerName: data.ownerName,
    email: data.email.toLowerCase(),
    phone: data.phone,
    password: hashed,
    currency: data.currency,
    timezone: data.timezone,
  });

  return ok({ id: account._id.toString() }, "Account created successfully");
}

export async function loginAccount(input: unknown): Promise<ActionResult<null>> {
  const parsed = parseOr(loginSchema, input);
  if (!parsed.ok) return parsed.result;

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });
    return ok(null, "Signed in");
  } catch (error) {
    if (error instanceof AuthError) {
      return fail("Invalid email or password");
    }
    throw error;
  }
}

export async function logoutAccount(): Promise<void> {
  await signOut({ redirectTo: "/login" });
}
