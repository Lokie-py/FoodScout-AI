import type { Metadata } from "next";
import { AssistantClient } from "@/components/assistant/AssistantClient";
import { PageShell } from "@/components/PageShell";

export const metadata: Metadata = {
  title: "AI Assistant — FoodScout-AI",
  description:
    "Interactive frontend preview of the FoodScout-AI personal food assistant for meal discovery and student budget planning.",
};

export default function AssistantPage() {
  return (
    <PageShell>
      <AssistantClient />
    </PageShell>
  );
}
