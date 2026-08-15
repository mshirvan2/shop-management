import { getCurrentAccount } from "@/lib/session";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { CommandPalette } from "@/components/layout/command-palette";
import { CurrencyInit } from "@/components/layout/currency-init";
import { SiteFooter } from "@/components/layout/site-footer";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const account = await getCurrentAccount();

  return (
    <div className="flex min-h-screen bg-muted/30">
      <CurrencyInit currency={account.currency ?? "PKR"} />
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          shopName={account.shopName ?? "My Shop"}
          ownerName={account.name ?? ""}
          email={account.email ?? ""}
        />
        <main className="flex-1 space-y-6 p-4 lg:p-6">{children}</main>
        <SiteFooter />
      </div>
      <CommandPalette />
    </div>
  );
}
