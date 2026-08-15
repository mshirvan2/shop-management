import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { authConfig } from "./auth.config";
import { connectDB } from "./mongoose";
import { Account } from "@/models/Account";
import { loginSchema } from "@/validators/auth";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        await connectDB();
        const account = await Account.findOne({ email: parsed.data.email.toLowerCase() })
          .select("+password")
          .lean();

        if (!account) return null;

        const valid = await bcrypt.compare(parsed.data.password, account.password);
        if (!valid) return null;

        return {
          id: account._id.toString(),
          email: account.email,
          name: account.ownerName,
          shopName: account.shopName,
          currency: account.currency,
        };
      },
    }),
  ],
});
