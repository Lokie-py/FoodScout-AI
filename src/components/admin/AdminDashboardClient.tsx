
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type {
  EstablishmentStatus,
  EstablishmentType,
  MenuUpdateStatus,
} from "@/types/food";

type StatusTab = "All" | EstablishmentStatus;

interface AdminEstablishment {
  id: string;
  name: string;
  ownerName: string | null;
  type: EstablishmentType;
  region: string;
  status: EstablishmentStatus;
  menuUpdateStatus: MenuUpdateStatus;
}

interface DatabaseEstablishment {
  id: string;
  slug: string;
  name: string;
  owner_display_name: string | null;
  type: string;
  status: string;
  menu_updated_at: string | null;
  regions: { name: string } | { name: string }[] | null;
}

function mapType(type: string): EstablishmentType {
  switch (type) {
    case "mess":
      return "Mess";
    case "hotel":
      return "Hotels";
    case "canteen":
      return "Canteens";
    case "budget_meals":
      return "Budget Meals";
    default:
      return "Mess";
  }
}

function mapStatus(status: string): EstablishmentStatus {
  switch (status) {
    case "active":
      return "Active";
    case "inactive":
      return "Inactive";
    default:
      return "Pending";
  }
}

function getMenuUpdateStatus(
  updatedAt: string | null
): MenuUpdateStatus {
  if (!updatedAt) return "Outdated";

  const updatedDate = new Date(updatedAt);

  if (Number.isNaN(updatedDate.getTime())) return "Outdated";

  const now = new Date();
  const today = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );

  const updateDay = new Date(
    updatedDate.getFullYear(),
    updatedDate.getMonth(),
    updatedDate.getDate()
  );

  const difference = Math.floor(
    (today.getTime() - updateDay.getTime()) /
      (24 * 60 * 60 * 1000)
  );

  if (difference <= 0) return "Updated Today";
  if (difference <= 2) return "Updated 2d ago";

  return "Outdated";
}

export function AdminDashboardClient() {
  const [establishments, setEstablishments] = useState<
    AdminEstablishment[]
  >([]);

  const [statusTab, setStatusTab] = useState<StatusTab>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [regionName, setRegionName] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const supabase = useMemo(() => createClient(), []);

  const loadEstablishments = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // 1. Verify the logged-in user.
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        throw new Error("You must be logged in to access this dashboard.");
      }

      // 2. Get the admin's assigned region.
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("assigned_region_id")
        .eq("id", user.id)
        .single();

      if (profileError) throw profileError;

      if (!profile?.assigned_region_id) {
        throw new Error(
          "No region is assigned to this admin account."
        );
      }

      // 3. Fetch establishments belonging to that region only.
      const { data, error: fetchError } = await supabase
        .from("establishments")
        .select(`
          id,
          slug,
          name,
          owner_display_name,
          type,
          status,
          menu_updated_at,
          regions(name)
        `)
        .eq("region_id", profile.assigned_region_id)
        .order("name");

      if (fetchError) throw fetchError;

      const rows = (data ?? []) as unknown as DatabaseEstablishment[];

      const mappedRows: AdminEstablishment[] = rows.map((row) => {
        const region = Array.isArray(row.regions)
          ? row.regions[0]?.name
          : row.regions?.name;

        return {
          id: row.id,
          name: row.name,
          ownerName: row.owner_display_name,
          type: mapType(row.type),
          region: region ?? "Unknown region",
          status: mapStatus(row.status),
          menuUpdateStatus: getMenuUpdateStatus(
            row.menu_updated_at
          ),
        };
      });

      setRegionName(mappedRows[0]?.region ?? "Pune, Maharashtra");
      setEstablishments(mappedRows);
    } catch (err) {
      console.error("Admin dashboard error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load establishments."
      );
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    void loadEstablishments();
  }, [loadEstablishments]);

  // Change establishment status in Supabase.
  const handleStatusChange = async (
    id: string,
    nextStatus: EstablishmentStatus
  ) => {
    const databaseStatus =
      nextStatus === "Active"
        ? "active"
        : nextStatus === "Inactive"
          ? "inactive"
          : "pending";

    setUpdatingId(id);
    setError(null);
    setFeedback(null);

    try {
      const { data, error: updateError } = await supabase
        .from("establishments")
        .update({ status: databaseStatus })
        .eq("id", id)
        .select("id, status")
        .maybeSingle();

      if (updateError) throw updateError;

      if (!data) {
        throw new Error(
          "No record was updated. Check your regional admin permissions."
        );
      }

      // Reload actual database data after a successful update.
      await loadEstablishments();

      setFeedback(
        `${data.id ? "Establishment" : "Record"} status successfully changed to ${nextStatus}.`
      );
    } catch (err) {
      console.error("Status update failed:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to update establishment status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const counts = useMemo(() => {
    const active = establishments.filter(
      (item) => item.status === "Active"
    ).length;

    const pending = establishments.filter(
      (item) => item.status === "Pending"
    ).length;

    const inactive = establishments.filter(
      (item) => item.status === "Inactive"
    ).length;

    return {
      total: establishments.length,
      active,
      pending,
      inactive,
    };
  }, [establishments]);

  const updatedTodayCount = establishments.filter(
    (item) => item.menuUpdateStatus === "Updated Today"
  ).length;

  const filteredRows = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return establishments.filter((item) => {
      if (statusTab !== "All" && item.status !== statusTab) {
        return false;
      }

      if (query) {
        const matches =
          item.name.toLowerCase().includes(query) ||
          (item.ownerName ?? "").toLowerCase().includes(query) ||
          item.type.toLowerCase().includes(query);

        if (!matches) return false;
      }

      return true;
    });
  }, [establishments, statusTab, searchQuery]);

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Dashboard heading */}
      <div>
        <p className="text-xs font-semibold tracking-wider text-sage uppercase">
          Regional Administration
        </p>

        <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
          Regional Admin Dashboard
        </h1>

        <p className="mt-1.5 text-sm text-charcoal/75">
          Manage establishments in{" "}
          {regionName || "your assigned region"}.
        </p>
      </div>

      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="mt-5 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <p>{error}</p>

          <button
            type="button"
            onClick={() => void loadEstablishments()}
            className="mt-2 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Success message */}
      {feedback && (
        <div
          role="status"
          className="mt-5 flex items-center justify-between rounded-lg border border-forest/30 bg-pale-sage px-4 py-3 text-sm text-forest"
        >
          <span>{feedback}</span>

          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="ml-3 font-medium underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Overview cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Total Establishments",
            value: counts.total,
            helper: "In your assigned region",
            icon: "🏢",
          },
          {
            label: "Active Establishments",
            value: counts.active,
            helper: "Visible on Discover Food",
            icon: "✓",
          },
          {
            label: "Pending Establishments",
            value: counts.pending,
            helper: "Awaiting review",
            icon: "◷",
          },
          {
            label: "Inactive Establishments",
            value: counts.inactive,
            helper: "Temporarily offline",
            icon: "ⓘ",
          },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-lg border border-sage/25 bg-surface p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-charcoal/75">
                {card.label}
              </p>
              <span className="text-lg text-forest">
                {card.icon}
              </span>
            </div>

            <p className="mt-3 text-3xl font-bold text-charcoal">
              {loading ? "—" : card.value}
            </p>

            <p className="mt-1 text-xs text-charcoal/60">
              {card.helper}
            </p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="mt-8 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Establishment status filter"
          >
            {(
              ["All", "Active", "Pending", "Inactive"] as const
            ).map((tab) => {
              const count =
                tab === "All"
                  ? counts.total
                  : tab === "Active"
                    ? counts.active
                    : tab === "Pending"
                      ? counts.pending
                      : counts.inactive;

              const selected = statusTab === tab;

              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setStatusTab(tab)}
                  className={`rounded-md border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    selected
                      ? "border-forest bg-forest text-surface"
                      : "border-sage/30 bg-surface text-charcoal hover:bg-pale-sage"
                  }`}
                >
                  {tab} ({count})
                </button>
              );
            })}
          </div>

          <input
            type="search"
            aria-label="Search establishments"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search name or owner..."
            className="w-full rounded-md border border-sage/35 bg-surface px-3 py-2 text-sm text-charcoal outline-none focus:border-forest sm:w-64"
          />
        </div>

        {/* Establishments table */}
        <div className="overflow-x-auto rounded-lg border border-sage/25 bg-surface">
          {loading ? (
            <p className="py-10 text-center text-sm text-charcoal/65">
              Loading regional establishments...
            </p>
          ) : (
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="border-b border-sage/20 bg-pale-sage/60">
                <tr>
                  {[
                    "Establishment",
                    "Owner",
                    "Type",
                    "Region",
                    "Menu Update",
                    "Status",
                    "Action",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="px-4 py-3 font-semibold text-charcoal"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-sage/15">
                {filteredRows.map((item) => (
                  <tr key={item.id} className="hover:bg-pale-sage/30">
                    <td className="px-4 py-3 font-semibold text-charcoal">
                      {item.name}
                    </td>

                    <td className="px-4 py-3 text-charcoal/75">
                      {item.ownerName ?? "Not assigned"}
                    </td>

                    <td className="px-4 py-3">
                      <span className="rounded bg-pale-sage px-2 py-1 text-xs font-medium text-forest">
                        {item.type}
                      </span>
                    </td>

                    <td className="px-4 py-3 text-charcoal/75">
                      {item.region}
                    </td>

                    <td className="px-4 py-3 text-xs text-charcoal/70">
                      {item.menuUpdateStatus}
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded border px-2 py-1 text-xs font-medium ${
                          item.status === "Active"
                            ? "border-forest/35 bg-pale-sage text-forest"
                            : item.status === "Pending"
                              ? "border-sage/45 bg-cream text-charcoal"
                              : "border-charcoal/20 bg-cream text-charcoal/65"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="px-4 py-3 text-right">
                      {item.status === "Pending" && (
                        <button
                          type="button"
                          disabled={updatingId === item.id}
                          onClick={() =>
                            void handleStatusChange(item.id, "Active")
                          }
                          className="rounded-md bg-forest px-3 py-1.5 text-xs font-medium text-surface hover:bg-charcoal disabled:opacity-50"
                        >
                          {updatingId === item.id
                            ? "Saving..."
                            : "Approve"}
                        </button>
                      )}

                      {item.status === "Active" && (
                        <button
                          type="button"
                          disabled={updatingId === item.id}
                          onClick={() =>
                            void handleStatusChange(item.id, "Inactive")
                          }
                          className="rounded-md border border-sage/35 bg-surface px-3 py-1.5 text-xs font-medium text-charcoal hover:bg-pale-sage disabled:opacity-50"
                        >
                          {updatingId === item.id
                            ? "Saving..."
                            : "Deactivate"}
                        </button>
                      )}

                      {item.status === "Inactive" && (
                        <button
                          type="button"
                          disabled={updatingId === item.id}
                          onClick={() =>
                            void handleStatusChange(item.id, "Active")
                          }
                          className="rounded-md border border-forest/35 bg-pale-sage px-3 py-1.5 text-xs font-medium text-forest hover:bg-pale-sage/80 disabled:opacity-50"
                        >
                          {updatingId === item.id
                            ? "Saving..."
                            : "Activate"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}

                {filteredRows.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-10 text-center text-sm text-charcoal/60"
                    >
                      No establishments match this filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Daily report */}
      <div className="mt-8 rounded-lg border border-sage/25 bg-surface p-6">
        <p className="text-xs font-semibold tracking-wider text-sage uppercase">
          Daily Report Summary
        </p>

        <h2 className="mt-1 text-lg font-semibold text-charcoal">
          Regional Listing Snapshot
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <h3 className="text-xs font-semibold tracking-wider text-sage uppercase">
              Menu Freshness
            </h3>

            <p className="mt-2 text-2xl font-bold text-charcoal">
              {loading ? "—" : `${updatedTodayCount} / ${counts.total}`}
            </p>

            <p className="mt-1 text-xs text-charcoal/70">
              Establishments with menus updated today
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-sage uppercase">
              Review Queue
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-charcoal/80">
              {loading
                ? "Loading review information..."
                : counts.pending === 0
                  ? "All establishments have been reviewed."
                  : `${counts.pending} ${
                      counts.pending === 1
                        ? "establishment is"
                        : "establishments are"
                    } waiting for regional approval.`}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
