import Link from "next/link";
import { FOOTER_NAV_LINKS, FOOTER_ROLE_LINKS } from "@/data/landing";
import { FoodScoutLogo } from "./Icons";

export function Footer() {
  return (
    <footer className="mt-auto bg-charcoal text-cream">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand column */}
          <div className="md:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-cream focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pale-sage"
            >
              <FoodScoutLogo className="h-8 w-8 shrink-0" />
              <span className="text-lg font-semibold tracking-tight">
                FoodScout-AI
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/75">
              An AI-powered food discovery platform helping students and people
              in PGs and hostels find nearby messes, hotels, and canteens within
              budget.
            </p>
          </div>

          {/* Navigation column */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold tracking-wider text-pale-sage uppercase">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {FOOTER_NAV_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-cream/80 transition-colors hover:text-surface"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform Roles column */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold tracking-wider text-pale-sage uppercase">
              Platform Roles
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              {FOOTER_ROLE_LINKS.map((role) => (
                <li key={role.label}>
                  <Link
                    href={role.href}
                    className="group inline-flex flex-col text-cream/85 transition-colors hover:text-surface"
                  >
                    <span className="font-medium group-hover:underline">
                      {role.label}
                    </span>
                    <span className="text-xs text-cream/60">{role.note}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-sage/30 pt-6 text-xs text-cream/65 sm:flex-row sm:items-center">
          <p>&copy; 2026 FoodScout-AI. All rights reserved.</p>
          <p>Designed for students, PGs, and hostels.</p>
        </div>
      </div>
    </footer>
  );
}
