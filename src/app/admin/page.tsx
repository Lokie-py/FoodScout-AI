import type { Metadata } from "next";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { PageShell } from "@/components/PageShell";

export const metadata: Metadata = {
  title: "Regional Admin Dashboard — FoodScout-AI",
  description:
    "Overview and regional establishment management prototype for FoodScout-AI (demo data).",
};

export default function AdminPage() {
  return (
    <PageShell>
      <AdminDashboardClient />
    </PageShell>
  );
}
