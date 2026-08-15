import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      shopName?: string;
      currency?: string;
    } & DefaultSession["user"];
  }

  interface User {
    shopName?: string;
    currency?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    shopName?: string;
    currency?: string;
  }
}
