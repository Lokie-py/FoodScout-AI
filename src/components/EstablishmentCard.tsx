
import Image from "next/image";
import Link from "next/link";
import type { Establishment } from "@/types/food";
import { ArrowRightIcon, MapPinIcon, StarIcon } from "./Icons";

interface EstablishmentCardProps {
  establishment: Establishment;
}

export function EstablishmentCard({ establishment }: EstablishmentCardProps) {
  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-sage/25 bg-surface transition-colors hover:border-sage/55">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-pale-sage">
        {establishment.image ? (
          <Image
            src={establishment.image}
            alt={establishment.alt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-charcoal/50">
            Image unavailable
          </div>
        )}

        <span className="absolute left-3 top-3 rounded bg-surface/95 px-2.5 py-1 text-xs font-medium text-forest">
          {establishment.type}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-semibold leading-snug text-charcoal">
            {establishment.name}
          </h3>

          {establishment.rating !== null && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded bg-pale-sage px-2 py-0.5 text-xs font-semibold text-forest">
              <StarIcon className="h-3.5 w-3.5 fill-forest text-forest" />
              <span>{establishment.rating.toFixed(1)}</span>
            </span>
          )}
        </div>

        <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-charcoal/65">
          <MapPinIcon className="h-3.5 w-3.5 shrink-0 text-sage" />
          <span>{establishment.area}</span>
        </p>

        <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-charcoal/75">
          {establishment.description || "No description available."}
        </p>

        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {establishment.highlights.slice(0, 3).map((highlight) => (
            <span
              key={highlight}
              className="rounded border border-sage/20 bg-cream px-2 py-0.5 text-[11px] font-medium text-charcoal/80"
            >
              {highlight}
            </span>
          ))}
        </div>

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between border-t border-sage/15 pt-4">
            <div>
              <p className="text-[11px] font-medium tracking-wide text-charcoal/55 uppercase">
                Starts from
              </p>
              <p className="text-base font-bold text-charcoal">
                {establishment.startingPrice > 0
                  ? `₹${establishment.startingPrice}`
                  : "Not available"}
              </p>
            </div>

            <Link
              href={`/establishment/${establishment.id}`}
              className="inline-flex items-center gap-1.5 rounded-md bg-forest px-4 py-2 text-sm font-medium text-surface transition-colors hover:bg-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              <span>View Menu</span>
              <ArrowRightIcon className="h-4 w-4 shrink-0" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
