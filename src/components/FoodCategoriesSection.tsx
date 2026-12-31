import Image from "next/image";
import Link from "next/link";
import { FOOD_CATEGORIES } from "@/data/landing";
import { ArrowRightIcon } from "./Icons";

export function FoodCategoriesSection() {
  return (
    <section
      id="categories"
      aria-labelledby="categories-heading"
      className="bg-cream py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-sage uppercase">
              Browse by Type
            </p>
            <h2
              id="categories-heading"
              className="mt-2 text-2xl font-bold tracking-tight text-charcoal sm:text-3xl"
            >
              Explore Food Options
            </h2>
          </div>

          <Link
            href="/discover"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-forest transition-colors hover:text-charcoal"
          >
            <span>View all options</span>
            <ArrowRightIcon className="h-4 w-4 shrink-0" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FOOD_CATEGORIES.map((category) => (
            <article
              key={category.title}
              className="group flex flex-col overflow-hidden rounded-lg border border-sage/25 bg-surface transition-colors hover:border-sage/55"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-pale-sage">
                <Image
                  src={category.image}
                  alt={category.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover"
                />
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-lg font-semibold text-charcoal">
                    {category.title}
                  </h3>
                  <span className="shrink-0 rounded bg-pale-sage px-2 py-0.5 text-[11px] font-medium text-forest">
                    {category.tag}
                  </span>
                </div>

                <p className="mt-2 flex-1 text-sm leading-relaxed text-charcoal/75">
                  {category.description}
                </p>

                <Link
                  href={category.href}
                  className="mt-4 inline-flex items-center gap-1.5 border-t border-sage/15 pt-3.5 text-sm font-medium text-forest transition-colors hover:text-charcoal"
                >
                  <span>Explore {category.title}</span>
                  <ArrowRightIcon className="h-4 w-4 shrink-0" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
