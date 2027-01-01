
"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { EstablishmentCard } from "@/components/EstablishmentCard";
import {
  FilterPanel,
  type CategoryFilterValue,
  type DietaryFilterValue,
} from "@/components/FilterPanel";
import { InfoIcon } from "@/components/Icons";
import { SearchBar } from "@/components/SearchBar";
import type { Establishment } from "@/types/food";

interface DiscoverClientProps {
  establishments: Establishment[];
}

function mapQueryCategory(raw: string | null): CategoryFilterValue {
  if (!raw) return "All";

  switch (raw.toLowerCase()) {
    case "mess":
      return "Mess";
    case "hotels":
    case "hotel":
      return "Hotels";
    case "canteens":
    case "canteen":
      return "Canteens";
    case "budget-meals":
    case "budget meals":
      return "Budget Meals";
    default:
      return "All";
  }
}

export function DiscoverClient({
  establishments,
}: DiscoverClientProps) {
  const searchParams = useSearchParams();

  const initialCategory = mapQueryCategory(
    searchParams.get("category")
  );

  const [locationQuery, setLocationQuery] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] =
    useState<CategoryFilterValue>(initialCategory);
  const [dietary, setDietary] =
    useState<DietaryFilterValue>("All");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const hasActiveFilters =
    Boolean(locationQuery.trim()) ||
    Boolean(searchQuery.trim()) ||
    category !== "All" ||
    dietary !== "All" ||
    Boolean(minPrice) ||
    Boolean(maxPrice);

  const handleReset = () => {
    setLocationQuery("");
    setSearchQuery("");
    setCategory("All");
    setDietary("All");
    setMinPrice("");
    setMaxPrice("");
  };

  const filteredEstablishments = useMemo(() => {
    const loc = locationQuery.trim().toLowerCase();
    const q = searchQuery.trim().toLowerCase();

    const min = minPrice !== "" ? Number(minPrice) : null;
    const max = maxPrice !== "" ? Number(maxPrice) : null;

    return establishments.filter((est) => {
      // Category filter
      if (category !== "All" && est.type !== category) {
        return false;
      }

      // Dietary preference filter
      if (
        dietary !== "All" &&
        !est.dietaryOptions.includes(dietary)
      ) {
        return false;
      }

      // Location filter
      if (loc) {
        const matchesLocation =
          est.area.toLowerCase().includes(loc) ||
          est.address.toLowerCase().includes(loc) ||
          est.region.toLowerCase().includes(loc);

        if (!matchesLocation) return false;
      }

      // Establishment and food item search
      if (q) {
        const matchesEstablishment =
          est.name.toLowerCase().includes(q) ||
          est.description.toLowerCase().includes(q) ||
          est.type.toLowerCase().includes(q) ||
          est.highlights.some((highlight) =>
            highlight.toLowerCase().includes(q)
          );

        const matchesDish = est.menu.some((item) =>
          item.name.toLowerCase().includes(q)
        );

        if (!matchesEstablishment && !matchesDish) {
          return false;
        }
      }

      // Budget filter: the same menu item must satisfy
      // both the minimum and maximum price conditions.
      const hasMinimum =
        min !== null && Number.isFinite(min);

      const hasMaximum =
        max !== null && Number.isFinite(max);

      if (hasMinimum || hasMaximum) {
        // Reject an invalid range.
        if (
          hasMinimum &&
          hasMaximum &&
          min! > max!
        ) {
          return false;
        }

        const hasMatchingPrice = est.menu.some((item) => {
          const meetsMinimum =
            !hasMinimum || item.price >= min!;

          const meetsMaximum =
            !hasMaximum || item.price <= max!;

          return meetsMinimum && meetsMaximum;
        });

        if (!hasMatchingPrice) return false;
      }

      return true;
    });
  }, [
    establishments,
    locationQuery,
    searchQuery,
    category,
    dietary,
    minPrice,
    maxPrice,
  ]);

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-sage uppercase">
            Student Food Discovery
          </p>

          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
            Discover Food Near You
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-charcoal/75 sm:text-base">
            Browse nearby messes, hotels, canteens, and budget meals.
            Filter by location, food preference, or price to find
            your next meal.
          </p>
        </div>

        <p className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-md border border-sage/30 bg-pale-sage px-3 py-1.5 text-xs font-medium text-forest sm:self-auto">
          <InfoIcon className="h-3.5 w-3.5 shrink-0" />
          <span>Demo listings from database</span>
        </p>
      </div>

      {/* Search bars */}
      <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <SearchBar
          id="discover-location-search"
          label="Location"
          icon="location"
          value={locationQuery}
          onChange={setLocationQuery}
          placeholder="Search area or region (e.g., Kothrud, Shivaji Nagar, Viman Nagar)"
        />

        <SearchBar
          id="discover-food-search"
          label="Establishment or food item"
          icon="search"
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search establishment name or dish (e.g., thali, dosa, rajma)"
        />
      </div>

      {/* Filter panel */}
      <div className="mt-4">
        <FilterPanel
          category={category}
          onCategoryChange={setCategory}
          dietary={dietary}
          onDietaryChange={setDietary}
          minPrice={minPrice}
          maxPrice={maxPrice}
          onMinPriceChange={setMinPrice}
          onMaxPriceChange={setMaxPrice}
          onReset={handleReset}
          hasActiveFilters={hasActiveFilters}
        />
      </div>

      {/* Results count */}
      <div className="mt-8 flex items-center justify-between gap-4 border-b border-sage/20 pb-3">
        <p className="text-sm font-medium text-charcoal">
          Showing{" "}
          <span className="font-bold text-forest">
            {filteredEstablishments.length}
          </span>{" "}
          {filteredEstablishments.length === 1
            ? "establishment"
            : "establishments"}
          {category !== "All" ? ` in ${category}` : ""}
        </p>

        <p className="text-xs text-charcoal/60">
          Demo data — distances are not available
        </p>
      </div>

      {/* Results or empty state */}
      {filteredEstablishments.length === 0 ? (
        <div className="mt-8 rounded-lg border border-sage/25 bg-surface px-6 py-14 text-center">
          <h2 className="text-lg font-semibold text-charcoal">
            No establishments match your filters
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm text-charcoal/70">
            Try widening your budget range, clearing the location
            search, or switching back to all food categories.
          </p>

          <button
            type="button"
            onClick={handleReset}
            className="mt-5 inline-flex items-center justify-center rounded-md bg-forest px-5 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-charcoal"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredEstablishments.map((est) => (
            <EstablishmentCard
              key={est.id}
              establishment={est}
            />
          ))}
        </div>
      )}
    </section>
  );
}
