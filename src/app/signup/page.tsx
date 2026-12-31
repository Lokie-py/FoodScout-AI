import type { Metadata } from "next";
import { SignupClient } from "@/components/auth/SignupClient";
import { PageShell } from "@/components/PageShell";

export const metadata: Metadata = {
  title: "Get Started — FoodScout-AI",
  description:
    "Register for FoodScout-AI as a student or establishment owner (frontend preview).",
};

export default function SignupPage() {
  return (
    <PageShell>
      <SignupClient />
    </PageShell>
  );
}
