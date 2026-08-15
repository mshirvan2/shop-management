import Link from "next/link";
import { Package, TrendingUp, ShieldCheck, BarChart3 } from "lucide-react";
import { APP_NAME } from "@/lib/constants";
import { SiteFooter } from "@/components/layout/site-footer";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-primary p-12 text-primary-foreground lg:flex">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.15),transparent_50%)]" />
        <Link href="/" className="relative flex items-center gap-2 text-lg font-bold">
          <Package className="h-6 w-6" />
          {APP_NAME}
        </Link>
        <div className="relative space-y-8">
          <div className="space-y-3">
            <h1 className="text-4xl font-bold leading-tight">
              Run your shop with clarity and confidence.
            </h1>
            <p className="max-w-md text-primary-foreground/80">
              Inventory, invoicing, ledgers, and real-time profit tracking — everything your business
              needs in one beautiful dashboard.
            </p>
          </div>
          <ul className="space-y-4 text-sm">
            {[
              { icon: TrendingUp, text: "Automatic profit calculation on every sale" },
              { icon: BarChart3, text: "Live dashboards, charts & detailed reports" },
              { icon: ShieldCheck, text: "Your data is isolated & secure — one shop, one account" },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15">
                  <Icon className="h-5 w-5" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-primary-foreground/60">
          © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
        </p>
      </div>
      <div className="flex flex-col">
        <div className="flex flex-1 items-center justify-center p-6 sm:p-12">
          <div className="w-full max-w-md">{children}</div>
        </div>
        <SiteFooter className="border-t-0" />
      </div>
    </div>
  );
}
