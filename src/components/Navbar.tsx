
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { NAV_LINKS } from "@/data/landing";
import { createClient } from "@/lib/supabase/client";
import {
  ChatAssistantIcon,
  CloseIcon,
  FoodScoutLogo,
  MenuHamburgerIcon,
} from "./Icons";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getUser().then(({ data, error }) => {
      if (!error) {
        setIsAuthenticated(!!data.user);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session?.user);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleLogout() {
    setIsSigningOut(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout failed:", error.message);
      setIsSigningOut(false);
      return;
    }

    setIsAuthenticated(false);
    setMobileOpen(false);
    router.replace("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-sage/20 bg-cream/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-charcoal focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest"
          aria-label="FoodScout-AI Home"
        >
          <FoodScoutLogo className="h-8 w-8 shrink-0" />
          <span className="text-lg font-semibold tracking-tight text-charcoal">
            FoodScout<span className="text-forest">-AI</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-2 md:flex"
        >
          {NAV_LINKS.map((item) => {
            if (item.variant === "primary") {
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className="ml-2 inline-flex items-center justify-center rounded-md bg-forest px-4 py-2 text-sm font-medium text-surface transition-colors hover:bg-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                >
                  {item.label}
                </Link>
              );
            }

            if (item.variant === "highlight") {
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className="inline-flex items-center gap-1.5 rounded-md border border-sage/40 bg-pale-sage px-3.5 py-2 text-sm font-medium text-forest transition-colors hover:border-forest/50 hover:bg-pale-sage/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                >
                  <ChatAssistantIcon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            }

            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-pale-sage/60 hover:text-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
                  isActive
                    ? "bg-pale-sage/55 text-forest"
                    : "text-charcoal/85"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          {isAuthenticated && (
            <button
              type="button"
              onClick={handleLogout}
              disabled={isSigningOut}
              className="ml-2 inline-flex items-center justify-center rounded-md border border-sage/40 px-4 py-2 text-sm font-medium text-charcoal transition-colors hover:bg-pale-sage disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSigningOut ? "Logging out..." : "Logout"}
            </button>
          )}
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={
            mobileOpen ? "Close navigation menu" : "Open navigation menu"
          }
          className="inline-flex items-center justify-center rounded-md border border-sage/30 bg-surface p-2 text-charcoal transition-colors hover:bg-pale-sage md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
        >
          {mobileOpen ? (
            <CloseIcon className="h-5 w-5" />
          ) : (
            <MenuHamburgerIcon className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Mobile navigation panel */}
      {mobileOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-sage/20 bg-surface px-4 pb-5 pt-3 md:hidden"
        >
          <div className="flex flex-col gap-1.5">
            {NAV_LINKS.map((item) => {
              if (item.variant === "primary") {
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="mt-2 inline-flex items-center justify-center rounded-md bg-forest px-4 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-charcoal"
                  >
                    {item.label}
                  </Link>
                );
              }

              if (item.variant === "highlight") {
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center gap-2 rounded-md border border-sage/40 bg-pale-sage px-3.5 py-2.5 text-sm font-medium text-forest transition-colors hover:border-forest/50"
                  >
                    <ChatAssistantIcon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              }

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md px-3.5 py-2.5 text-sm font-medium text-charcoal/85 transition-colors hover:bg-pale-sage/60 hover:text-charcoal"
                >
                  {item.label}
                </Link>
              );
            })}

            {isAuthenticated && (
              <button
                type="button"
                onClick={handleLogout}
                disabled={isSigningOut}
                className="mt-2 rounded-md border border-sage/40 px-3.5 py-2.5 text-left text-sm font-medium text-charcoal transition-colors hover:bg-pale-sage disabled:opacity-60"
              >
                {isSigningOut ? "Logging out..." : "Logout"}
              </button>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
