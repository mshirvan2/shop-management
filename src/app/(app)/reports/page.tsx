import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { ReportsClient } from "./reports-client";

export const metadata: Metadata = { title: "Reports" };
export const dynamic = "force-dynamic";

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Generate, analyze and export detailed business reports."
        breadcrumbs={[{ label: "Insights" }, { label: "Reports" }]}
      />
      <ReportsClient />
    </div>
  );
}
