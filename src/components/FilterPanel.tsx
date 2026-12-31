import type { DietaryType, EstablishmentType } from "@/types/food";
import { FilterIcon } from "./Icons";

export type CategoryFilterValue = "All" | EstablishmentType;
export type DietaryFilterValue = "All" | DietaryType;

const CATEGORY_OPTIONS: CategoryFilterValue[] = [
  "All",
  "Mess",
  "Hotels",
  "Canteens",
  "Budget Meals",
];

const DIETARY_OPTIONS: DietaryFilterValue[] = [
  "All",
  "Vegetarian",
  "Non-Vegetarian",
];

interface FilterPanelProps {
  category: CategoryFilterValue;
  onCategoryChange: (value: CategoryFilterValue) => void;
  dietary: DietaryFilterValue;
  onDietaryChange: (value: DietaryFilterValue) => void;
  minPrice: string;
  maxPrice: string;
  onMinPriceChange: (value: string) => void;
  onMaxPriceChange: (value: string) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
}

export function FilterPanel({
  category,
  onCategoryChange,
  dietary,
  onDietaryChange,
  minPrice,
  maxPrice,
  onMinPriceChange,
  onMaxPriceChange,
  onReset,
  hasActiveFilters,
}: FilterPanelProps) {
  return (
    <div className="rounded-lg border border-sage/25 bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-sage/15">
        <div className="flex items-center gap-2 text-sm font-semibold text-charcoal">
          <FilterIcon className="h-4 w-4 text-forest" />
          <span>Filter Options</span>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="text-xs font-medium text-forest underline underline-offset-2 transition-colors hover:text-charcoal"
          >
            Reset all filters
          </button>
        )}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Category pills */}
        <div className="lg:col-span-5">
          <p className="mb-2 text-xs font-semibold tracking-wider text-sage uppercase">
            Category
          </p>
          <div className="flex flex-wrap gap-2">
            {CATEGORY_OPTIONS.map((option) => {
              const active = category === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => onCategoryChange(option)}
                  aria-pressed={active}
                  className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                    active
                      ? "border-forest bg-forest text-surface"
                      : "border-sage/30 bg-cream text-charcoal hover:border-sage hover:bg-pale-sage"
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>

        {/* Food preference */}
        <div className="lg:col-span-4">
          <p className="mb-2 text-xs font-semibold tracking-wider text-sage uppercase">
            Food Preference
          </p>
          <div className="flex flex-wrap gap-2">
            {DIETARY_OPTIONS.map((option) => {
              const active = dietary === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => onDietaryChange(option)}
                  aria-pressed={active}
                  className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                    active
                      ? "border-forest bg-pale-sage text-forest"
                      : "border-sage/30 bg-cream text-charcoal hover:border-sage hover:bg-pale-sage/60"
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>

        {/* Budget range */}
        <div className="lg:col-span-3">
          <p className="mb-2 text-xs font-semibold tracking-wider text-sage uppercase">
            Budget Range (₹)
          </p>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="budget-min" className="sr-only">
                Minimum price in rupees
              </label>
              <input
                id="budget-min"
                type="number"
                min={0}
                value={minPrice}
                onChange={(e) => onMinPriceChange(e.target.value)}
                placeholder="Min ₹"
                className="w-full rounded-md border border-sage/35 bg-cream px-3 py-1.5 text-sm text-charcoal placeholder:text-charcoal/45 focus:border-forest focus:bg-surface focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="budget-max" className="sr-only">
                Maximum price in rupees
              </label>
              <input
                id="budget-max"
                type="number"
                min={0}
                value={maxPrice}
                onChange={(e) => onMaxPriceChange(e.target.value)}
                placeholder="Max ₹"
                className="w-full rounded-md border border-sage/35 bg-cream px-3 py-1.5 text-sm text-charcoal placeholder:text-charcoal/45 focus:border-forest focus:bg-surface focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
