import { Suspense } from "react";
import type { Metadata } from "next";
import { DiscoverClient } from "@/components/discover/DiscoverClient";
import { PageShell } from "@/components/PageShell";

export const metadata: Metadata = {
  title: "Discover Food Near You — FoodScout-AI",
  description:
    "Browse nearby messes, hotels, canteens, and budget meals. Filter by category, dietary preference, and budget.",
};

function DiscoverFallback() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-lg border border-sage/25 bg-surface p-8 text-sm text-charcoal/70">
        Loading food discovery listings...
      </div>
    </section>
  );
}

export default function DiscoverPage() {
  return (
    <PageShell>
      <Suspense fallback={<DiscoverFallback />}>
        <DiscoverClient />
      </Suspense>
    </PageShell>
  );
}
