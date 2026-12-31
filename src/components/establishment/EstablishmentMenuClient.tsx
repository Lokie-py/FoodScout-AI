"use client";

import { useMemo, useState } from "react";
import { MenuItemCard } from "@/components/MenuItemCard";
import type { DietaryType, MealCategory, MenuItem } from "@/types/food";

const MEAL_TABS: Array<"All" | MealCategory> = [
  "All",
  "Breakfast",
  "Lunch",
  "Snacks",
  "Dinner",
];

interface EstablishmentMenuClientProps {
  menu: MenuItem[];
}

export function EstablishmentMenuClient({ menu }: EstablishmentMenuClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<"All" | MealCategory>(
    "All"
  );
  const [selectedDietary, setSelectedDietary] = useState<"All" | DietaryType>(
    "All"
  );

  const filteredMenu = useMemo(() => {
    return menu.filter((item) => {
      if (selectedCategory !== "All" && item.category !== selectedCategory) {
        return false;
      }
      if (selectedDietary !== "All" && item.dietary !== selectedDietary) {
        return false;
      }
      return true;
    });
  }, [menu, selectedCategory, selectedDietary]);

  return (
    <div>
      <div className="flex flex-col gap-4 border-b border-sage/20 pb-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Category tabs */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Menu categories">
          {MEAL_TABS.map((tab) => {
            const active = selectedCategory === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(tab)}
                className={`rounded-md border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "border-forest bg-forest text-surface"
                    : "border-sage/30 bg-surface text-charcoal hover:border-sage hover:bg-pale-sage"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Dietary filter */}
        <div className="flex flex-wrap items-center gap-2">
          {(["All", "Vegetarian", "Non-Vegetarian"] as const).map((option) => {
            const active = selectedDietary === option;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedDietary(option)}
                className={`rounded-md border px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "border-forest bg-pale-sage text-forest"
                    : "border-sage/25 bg-cream text-charcoal/80 hover:bg-pale-sage/60"
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>

      {/* Menu items */}
      {filteredMenu.length === 0 ? (
        <div className="mt-6 rounded-lg border border-sage/25 bg-surface px-6 py-10 text-center">
          <p className="text-sm font-medium text-charcoal">
            No dishes found for this category and preference filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("All");
              setSelectedDietary("All");
            }}
            className="mt-3 text-sm font-medium text-forest underline underline-offset-2 hover:text-charcoal"
          >
            Show full menu
          </button>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {filteredMenu.map((item) => (
            <MenuItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
