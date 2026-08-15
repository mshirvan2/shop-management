import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAccountSettings } from "@/actions/settings";
import { PageHeader } from "@/components/shared/page-header";
import { SettingsClient } from "./settings-client";

export const metadata: Metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const account = await getAccountSettings();
  if (!account) redirect("/login");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage your shop profile, preferences, and security."
        breadcrumbs={[{ label: "Settings" }]}
      />
      <SettingsClient
        account={{
          shopName: account.shopName,
          ownerName: account.ownerName,
          email: account.email,
          phone: account.phone ?? "",
          address: account.address ?? "",
          logo: account.logo ?? "",
          currency: account.currency ?? "PKR",
          timezone: account.timezone ?? "Asia/Karachi",
        }}
      />
    </div>
  );
}
