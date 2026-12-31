import type { Metadata } from "next";
import { LoginClient } from "@/components/auth/LoginClient";
import { PageShell } from "@/components/PageShell";

export const metadata: Metadata = {
  title: "Login — FoodScout-AI",
  description: "Sign in to FoodScout-AI (frontend preview).",
};

export default function LoginPage() {
  return (
    <PageShell>
      <LoginClient />
    </PageShell>
  );
}
