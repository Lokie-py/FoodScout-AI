import type { ReactNode } from "react";
import type { MenuItem } from "@/types/food";

interface MenuItemCardProps {
  item: MenuItem;
  actions?: ReactNode;
}

export function MenuItemCard({ item, actions }: MenuItemCardProps) {
  const isVeg = item.dietary === "Vegetarian";

  return (
    <div
      className={`flex flex-col justify-between gap-4 rounded-lg border p-4 sm:flex-row sm:items-center ${
        item.available
          ? "border-sage/25 bg-surface"
          : "border-sage/20 bg-cream/70 opacity-85"
      }`}
    >
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          {/* Dietary square indicator strictly using palette colors */}
          <span
            title={item.dietary}
            aria-label={item.dietary}
            className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border ${
              isVeg ? "border-forest" : "border-charcoal"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isVeg ? "bg-forest" : "bg-charcoal"
              }`}
            />
          </span>

          <h4 className="text-base font-semibold text-charcoal">{item.name}</h4>

          <span className="rounded bg-pale-sage px-2 py-0.5 text-[11px] font-medium text-forest">
            {item.category}
          </span>

          <span
            className={`rounded border px-2 py-0.5 text-[11px] font-medium ${
              item.available
                ? "border-sage/35 bg-surface text-forest"
                : "border-charcoal/20 bg-cream text-charcoal/65"
            }`}
          >
            {item.available ? "Available" : "Unavailable"}
          </span>
        </div>

        {item.description && (
          <p className="text-sm leading-relaxed text-charcoal/70">
            {item.description}
          </p>
        )}

        <p className="text-xs text-charcoal/55">{item.dietary}</p>
      </div>

      <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-2">
        <p className="text-lg font-bold text-charcoal">₹{item.price}</p>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}
