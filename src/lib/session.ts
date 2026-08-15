import { auth } from "./auth";
import { redirect } from "next/navigation";
import { Types } from "mongoose";

/**
 * Returns the authenticated shopId (Account _id). Redirects to /login when absent.
 * shopId is ALWAYS derived from the server session — never from the client.
 */
export async function getShopId(): Promise<string> {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return session.user.id;
}

export async function getShopObjectId(): Promise<Types.ObjectId> {
  const shopId = await getShopId();
  return new Types.ObjectId(shopId);
}

export async function getCurrentAccount() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return session.user;
}

/** Server-action variant: throws instead of redirecting. */
export async function requireShopId(): Promise<string> {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");
  return session.user.id;
}
