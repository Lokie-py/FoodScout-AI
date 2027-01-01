
"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { DashboardCard } from "@/components/DashboardCard";
import { FormInput } from "@/components/FormInput";
import {
  ArrowRightIcon,
  BuildingIcon,
  CheckCircleIcon,
  ClockIcon,
  MenuListIcon,
  PencilIcon,
  PlusIcon,
  WalletIcon,
} from "@/components/Icons";
import { MenuItemCard } from "@/components/MenuItemCard";
import type { DietaryType, MealCategory, MenuItem } from "@/types/food";

const MEAL_CATEGORIES: MealCategory[] = [
  "Breakfast",
  "Lunch",
  "Snacks",
  "Dinner",
];

interface MenuFormState {
  name: string;
  price: string;
  category: MealCategory;
  dietary: DietaryType;
  available: boolean;
  description: string;
}

interface OwnerEstablishment {
  id: string;
  slug: string;
  name: string;
  type: string;
  description: string | null;
  address: string;
  area: string;
  owner_display_name: string | null;
  opening_hours: string | null;
  status: string;
  menu_updated_at: string | null;
  region: { name: string } | null;
}

interface DatabaseMenuItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  category: string;
  dietary: string;
  is_available: boolean;
  created_at: string;
}

const EMPTY_FORM: MenuFormState = {
  name: "",
  price: "",
  category: "Lunch",
  dietary: "Vegetarian",
  available: true,
  description: "",
};

function formatTimestamp(value: string | null): string {
  if (!value) return "Not updated yet";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Unknown";

  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function toMenuItem(row: DatabaseMenuItem): MenuItem {
  return {
    id: row.id,
    name: row.name,
    price: Number(row.price),
    category: (
      row.category.charAt(0).toUpperCase() + row.category.slice(1)
    ) as MealCategory,
    dietary:
      row.dietary === "non_vegetarian"
        ? "Non-Vegetarian"
        : "Vegetarian",
    available: row.is_available,
    description: row.description ?? undefined,
  };
}

function toDatabaseCategory(category: MealCategory): string {
  return category.toLowerCase();
}

function toDatabaseDietary(dietary: DietaryType): string {
  return dietary === "Non-Vegetarian"
    ? "non_vegetarian"
    : "vegetarian";
}

function getDisplayType(type: string): string {
  const labels: Record<string, string> = {
    mess: "Mess",
    hotel: "Hotel",
    canteen: "Canteen",
    budget_meals: "Budget Meals",
  };

  return labels[type] ?? type;
}

export function OwnerDashboardClient() {
  const supabase = useMemo(() => createClient(), []);

  const [establishment, setEstablishment] =
    useState<OwnerEstablishment | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [lastUpdated, setLastUpdated] = useState("Loading...");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<"today" | "manage">("today");
  const [categoryFilter, setCategoryFilter] = useState<"All" | MealCategory>(
    "All"
  );

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formState, setFormState] = useState<MenuFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setPageError(null);

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        throw new Error("You are not logged in. Please sign in again.");
      }

      // RLS restricts this query to the logged-in owner's establishment.
      const { data: establishmentData, error: establishmentError } =
        await supabase
          .from("establishments")
          .select(
            `
              id,
              slug,
              name,
              type,
              description,
              address,
              area,
              owner_display_name,
              opening_hours,
              status,
              menu_updated_at,
              region:regions(name)
            `
          )
          .eq("owner_id", user.id)
          .maybeSingle();

      if (establishmentError) throw establishmentError;

      if (!establishmentData) {
        throw new Error(
          "No establishment is assigned to this owner account. Contact your regional admin."
        );
      }

      const { data: menuData, error: menuError } = await supabase
        .from("menu_items")
        .select(
          "id, name, description, price, category, dietary, is_available, created_at"
        )
        .eq("establishment_id", establishmentData.id)
        .order("created_at", { ascending: false });

      if (menuError) throw menuError;

      const rawRegion = establishmentData.region as
        | { name: string }
        | { name: string }[]
        | null;

      const region = Array.isArray(rawRegion)
        ? rawRegion[0] ?? null
        : rawRegion;

      setEstablishment({
        ...establishmentData,
        region,
      } as OwnerEstablishment);

      setMenuItems(
        ((menuData ?? []) as DatabaseMenuItem[]).map(toMenuItem)
      );

      setLastUpdated(formatTimestamp(establishmentData.menu_updated_at));
    } catch (error) {
      setPageError(
        error instanceof Error
          ? error.message
          : "Unable to load the owner dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const availableCount = useMemo(
    () => menuItems.filter((item) => item.available).length,
    [menuItems]
  );

  const startingPrice = useMemo(() => {
    const availablePrices = menuItems
      .filter((item) => item.available)
      .map((item) => item.price);

    if (availablePrices.length > 0) {
      return Math.min(...availablePrices);
    }

    return menuItems.length
      ? Math.min(...menuItems.map((item) => item.price))
      : 0;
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

  const handleToggleAvailability = async (item: MenuItem) => {
    if (!establishment || saving) return;

    setSaving(true);
    setFeedback(null);
    setPageError(null);

    const nextAvailability = !item.available;

    try {
      const { error } = await supabase
        .from("menu_items")
        .update({ is_available: nextAvailability })
        .eq("id", item.id)
        .eq("establishment_id", establishment.id);

      if (error) throw error;

      setMenuItems((previous) =>
        previous.map((current) =>
          current.id === item.id
            ? { ...current, available: nextAvailability }
            : current
        )
      );

      setFeedback(
        `"${item.name}" is now ${
          nextAvailability ? "available" : "unavailable"
        }.`
      );

      await refreshMenuTimestamp();
    } catch (error) {
      setPageError(
        error instanceof Error
          ? error.message
          : "Could not update availability."
      );
    } finally {
      setSaving(false);
    }
  };

  const refreshMenuTimestamp = async () => {
    if (!establishment) return;

    const { data, error } = await supabase
      .from("establishments")
      .select("menu_updated_at")
      .eq("id", establishment.id)
      .single();

    if (!error && data) {
      setLastUpdated(formatTimestamp(data.menu_updated_at));
    }
  };

  const handleSaveItem = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!establishment || saving) return;

    const numericPrice = Number(formState.price);

    if (!formState.name.trim()) {
      setFormError("Dish name is required.");
      return;
    }

    if (
      !formState.price.trim() ||
      !Number.isFinite(numericPrice) ||
      numericPrice <= 0
    ) {
      setFormError("Enter a valid positive price in ₹.");
      return;
    }

    setSaving(true);
    setFormError(null);
    setFeedback(null);

    const payload = {
      name: formState.name.trim(),
      price: numericPrice,
      category: toDatabaseCategory(formState.category),
      dietary: toDatabaseDietary(formState.dietary),
      is_available: formState.available,
      description: formState.description.trim() || null,
    };

    try {
      if (editingId) {
        const { data, error } = await supabase
          .from("menu_items")
          .update(payload)
          .eq("id", editingId)
          .eq("establishment_id", establishment.id)
          .select(
            "id, name, description, price, category, dietary, is_available, created_at"
          )
          .single();

        if (error) throw error;

        const updatedItem = toMenuItem(data as DatabaseMenuItem);

        setMenuItems((previous) =>
          previous.map((item) =>
            item.id === editingId ? updatedItem : item
          )
        );

        setFeedback(`Updated "${updatedItem.name}".`);
      } else {
        const { data, error } = await supabase
          .from("menu_items")
          .insert({
            establishment_id: establishment.id,
            ...payload,
          })
          .select(
            "id, name, description, price, category, dietary, is_available, created_at"
          )
          .single();

        if (error) throw error;

        const newItem = toMenuItem(data as DatabaseMenuItem);

        setMenuItems((previous) => [newItem, ...previous]);
        setFeedback(`Added "${newItem.name}" to your menu.`);
      }

      closeForm();
      await refreshMenuTimestamp();
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Unable to save the menu item."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-16 text-center">
        <p className="text-sm text-charcoal/70">
          Loading your establishment and menu...
        </p>
      </section>
    );
  }

  if (pageError && !establishment) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16">
        <div className="rounded-lg border border-red-200 bg-surface p-6">
          <h1 className="text-xl font-semibold text-charcoal">
            Unable to load dashboard
          </h1>
          <p className="mt-2 text-sm text-charcoal/75">{pageError}</p>
          <button
            type="button"
            onClick={() => void loadDashboard()}
            className="mt-4 rounded-md bg-forest px-4 py-2 text-sm font-medium text-white"
          >
            Try Again
          </button>
        </div>
      </section>
    );
  }

  if (!establishment) return null;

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
            Manage your menu, prices, and daily availability.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={`/establishment/${establishment.slug}`}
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

      {/* Error and success messages */}
      {pageError && (
        <div
          role="alert"
          className="mt-4 rounded-md border border-red-200 bg-surface px-4 py-3 text-sm text-red-700"
        >
          {pageError}
        </div>
      )}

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
            className="text-xs font-medium text-charcoal/65 underline"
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
          helper="Database timestamp"
          icon={<ClockIcon className="h-4 w-4" />}
        />
      </div>

      {/* Establishment information */}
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
              {getDisplayType(establishment.type)} ·{" "}
              {establishment.region?.name ?? "Not assigned"}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-semibold tracking-wider text-sage uppercase">
              Owner Name
            </dt>
            <dd className="mt-1 text-charcoal">
              {establishment.owner_display_name ?? "Account owner"}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-semibold tracking-wider text-sage uppercase">
              Service Hours
            </dt>
            <dd className="mt-1 text-charcoal/85">
              {establishment.opening_hours ?? "Not provided"}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-semibold tracking-wider text-sage uppercase">
              Address
            </dt>
            <dd className="mt-1 text-charcoal/85">
              {establishment.address}, {establishment.area}
            </dd>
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
          Last updated:{" "}
          <span className="font-medium text-charcoal">{lastUpdated}</span>
        </p>
      </div>

      {/* Add / Edit form */}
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
              className="text-xs font-medium text-charcoal/65 underline"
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
                  setFormState((previous) => ({ ...previous, name }));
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
                setFormState((previous) => ({ ...previous, price }));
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
                onChange={(event) =>
                  setFormState((previous) => ({
                    ...previous,
                    category: event.target.value as MealCategory,
                  }))
                }
                className="w-full rounded-md border border-sage/35 bg-surface px-3 py-2.5 text-sm text-charcoal focus:border-forest focus:outline-none"
              >
                {MEAL_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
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
                  setFormState((previous) => ({
                    ...previous,
                    description,
                  }))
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
                onChange={(event) =>
                  setFormState((previous) => ({
                    ...previous,
                    dietary: event.target.value as DietaryType,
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
                  onChange={(event) =>
                    setFormState((previous) => ({
                      ...previous,
                      available: event.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-forest"
                />
                <span>Available today</span>
              </label>
            </div>
          </div>

          {formError && (
            <p role="alert" className="mt-3 text-xs font-medium text-red-700">
              {formError}
            </p>
          )}

          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-forest px-5 py-2 text-sm font-medium text-surface transition-colors hover:bg-charcoal disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Save Changes"
                  : "Add to Menu"}
            </button>

            <button
              type="button"
              onClick={closeForm}
              disabled={saving}
              className="rounded-md border border-sage/35 bg-surface px-5 py-2 text-sm font-medium text-charcoal transition-colors hover:bg-pale-sage"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Menu content */}
      {activeTab === "today" ? (
        <div className="mt-6 space-y-3">
          {todaysMenu.length === 0 ? (
            <div className="rounded-lg border border-sage/25 bg-surface px-6 py-10 text-center text-sm text-charcoal/70">
              No items are currently marked available for today. Switch to
              Menu Management to update availability.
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
          <div className="mb-4 flex flex-wrap gap-2">
            {(["All", ...MEAL_CATEGORIES] as const).map((category) => {
              const active = categoryFilter === category;

              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategoryFilter(category)}
                  className={`rounded-md border px-3 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "border-forest bg-pale-sage text-forest"
                      : "border-sage/30 bg-surface text-charcoal hover:bg-pale-sage/60"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="space-y-3">
            {filteredManagementMenu.length === 0 ? (
              <div className="rounded-lg border border-sage/25 bg-surface px-6 py-10 text-center text-sm text-charcoal/70">
                No menu items found in this category.
              </div>
            ) : (
              filteredManagementMenu.map((item) => (
                <MenuItemCard
                  key={item.id}
                  item={item}
                  actions={
                    <>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => void handleToggleAvailability(item)}
                        className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-50 ${
                          item.available
                            ? "border-forest/40 bg-pale-sage text-forest hover:bg-pale-sage/80"
                            : "border-sage/35 bg-surface text-charcoal hover:bg-pale-sage"
                        }`}
                      >
                        {item.available
                          ? "Mark Unavailable"
                          : "Mark Available"}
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
              ))
            )}
          </div>
        </div>
      )}
    </section>
  );
}
