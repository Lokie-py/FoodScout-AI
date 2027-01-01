
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { EstablishmentMenuClient } from "@/components/establishment/EstablishmentMenuClient";
import {
  ArrowLeftIcon,
  ClockIcon,
  InfoIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  StarIcon,
} from "@/components/Icons";
import { PageShell } from "@/components/PageShell";
import {
  getEstablishmentById,
  SAMPLE_ESTABLISHMENTS,
} from "@/data/establishments";

export function generateStaticParams() {
  return SAMPLE_ESTABLISHMENTS.map((est) => ({
    id: est.id,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const est = getEstablishmentById(id);

  if (!est) {
    return { title: "Establishment Not Found — FoodScout-AI" };
  }

  return {
    title: `${est.name} — FoodScout-AI`,
    description: est.description || "Establishment details and menu.",
  };
}

export default async function EstablishmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const establishment = getEstablishmentById(id);

  if (!establishment) {
    notFound();
  }

  const maxPrice = establishment.menu.length
    ? Math.max(...establishment.menu.map((item) => item.price))
    : establishment.startingPrice;

  return (
    <PageShell>
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <Link
          href="/discover"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-forest transition-colors hover:text-charcoal"
        >
          <ArrowLeftIcon className="h-4 w-4 shrink-0" />
          <span>Back to Discover</span>
        </Link>

        <div className="mt-5 overflow-hidden rounded-lg border border-sage/25 bg-surface">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="relative aspect-[4/3] w-full bg-pale-sage lg:col-span-5 lg:aspect-auto lg:min-h-[320px]">
              {establishment.image ? (
                <Image
                  src={establishment.image}
                  alt={establishment.alt}
                  fill
                  preload
                  fetchPriority="high"
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-charcoal/50">
                  Image unavailable
                </div>
              )}
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-pale-sage px-2.5 py-1 text-xs font-medium text-forest">
                    {establishment.type}
                  </span>

                  {establishment.rating !== null && (
                    <span className="inline-flex items-center gap-1 rounded border border-sage/30 bg-cream px-2.5 py-1 text-xs font-semibold text-charcoal">
                      <StarIcon className="h-3.5 w-3.5 fill-forest text-forest" />
                      <span>{establishment.rating.toFixed(1)}</span>
                    </span>
                  )}

                  {establishment.distanceKm !== undefined && (
                    <span className="rounded border border-sage/25 bg-cream px-2.5 py-1 text-xs font-medium text-charcoal/80">
                      {establishment.distanceKm.toFixed(1)} km away
                    </span>
                  )}

                  <span className="rounded border border-sage/25 bg-cream px-2.5 py-1 text-xs font-medium text-forest">
                    ₹{establishment.startingPrice} – ₹{maxPrice}
                  </span>
                </div>

                <h1 className="mt-4 text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">
                  {establishment.name}
                </h1>

                <p className="mt-3 text-sm leading-relaxed text-charcoal/80 sm:text-base">
                  {establishment.description || "No description available."}
                </p>

                <dl className="mt-6 grid grid-cols-1 gap-3 border-t border-sage/15 pt-5 text-sm sm:grid-cols-2">
                  <div className="flex items-start gap-2.5">
                    <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
                    <div>
                      <dt className="text-xs font-semibold tracking-wider text-sage uppercase">
                        Address
                      </dt>
                      <dd className="mt-0.5 text-charcoal/85">
                        {establishment.address}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
                    <div>
                      <dt className="text-xs font-semibold tracking-wider text-sage uppercase">
                        Hours
                      </dt>
                      <dd className="mt-0.5 text-charcoal/85">
                        {establishment.hours || "Not provided"}
                      </dd>
                    </div>
                  </div>

                  {establishment.phone && (
                    <div className="flex items-start gap-2.5">
                      <PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
                      <div>
                        <dt className="text-xs font-semibold tracking-wider text-sage uppercase">
                          Contact Phone
                        </dt>
                        <dd className="mt-0.5 text-charcoal/85">
                          {establishment.phone}
                        </dd>
                      </div>
                    </div>
                  )}

                  {establishment.email && (
                    <div className="flex items-start gap-2.5">
                      <MailIcon className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
                      <div>
                        <dt className="text-xs font-semibold tracking-wider text-sage uppercase">
                          Contact Email
                        </dt>
                        <dd className="mt-0.5 break-all text-charcoal/85">
                          {establishment.email}
                        </dd>
                      </div>
                    </div>
                  )}
                </dl>
              </div>

              <p className="mt-6 inline-flex items-center gap-1.5 text-xs text-charcoal/60">
                <InfoIcon className="h-3.5 w-3.5 shrink-0 text-sage" />
                <span>
                  Last menu update: {establishment.lastMenuUpdate}. Details
                  currently use demo data.
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold tracking-wider text-sage uppercase">
                Menu &amp; Prices
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-charcoal">
                Available Dishes
              </h2>
            </div>

            <p className="text-xs text-charcoal/65">
              {establishment.menu.length} items listed
            </p>
          </div>

          <EstablishmentMenuClient menu={establishment.menu} />
        </div>
      </section>
    </PageShell>
  );
}
