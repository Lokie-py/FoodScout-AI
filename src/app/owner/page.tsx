import type { Metadata } from "next";
import { OwnerDashboardClient } from "@/components/owner/OwnerDashboardClient";
import { PageShell } from "@/components/PageShell";

export const metadata: Metadata = {
  title: "Owner Dashboard — FoodScout-AI",
  description:
    "Manage your establishment menu, prices, and daily availability on FoodScout-AI (demo data).",
};

export default function OwnerPage() {
  return (
    <PageShell>
      <OwnerDashboardClient />
    </PageShell>
  );
}
