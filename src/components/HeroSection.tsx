import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, ChatAssistantIcon, MapPinIcon } from "./Icons";

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="bg-cream py-12 sm:py-16 lg:py-20"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Left Content */}
        <div className="lg:col-span-6">
          <p className="mb-4 inline-flex items-center rounded-md border border-sage/30 bg-pale-sage px-3 py-1 text-xs font-medium tracking-wide text-forest uppercase">
            For Students, PGs &amp; Hostels
          </p>

          <h1
            id="hero-heading"
            className="text-3xl font-bold leading-tight tracking-tight text-charcoal sm:text-4xl lg:text-5xl"
          >
            Find Good Food. Stay Within Budget.
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-charcoal/80 sm:text-lg">
            Discover nearby messes, hotels, and canteens. Explore menus, compare
            prices, and find meals that fit your budget.
          </p>

          {/* Location search input (UI placeholder) */}
          <div className="mt-7 max-w-lg">
            <label htmlFor="hero-location-search" className="sr-only">
              Enter your area, college, or landmark
            </label>
            <div className="flex items-center gap-2.5 rounded-md border border-sage/35 bg-surface px-3.5 py-2.5 focus-within:border-forest">
              <MapPinIcon className="h-5 w-5 shrink-0 text-sage" />
              <input
                id="hero-location-search"
                type="text"
                placeholder="Enter your area, college, or landmark"
                className="w-full bg-transparent text-sm text-charcoal placeholder:text-charcoal/50 focus:outline-none sm:text-base"
              />
            </div>
            <p className="mt-2 text-xs text-charcoal/60">
              Preview input — live location search and listings will be enabled
              in a future update.
            </p>
          </div>

          {/* Primary & Secondary CTAs */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/discover"
              className="inline-flex items-center justify-center gap-2 rounded-md bg-forest px-6 py-3 text-sm font-medium text-surface transition-colors hover:bg-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              <span>Explore Food</span>
              <ArrowRightIcon className="h-4 w-4 shrink-0" />
            </Link>

            <Link
              href="/assistant"
              className="inline-flex items-center justify-center gap-2 rounded-md border border-forest/35 bg-surface px-6 py-3 text-sm font-medium text-forest transition-colors hover:border-forest hover:bg-pale-sage focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              <ChatAssistantIcon className="h-4 w-4 shrink-0" />
              <span>Ask AI Assistant</span>
            </Link>
          </div>
        </div>

        {/* Right Food Photography */}
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-lg border border-sage/25 bg-surface">
            <div className="relative aspect-[4/3] w-full">
              <Image
                src="/images/hero-indian-meal.jpg"
                alt="Freshly prepared Indian vegetarian thali with yellow dal, steamed rice, whole-wheat chapatis, seasonal vegetable sabzi, curd, and salad"
                fill
                preload
                fetchPriority="high"
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
