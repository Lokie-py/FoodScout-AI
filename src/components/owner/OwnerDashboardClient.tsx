"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { DashboardCard } from "@/components/DashboardCard";
import { FormInput } from "@/components/FormInput";
import {
  ArrowRightIcon,
  BuildingIcon,
  CheckCircleIcon,
  ClockIcon,
  InfoIcon,
  MenuListIcon,
  PencilIcon,
  PlusIcon,
  WalletIcon,
} from "@/components/Icons";
import { MenuItemCard } from "@/components/MenuItemCard";
import {
  OWNER_ESTABLISHMENT_ID,
  SAMPLE_ESTABLISHMENTS,
} from "@/data/establishments";
import type { DietaryType, MealCategory, MenuItem } from "@/types/food";

const MEAL_CATEGORIES: MealCategory[] = [
  "Breakfast",
  "Lunch",
  "Snacks",
  "Dinner",
];

function getUpdatedTimestamp(): string {
  const time = new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `Today, ${time}`;
}

interface MenuFormState {
  name: string;
  price: string;
  category: MealCategory;
  dietary: DietaryType;
  available: boolean;
  description: string;
}

const EMPTY_FORM: MenuFormState = {
  name: "",
  price: "",
  category: "Lunch",
  dietary: "Vegetarian",
  available: true,
  description: "",
};

export function OwnerDashboardClient() {
  // Owners are scoped strictly to their single assigned establishment.
  const establishment = SAMPLE_ESTABLISHMENTS.find(
    (item) => item.id === OWNER_ESTABLISHMENT_ID
  )!;

  const [menuItems, setMenuItems] = useState<MenuItem[]>(establishment.menu);
  const [lastUpdated, setLastUpdated] = useState<string>(
    establishment.lastMenuUpdate
  );
  const [activeTab, setActiveTab] = useState<"today" | "manage">("today");
  const [categoryFilter, setCategoryFilter] = useState<"All" | MealCategory>(
    "All"
  );

  // Add / Edit form state
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formState, setFormState] = useState<MenuFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const availableCount = useMemo(
    () => menuItems.filter((item) => item.available).length,
    [menuItems]
  );

  const startingPrice = useMemo(() => {
    const prices = menuItems
      .filter((item) => item.available)
      .map((item) => item.price);
    if (prices.length === 0) {
      return menuItems.length ? Math.min(...menuItems.map((i) => i.price)) : 0;
    }
    return Math.min(...prices);
  }, [menuItems]);

  const todaysMenu = useMemo(
    () => menuItems.filter((item) => item.available),
    [menuItems]
  );

  const filteredManagementMenu = useMemo(() => {
    if (categoryFilter === "All") return menuItems;
    return menuItems.filter((item) => item.category === categoryFilter);
  }, [menuItems, categoryFilter]);

  const openAddForm = () => {
    setEditingId(null);
    setFormState(EMPTY_FORM);
    setFormError(null);
    setFormOpen(true);
    setActiveTab("manage");
  };

  const openEditForm = (item: MenuItem) => {
    setEditingId(item.id);
    setFormState({
      name: item.name,
      price: String(item.price),
      category: item.category,
      dietary: item.dietary,
      available: item.available,
      description: item.description ?? "",
    });
    setFormError(null);
    setFormOpen(true);
    setActiveTab("manage");
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setFormState(EMPTY_FORM);
    setFormError(null);
  };

  const handleToggleAvailability = (id: string) => {
    setMenuItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, available: !item.available } : item
      )
    );
    setLastUpdated(getUpdatedTimestamp());
    setFeedback("Availability updated in preview state.");
  };

  const handleSaveItem = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const numericPrice = Number(formState.price);

    if (!formState.name.trim()) {
      setFormError("Dish name is required.");
      return;
    }
    if (!formState.price || Number.isNaN(numericPrice) || numericPrice <= 0) {
      setFormError("Please enter a valid positive price in ₹.");
      return;
    }

    if (editingId) {
      setMenuItems((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                name: formState.name.trim(),
                price: numericPrice,
                category: formState.category,
                dietary: formState.dietary,
                available: formState.available,
                description: formState.description.trim() || undefined,
              }
            : item
        )
      );
      setFeedback(`Updated "${formState.name.trim()}".`);
    } else {
      const newItem: MenuItem = {
        id: `owner-item-${Date.now()}`,
        name: formState.name.trim(),
        price: numericPrice,
        category: formState.category,
        dietary: formState.dietary,
        available: formState.available,
        description: formState.description.trim() || undefined,
      };
      setMenuItems((prev) => [newItem, ...prev]);
      setFeedback(`Added "${newItem.name}" to your menu.`);
    }

    setLastUpdated(getUpdatedTimestamp());
    closeForm();
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-sage uppercase">
            Owner Dashboard
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
            {establishment.name}
          </h1>
          <p className="mt-1.5 text-sm text-charcoal/75">
            Manage today&apos;s menu, prices, and dish availability for your
            assigned establishment only.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={`/establishment/${establishment.id}`}
            className="inline-flex items-center gap-1.5 rounded-md border border-sage/35 bg-surface px-4 py-2 text-sm font-medium text-charcoal transition-colors hover:bg-pale-sage"
          >
            <span>Public Menu Page</span>
            <ArrowRightIcon className="h-4 w-4 shrink-0" />
          </Link>
          <button
            type="button"
            onClick={openAddForm}
            className="inline-flex items-center gap-1.5 rounded-md bg-forest px-4 py-2 text-sm font-medium text-surface transition-colors hover:bg-charcoal"
          >
            <PlusIcon className="h-4 w-4 shrink-0" />
            <span>Add Food Item</span>
          </button>
        </div>
      </div>

      {/* Demo banner */}
      <div className="mt-6 flex items-start gap-2.5 rounded-lg border border-sage/35 bg-pale-sage/75 px-4 py-3 text-sm text-charcoal">
        <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
        <p>
          <span className="font-semibold text-forest">Demo Mode:</span> Changes
          update the local UI immediately and are not persisted to a database.
        </p>
      </div>

      {feedback && (
        <div
          role="status"
          className="mt-4 flex items-center justify-between rounded-md border border-forest/30 bg-surface px-4 py-2.5 text-sm text-forest"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircleIcon className="h-4 w-4 shrink-0" />
            <span>{feedback}</span>
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs font-medium text-charcoal/65 underline hover:text-charcoal"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Overview KPIs */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard
          label="Total Menu Items"
          value={menuItems.length}
          helper="Listed in your menu"
          icon={<MenuListIcon className="h-4 w-4" />}
        />
        <DashboardCard
          label="Available Today"
          value={availableCount}
          helper={`${menuItems.length - availableCount} currently unavailable`}
          icon={<CheckCircleIcon className="h-4 w-4" />}
        />
        <DashboardCard
          label="Starting Price"
          value={`₹${startingPrice}`}
          helper="Lowest available item"
          icon={<WalletIcon className="h-4 w-4" />}
        />
        <DashboardCard
          label="Last Menu Update"
          value={lastUpdated}
          helper="Shown to students"
          icon={<ClockIcon className="h-4 w-4" />}
        />
      </div>

      {/* Establishment info card */}
      <div className="mt-6 rounded-lg border border-sage/25 bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sage/15 pb-3">
          <div className="flex items-center gap-2">
            <BuildingIcon className="h-4 w-4 text-forest" />
            <h2 className="text-base font-semibold text-charcoal">
              Establishment Information
            </h2>
          </div>
          <span className="rounded bg-pale-sage px-2.5 py-0.5 text-xs font-medium text-forest">
            Status: {establishment.status}
          </span>
        </div>

        <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-xs font-semibold tracking-wider text-sage uppercase">
              Type &amp; Region
            </dt>
            <dd className="mt-1 text-charcoal">
              {establishment.type} &middot; {establishment.region}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold tracking-wider text-sage uppercase">
              Owner Name
            </dt>
            <dd className="mt-1 text-charcoal">{establishment.ownerName}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold tracking-wider text-sage uppercase">
              Service Hours
            </dt>
            <dd className="mt-1 text-charcoal/85">{establishment.hours}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold tracking-wider text-sage uppercase">
              Address (Sample)
            </dt>
            <dd className="mt-1 text-charcoal/85">{establishment.address}</dd>
          </div>
        </dl>
      </div>

      {/* Section tabs */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-b border-sage/20 pb-3">
        <div className="flex gap-2" role="tablist" aria-label="Owner sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "today"}
            onClick={() => setActiveTab("today")}
            className={`rounded-md border px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === "today"
                ? "border-forest bg-forest text-surface"
                : "border-sage/30 bg-surface text-charcoal hover:bg-pale-sage"
            }`}
          >
            Today&apos;s Menu ({availableCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "manage"}
            onClick={() => setActiveTab("manage")}
            className={`rounded-md border px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === "manage"
                ? "border-forest bg-forest text-surface"
                : "border-sage/30 bg-surface text-charcoal hover:bg-pale-sage"
            }`}
          >
            Menu Management ({menuItems.length})
          </button>
        </div>

        <p className="text-xs text-charcoal/60">
          Last updated: <span className="font-medium text-charcoal">{lastUpdated}</span>
        </p>
      </div>

      {/* Add / Edit Food Item Form */}
      {formOpen && (
        <form
          onSubmit={handleSaveItem}
          noValidate
          className="mt-6 rounded-lg border border-forest/35 bg-surface p-5 sm:p-6"
        >
          <div className="flex items-center justify-between border-b border-sage/15 pb-3">
            <h2 className="text-base font-semibold text-charcoal">
              {editingId ? "Edit Food Item" : "Add New Food Item"}
            </h2>
            <button
              type="button"
              onClick={closeForm}
              className="text-xs font-medium text-charcoal/65 underline hover:text-charcoal"
            >
              Cancel
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <FormInput
                id="owner-item-name"
                label="Dish Name"
                value={formState.name}
                onChange={(name) => {
                  setFormState((prev) => ({ ...prev, name }));
                  setFormError(null);
                }}
                placeholder="e.g., Dal Tadka & 3 Phulkas"
                required
              />
            </div>

            <FormInput
              id="owner-item-price"
              label="Price (₹)"
              type="number"
              min={1}
              value={formState.price}
              onChange={(price) => {
                setFormState((prev) => ({ ...prev, price }));
                setFormError(null);
              }}
              placeholder="e.g., 80"
              required
            />

            <div className="space-y-1.5">
              <label
                htmlFor="owner-item-category"
                className="block text-sm font-medium text-charcoal"
              >
                Meal Category
              </label>
              <select
                id="owner-item-category"
                value={formState.category}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    category: e.target.value as MealCategory,
                  }))
                }
                className="w-full rounded-md border border-sage/35 bg-surface px-3 py-2.5 text-sm text-charcoal focus:border-forest focus:outline-none"
              >
                {MEAL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <FormInput
                id="owner-item-desc"
                label="Short Description (Optional)"
                value={formState.description}
                onChange={(description) =>
                  setFormState((prev) => ({ ...prev, description }))
                }
                placeholder="Briefly describe what is included"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="owner-item-dietary"
                className="block text-sm font-medium text-charcoal"
              >
                Food Preference
              </label>
              <select
                id="owner-item-dietary"
                value={formState.dietary}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    dietary: e.target.value as DietaryType,
                  }))
                }
                className="w-full rounded-md border border-sage/35 bg-surface px-3 py-2.5 text-sm text-charcoal focus:border-forest focus:outline-none"
              >
                <option value="Vegetarian">Vegetarian</option>
                <option value="Non-Vegetarian">Non-Vegetarian</option>
              </select>
            </div>

            <div className="flex items-end pb-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-charcoal">
                <input
                  type="checkbox"
                  checked={formState.available}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      available: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-forest"
                />
                <span>Available today</span>
              </label>
            </div>
          </div>

          {formError && (
            <p className="mt-3 text-xs font-medium text-charcoal">{formError}</p>
          )}

          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              type="submit"
              className="rounded-md bg-forest px-5 py-2 text-sm font-medium text-surface transition-colors hover:bg-charcoal"
            >
              {editingId ? "Save Changes" : "Add to Menu"}
            </button>
            <button
              type="button"
              onClick={closeForm}
              className="rounded-md border border-sage/35 bg-surface px-5 py-2 text-sm font-medium text-charcoal transition-colors hover:bg-pale-sage"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Tab Content */}
      {activeTab === "today" ? (
        <div className="mt-6 space-y-3">
          {todaysMenu.length === 0 ? (
            <div className="rounded-lg border border-sage/25 bg-surface px-6 py-10 text-center text-sm text-charcoal/70">
              No items are currently marked available for today. Switch to Menu
              Management to toggle availability.
            </div>
          ) : (
            todaysMenu.map((item) => (
              <MenuItemCard
                key={item.id}
                item={item}
                actions={
                  <button
                    type="button"
                    onClick={() => openEditForm(item)}
                    className="inline-flex items-center gap-1 rounded-md border border-sage/35 bg-cream px-2.5 py-1 text-xs font-medium text-charcoal transition-colors hover:bg-pale-sage"
                  >
                    <PencilIcon className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                }
              />
            ))
          )}
        </div>
      ) : (
        <div className="mt-6">
          {/* Category sub-filter */}
          <div className="mb-4 flex flex-wrap gap-2">
            {(["All", ...MEAL_CATEGORIES] as const).map((cat) => {
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-md border px-3 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "border-forest bg-pale-sage text-forest"
                      : "border-sage/30 bg-surface text-charcoal hover:bg-pale-sage/60"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="space-y-3">
            {filteredManagementMenu.map((item) => (
              <MenuItemCard
                key={item.id}
                item={item}
                actions={
                  <>
                    <button
                      type="button"
                      onClick={() => handleToggleAvailability(item.id)}
                      className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                        item.available
                          ? "border-forest/40 bg-pale-sage text-forest hover:bg-pale-sage/80"
                          : "border-sage/35 bg-surface text-charcoal hover:bg-pale-sage"
                      }`}
                    >
                      {item.available ? "Mark Unavailable" : "Mark Available"}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditForm(item)}
                      className="inline-flex items-center gap-1 rounded-md border border-sage/35 bg-cream px-2.5 py-1 text-xs font-medium text-charcoal transition-colors hover:bg-pale-sage"
                    >
                      <PencilIcon className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>
                  </>
                }
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
