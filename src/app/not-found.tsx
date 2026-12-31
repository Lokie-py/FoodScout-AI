import Link from "next/link";
import { ArrowLeftIcon } from "@/components/Icons";
import { PageShell } from "@/components/PageShell";

export default function NotFound() {
  return (
    <PageShell>
      <section className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
        <p className="rounded-md border border-sage/30 bg-pale-sage px-3 py-1 text-xs font-semibold tracking-wider text-forest uppercase">
          404 &middot; Page Not Found
        </p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
          We couldn&apos;t find that page
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-charcoal/75 sm:text-base">
          The page or establishment link you opened does not exist in this
          frontend prototype.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-md bg-forest px-5 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-charcoal"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/discover"
            className="inline-flex items-center rounded-md border border-forest/35 bg-surface px-5 py-2.5 text-sm font-medium text-forest transition-colors hover:border-forest hover:bg-pale-sage"
          >
            Explore Food
          </Link>
        </div>
      </section>
    </PageShell>
  );
}
