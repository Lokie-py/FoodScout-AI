
"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { DashboardCard } from "@/components/DashboardCard";
import { DataTable, type DataTableColumn } from "@/components/DataTable";
import { FormInput } from "@/components/FormInput";
import {
  BuildingIcon,
  CheckCircleIcon,
  ClockIcon,
  InfoIcon,
  PlusIcon,
} from "@/components/Icons";
import { SearchBar } from "@/components/SearchBar";
import { ALL_ADMIN_ESTABLISHMENTS } from "@/data/establishments";
import type {
  Establishment,
  EstablishmentStatus,
  EstablishmentType,
} from "@/types/food";

type StatusTab = "All" | EstablishmentStatus;

interface NewEstablishmentForm {
  name: string;
  ownerName: string;
  type: EstablishmentType;
  region: string;
  status: EstablishmentStatus;
}

const EMPTY_EST_FORM: NewEstablishmentForm = {
  name: "",
  ownerName: "",
  type: "Mess",
  region: "Central Zone",
  status: "Pending",
};

const ESTABLISHMENT_TYPES: EstablishmentType[] = [
  "Mess",
  "Hotels",
  "Canteens",
  "Budget Meals",
];

const REGION_OPTIONS = [
  "Central Zone",
  "West Zone",
  "North Campus",
  "East Zone",
];

export function AdminDashboardClient() {
  const [establishments, setEstablishments] = useState<Establishment[]>(
    ALL_ADMIN_ESTABLISHMENTS
  );
  const [statusTab, setStatusTab] = useState<StatusTab>("All");
  const [regionFilter, setRegionFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [formState, setFormState] =
    useState<NewEstablishmentForm>(EMPTY_EST_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const counts = useMemo(() => {
    const active = establishments.filter(
      (e) => e.status === "Active"
    ).length;
    const pending = establishments.filter(
      (e) => e.status === "Pending"
    ).length;
    const inactive = establishments.filter(
      (e) => e.status === "Inactive"
    ).length;

    return {
      total: establishments.length,
      active,
      pending,
      inactive,
    };
  }, [establishments]);

  const updatedTodayCount = useMemo(
    () =>
      establishments.filter(
        (e) => e.menuUpdateStatus === "Updated Today"
      ).length,
    [establishments]
  );

  const regionBreakdown = useMemo(() => {
    const map = new Map<string, number>();

    for (const est of establishments) {
      map.set(est.region, (map.get(est.region) ?? 0) + 1);
    }

    return Array.from(map.entries());
  }, [establishments]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return establishments.filter((est) => {
      if (statusTab !== "All" && est.status !== statusTab) {
        return false;
      }

      if (regionFilter !== "All" && est.region !== regionFilter) {
        return false;
      }

      if (q) {
        const matches =
          est.name.toLowerCase().includes(q) ||
          (est.ownerName ?? "").toLowerCase().includes(q) ||
          est.type.toLowerCase().includes(q) ||
          est.region.toLowerCase().includes(q);

        if (!matches) return false;
      }

      return true;
    });
  }, [establishments, statusTab, regionFilter, searchQuery]);

  const handleStatusChange = (
    id: string,
    nextStatus: EstablishmentStatus
  ) => {
    setEstablishments((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: nextStatus }
          : item
      )
    );

    setFeedback(
      `Updated status to ${nextStatus} (preview state only).`
    );
  };

  const handleAddEstablishment = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!formState.name.trim()) {
      setFormError("Establishment name is required.");
      return;
    }

    if (!formState.ownerName.trim()) {
      setFormError("Owner name is required.");
      return;
    }

    const newRecord: Establishment = {
      id: `admin-added-${Date.now()}`,
      name: formState.name.trim(),
      ownerName: formState.ownerName.trim(),
      type: formState.type,
      region: formState.region,
      status: formState.status,
      description: "Added via Regional Admin frontend preview.",
      address: `${formState.region}, Sample City`,
      area: formState.region,
      phone: "+91 90000 00000",
      email: "sample.owner@example.com",
      hours: "To be updated by owner",
      rating: 0,
      distanceKm: 1.0,
      startingPrice: 0,
      image: "/images/category-mess.jpg",
      alt: "Sample establishment listing",
      highlights: ["Added in demo"],
      dietaryOptions: ["Vegetarian"],
      lastMenuUpdate: "Not published yet",
      menuUpdateStatus: "Outdated",
      menu: [],
    };

    setEstablishments((prev) => [newRecord, ...prev]);
    setFormState(EMPTY_EST_FORM);
    setFormError(null);
    setShowAddForm(false);
    setFeedback(`Added "${newRecord.name}" to the regional table.`);
  };

  const columns: DataTableColumn<Establishment>[] = [
    {
      key: "name",
      header: "Establishment Name",
      render: (row) => {
        const hasPublicPage = ALL_ADMIN_ESTABLISHMENTS.some(
          (item) => item.id === row.id && item.menu.length > 0
        );

        if (hasPublicPage) {
          return (
            <Link
              href={`/establishment/${row.id}`}
              className="font-semibold text-forest hover:text-charcoal hover:underline"
            >
              {row.name}
            </Link>
          );
        }

        return (
          <span className="font-semibold text-charcoal">
            {row.name}
          </span>
        );
      },
    },
    {
      key: "owner",
      header: "Owner Name",
      render: (row) => row.ownerName ?? "Not assigned",
    },
    {
      key: "type",
      header: "Type",
      render: (row) => (
        <span className="rounded bg-pale-sage px-2 py-0.5 text-xs font-medium text-forest">
          {row.type}
        </span>
      ),
    },
    {
      key: "region",
      header: "Region",
      render: (row) => row.region,
    },
    {
      key: "menuUpdate",
      header: "Menu Update",
      render: (row) => (
        <span
          className={`text-xs font-medium ${
            row.menuUpdateStatus === "Updated Today"
              ? "text-forest"
              : "text-charcoal/65"
          }`}
        >
          {row.menuUpdateStatus}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <span
          className={`inline-flex rounded border px-2 py-0.5 text-xs font-medium ${
            row.status === "Active"
              ? "border-forest/35 bg-pale-sage text-forest"
              : row.status === "Pending"
                ? "border-sage/45 bg-cream text-charcoal"
                : "border-charcoal/20 bg-cream text-charcoal/65"
          }`}
        >
          {row.status}
        </span>
      ),
    },
    {
      key: "action",
      header: "Demo Action",
      align: "right",
      render: (row) => {
        if (row.status === "Pending") {
          return (
            <button
              type="button"
              onClick={() => handleStatusChange(row.id, "Active")}
              className="rounded-md bg-forest px-2.5 py-1 text-xs font-medium text-surface transition-colors hover:bg-charcoal"
            >
              Approve
            </button>
          );
        }

        if (row.status === "Active") {
          return (
            <button
              type="button"
              onClick={() => handleStatusChange(row.id, "Inactive")}
              className="rounded-md border border-sage/35 bg-surface px-2.5 py-1 text-xs font-medium text-charcoal transition-colors hover:bg-pale-sage"
            >
              Deactivate
            </button>
          );
        }

        return (
          <button
            type="button"
            onClick={() => handleStatusChange(row.id, "Active")}
            className="rounded-md border border-forest/35 bg-pale-sage px-2.5 py-1 text-xs font-medium text-forest transition-colors hover:bg-pale-sage/80"
          >
            Activate
          </button>
        );
      },
    },
  ];

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-sage uppercase">
            Regional Administration
          </p>

          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
            Regional Admin Dashboard
          </h1>

          <p className="mt-1.5 text-sm text-charcoal/75">
            Monitor establishments, review pending listings, and track daily
            menu updates across regions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-md bg-forest px-4 py-2 text-sm font-medium text-surface transition-colors hover:bg-charcoal sm:self-auto"
        >
          <PlusIcon className="h-4 w-4 shrink-0" />
          <span>
            {showAddForm ? "Close Form" : "Add Establishment"}
          </span>
        </button>
      </div>

      {/* Demo banner */}
      <div className="mt-6 flex items-start gap-2.5 rounded-lg border border-sage/35 bg-pale-sage/75 px-4 py-3 text-sm text-charcoal">
        <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
        <p>
          <span className="font-semibold text-forest">Demo Mode:</span>{" "}
          Uses dummy regional data. No real access control or database
          operations are implemented yet.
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

      {/* Overview cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard
          label="Total Establishments"
          value={counts.total}
          helper="Across all regions"
          icon={<BuildingIcon className="h-4 w-4" />}
        />

        <DashboardCard
          label="Active Establishments"
          value={counts.active}
          helper="Visible on Discover Food"
          icon={<CheckCircleIcon className="h-4 w-4" />}
        />

        <DashboardCard
          label="Pending Establishments"
          value={counts.pending}
          helper="Awaiting review"
          icon={<ClockIcon className="h-4 w-4" />}
        />

        <DashboardCard
          label="Inactive Establishments"
          value={counts.inactive}
          helper="Temporarily offline"
          icon={<InfoIcon className="h-4 w-4" />}
        />
      </div>

      {/* Add Establishment Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddEstablishment}
          noValidate
          className="mt-6 rounded-lg border border-forest/35 bg-surface p-5 sm:p-6"
        >
          <h2 className="border-b border-sage/15 pb-3 text-base font-semibold text-charcoal">
            Add Establishment (Preview)
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <FormInput
                id="admin-est-name"
                label="Establishment Name"
                value={formState.name}
                onChange={(name) => {
                  setFormState((prev) => ({ ...prev, name }));
                  setFormError(null);
                }}
                placeholder="e.g., Shanti Student Mess"
                required
              />
            </div>

            <FormInput
              id="admin-owner-name"
              label="Owner Name"
              value={formState.ownerName}
              onChange={(ownerName) => {
                setFormState((prev) => ({ ...prev, ownerName }));
                setFormError(null);
              }}
              placeholder="e.g., Ramesh Nair"
              required
            />

            <div className="space-y-1.5">
              <label
                htmlFor="admin-est-type"
                className="block text-sm font-medium text-charcoal"
              >
                Type
              </label>

              <select
                id="admin-est-type"
                value={formState.type}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    type: e.target.value as EstablishmentType,
                  }))
                }
                className="w-full rounded-md border border-sage/35 bg-surface px-3 py-2.5 text-sm text-charcoal focus:border-forest focus:outline-none"
              >
                {ESTABLISHMENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-est-region"
                className="block text-sm font-medium text-charcoal"
              >
                Region
              </label>

              <select
                id="admin-est-region"
                value={formState.region}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    region: e.target.value,
                  }))
                }
                className="w-full rounded-md border border-sage/35 bg-surface px-3 py-2.5 text-sm text-charcoal focus:border-forest focus:outline-none"
              >
                {REGION_OPTIONS.map((region) => (
                  <option key={region} value={region}>
                    {region}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-sm">
              <span className="font-medium text-charcoal">
                Initial status:
              </span>

              {(["Pending", "Active"] as const).map((status) => (
                <label
                  key={status}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-charcoal/85"
                >
                  <input
                    type="radio"
                    name="admin-initial-status"
                    checked={formState.status === status}
                    onChange={() =>
                      setFormState((prev) => ({ ...prev, status }))
                    }
                    className="accent-forest"
                  />
                  <span>{status}</span>
                </label>
              ))}
            </div>

            <div className="flex gap-2.5">
              <button
                type="submit"
                className="rounded-md bg-forest px-5 py-2 text-sm font-medium text-surface transition-colors hover:bg-charcoal"
              >
                Save Establishment
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  setFormError(null);
                }}
                className="rounded-md border border-sage/35 bg-surface px-4 py-2 text-sm font-medium text-charcoal hover:bg-pale-sage"
              >
                Cancel
              </button>
            </div>
          </div>

          {formError && (
            <p className="mt-3 text-xs font-medium text-charcoal">
              {formError}
            </p>
          )}
        </form>
      )}

      {/* Filters & Table controls */}
      <div className="mt-8 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Establishment status filter"
          >
            {(["All", "Active", "Pending", "Inactive"] as const).map(
              (tab) => {
                const active = statusTab === tab;

                const tabCount =
                  tab === "All"
                    ? counts.total
                    : tab === "Active"
                      ? counts.active
                      : tab === "Pending"
                        ? counts.pending
                        : counts.inactive;

                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setStatusTab(tab)}
                    className={`rounded-md border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                      active
                        ? "border-forest bg-forest text-surface"
                        : "border-sage/30 bg-surface text-charcoal hover:bg-pale-sage"
                    }`}
                  >
                    {tab} ({tabCount})
                  </button>
                );
              }
            )}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <select
              aria-label="Filter by region"
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              className="rounded-md border border-sage/35 bg-surface px-3 py-2 text-sm text-charcoal focus:border-forest focus:outline-none"
            >
              <option value="All">All Regions</option>
              {REGION_OPTIONS.map((region) => (
                <option key={region} value={region}>
                  {region}
                </option>
              ))}
            </select>

            <div className="sm:w-64">
              <SearchBar
                id="admin-table-search"
                label="Search establishments"
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search name, owner, or region"
              />
            </div>
          </div>
        </div>

        <DataTable
          columns={columns}
          rows={filteredRows}
          emptyMessage="No establishments match this status or filter."
        />
      </div>

      {/* Daily Report Summary */}
      <div className="mt-8 rounded-lg border border-sage/25 bg-surface p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-sage/15 pb-3">
          <div>
            <p className="text-xs font-semibold tracking-wider text-sage uppercase">
              Daily Report Summary
            </p>

            <h2 className="mt-1 text-lg font-semibold text-charcoal">
              Regional Listing Snapshot
            </h2>
          </div>

          <p className="text-xs text-charcoal/60">
            Sample summary figures
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div>
            <h3 className="text-xs font-semibold tracking-wider text-sage uppercase">
              Menu Freshness
            </h3>

            <p className="mt-2 text-2xl font-bold text-charcoal">
              {updatedTodayCount} / {counts.total}
            </p>

            <p className="mt-1 text-xs text-charcoal/70">
              Establishments with menus updated today
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-sage uppercase">
              By Region
            </h3>

            <ul className="mt-2 space-y-1.5 text-sm text-charcoal/85">
              {regionBreakdown.map(([region, total]) => (
                <li
                  key={region}
                  className="flex items-center justify-between border-b border-sage/10 pb-1 last:border-0"
                >
                  <span>{region}</span>
                  <span className="font-semibold text-forest">
                    {total}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-sage uppercase">
              Review Queue
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-charcoal/80">
              {counts.pending === 0
                ? "All establishments have been reviewed."
                : `${counts.pending} ${
                    counts.pending === 1
                      ? "establishment is"
                      : "establishments are"
                  } waiting for regional approval, and ${counts.inactive} ${
                    counts.inactive === 1 ? "is" : "are"
                  } marked inactive.`}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
