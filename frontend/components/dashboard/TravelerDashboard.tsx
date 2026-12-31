"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Ban,
  CalendarDays,
  Check,
  Copy,
  Edit3,
  Loader2,
  MapPin,
  Trash2,
  Users,
  Wallet,
} from "lucide-react";
import ProfileCompletenessNudge from "@/components/dashboard/ProfileCompletenessNudge";
import WelcomeStats from "@/components/dashboard/WelcomeStats";
import FeaturedTrip from "@/components/dashboard/FeaturedTrip";
import TravelBudget from "@/components/dashboard/TravelBudget";
import RecommendedPlaces from "@/components/dashboard/RecommendedPlaces";
import TravelCompanion from "@/components/dashboard/TravelCompanion";
import { extractApiError } from "@/lib/api";
import {
  cancelTrip,
  deleteTrip,
  duplicateTrip,
  formatDateRange,
  getTripsDashboard,
  STATUS_STYLES,
  type TripCardData,
  type TripsDashboardResponse,
} from "@/lib/trips-api";

type DashboardTab = "active" | "joined" | "past";

interface ConfirmModalState {
  type: "delete" | "cancel";
  trip: TripCardData;
}

const COMPLETENESS_ITEMS = [
  { key: "places", label: "Places" },
  { key: "stay", label: "Stay" },
  { key: "transport", label: "Transport" },
  { key: "meals", label: "Meals" },
  { key: "activities", label: "Activities" },
] as const;

export default function TravelerDashboard() {
  const [data, setData] = useState<TripsDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<DashboardTab>("active");
  const [busyTripId, setBusyTripId] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [confirmModal, setConfirmModal] = useState<ConfirmModalState | null>(
    null,
  );
  const [firstName, setFirstName] = useState("Traveler");

  useEffect(() => {
    try {
      const raw = localStorage.getItem("user");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.full_name) {
          setFirstName(parsed.full_name.trim().split(/\s+/)[0]);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  async function fetchDashboard() {
    setError("");
    setLoading(true);
    try {
      const res = await getTripsDashboard();
      setData(res);
    } catch (err) {
      setError(
        extractApiError(
          err,
          "Could not load your trips. Please check your connection and try again.",
        ),
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDashboard();
  }, []);

  const activeTrips = useMemo(
    () => (data?.myTrips ?? []).filter((t) => t.status !== "COMPLETED"),
    [data],
  );
  const pastTrips = useMemo(
    () => (data?.myTrips ?? []).filter((t) => t.status === "COMPLETED"),
    [data],
  );
  const joinedTrips = useMemo(() => data?.joinedTrips ?? [], [data]);

  const featuredTrip = useMemo(() => {
    const nonCancelled = activeTrips.find((t) => t.status !== "CANCELLED");
    return nonCancelled ?? activeTrips[0] ?? null;
  }, [activeTrips]);

  const displayedTrips =
    activeTab === "active"
      ? activeTrips
      : activeTab === "joined"
        ? joinedTrips
        : pastTrips;

  async function handleDuplicate(trip: TripCardData) {
    setActionError("");
    setActionNotice("");
    try {
      setBusyTripId(trip.id);
      await duplicateTrip(trip.id);
      setActionNotice(`Duplicated "${trip.title}" as a new draft.`);
      await fetchDashboard();
    } catch (err) {
      setActionError(extractApiError(err, "Could not duplicate trip."));
    } finally {
      setBusyTripId(null);
    }
  }

  async function handleConfirmAction() {
    if (!confirmModal) return;
    const { type, trip } = confirmModal;
    setActionError("");
    setActionNotice("");
    try {
      setBusyTripId(trip.id);
      if (type === "delete") {
        await deleteTrip(trip.id);
        setActionNotice(`Deleted draft trip "${trip.title}".`);
      } else {
        await cancelTrip(trip.id);
        setActionNotice(
          `Cancelled "${trip.title}". Members will be notified of the cancellation.`,
        );
      }
      setConfirmModal(null);
      await fetchDashboard();
    } catch (err) {
      setActionError(
        extractApiError(
          err,
          type === "delete"
            ? "Could not delete trip."
            : "Could not cancel trip.",
        ),
      );
      setConfirmModal(null);
    } finally {
      setBusyTripId(null);
    }
  }

  return (
    <div className="space-y-8">
      {/* 1. Profile completeness nudge (Task 1) */}
      <ProfileCompletenessNudge />

      {/* 2. Original Welcome & 4 KPI Stats wired to real backend data */}
      <WelcomeStats
        firstName={firstName}
        summary={data?.summary}
        loading={loading}
      />

      {/* Action feedback banners */}
      {actionNotice && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs sm:text-sm font-semibold text-emerald-700 flex items-center gap-2"
        >
          <Check className="w-4 h-4 shrink-0" />
          <span>{actionNotice}</span>
        </div>
      )}
      {actionError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm font-semibold text-rose-700"
        >
          {actionError}
        </div>
      )}

      {/* 3. Original FeaturedTrip (2 cols) + TravelBudget (1 col) wired to real data */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <FeaturedTrip
            trip={featuredTrip}
            loading={loading}
            onDuplicate={handleDuplicate}
            onDelete={(trip) => setConfirmModal({ type: "delete", trip })}
            onCancel={(trip) => setConfirmModal({ type: "cancel", trip })}
          />
        </div>
        <div className="lg:col-span-1">
          <TravelBudget trip={featuredTrip} loading={loading} />
        </div>
      </section>

      {/* 4. All My Trips / Joined Trips / Past Trips Tabs (only shown when user has trips or switches tabs) */}
      {!loading && !error && (data?.summary.totalOwned ?? 0) + joinedTrips.length > 0 && (
        <section id="my-trips-section" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">All trips</h2>
            <div className="flex items-center gap-2">
              {(
                [
                  {
                    key: "active",
                    label: "My trips",
                    count: activeTrips.length,
                  },
                  {
                    key: "joined",
                    label: "Joined trips",
                    count: joinedTrips.length,
                  },
                  { key: "past", label: "Past", count: pastTrips.length },
                ] as const
              ).map((tab) => {
                const isActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                      isActive
                        ? "bg-sky-500 text-white shadow-2xs"
                        : "bg-white text-slate-600 border border-sky-100 hover:border-sky-300"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {displayedTrips.length === 0 ? (
            <div className="bg-white rounded-2xl border border-sky-100 p-8 text-center">
              <p className="text-xs font-semibold text-slate-500">
                {activeTab === "joined"
                  ? "No joined trips yet."
                  : activeTab === "past"
                    ? "No completed trips yet."
                    : "No active trips yet."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {displayedTrips.map((trip) => {
                const statusMeta =
                  STATUS_STYLES[trip.status] ?? STATUS_STYLES.DRAFT;
                const isBusy = busyTripId === trip.id;
                const canDelete =
                  trip.role === "OWNER" && trip.status === "DRAFT";
                const canCancel =
                  trip.role === "OWNER" &&
                  trip.status !== "DRAFT" &&
                  trip.status !== "COMPLETED" &&
                  trip.status !== "CANCELLED";

                return (
                  <article
                    key={trip.id}
                    className="bg-white rounded-2xl border border-sky-100 shadow-xs hover:shadow-md transition overflow-hidden flex flex-col"
                  >
                    <div className="relative h-36 bg-gradient-to-br from-sky-500 to-cyan-600">
                      {trip.coverImage && (
                        <img
                          src={trip.coverImage}
                          alt={trip.title}
                          className="w-full h-full object-cover"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                      <div className="absolute top-3 left-3 flex items-center gap-1.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusMeta.className}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>
                      <div className="absolute bottom-3 left-4 right-4 text-white">
                        <h3 className="text-base font-bold leading-snug line-clamp-1">
                          {trip.title}
                        </h3>
                        <p className="text-[11px] text-white/90 flex items-center gap-1.5 mt-0.5">
                          <CalendarDays className="w-3 h-3 text-sky-300 shrink-0" />
                          <span>
                            {formatDateRange(trip.startDate, trip.endDate)} ·{" "}
                            {trip.totalDays}{" "}
                            {trip.totalDays === 1 ? "day" : "days"}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3.5">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1 font-medium">
                          <Users className="w-3.5 h-3.5 text-sky-500" />
                          {trip.groupSize}{" "}
                          {trip.groupSize === 1 ? "traveler" : "travelers"}
                        </span>
                        {trip.budgetTotal !== null && (
                          <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                            <Wallet className="w-3.5 h-3.5 text-sky-500" />
                            {trip.currency} {trip.budgetTotal.toLocaleString()}
                          </span>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-slate-600">
                            Plan completeness
                          </span>
                          <span className="font-bold text-sky-600">
                            {trip.planCompleteness.percentage}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-sky-500 rounded-full transition-all"
                            style={{
                              width: `${trip.planCompleteness.percentage}%`,
                            }}
                          />
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {COMPLETENESS_ITEMS.map((item) => {
                            const done = trip.planCompleteness[item.key];
                            return (
                              <span
                                key={item.key}
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                  done
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-slate-100 text-slate-400"
                                }`}
                              >
                                {done && <Check className="w-2.5 h-2.5" />}
                                {item.label}
                              </span>
                            );
                          })}
                        </div>
                      </div>

                      <div className="pt-2.5 border-t border-slate-100 space-y-2">
                        <Link
                          href={trip.suggestedNextStep.href}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold transition"
                        >
                          <span>{trip.suggestedNextStep.label}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>

                        {trip.role === "OWNER" && (
                          <div className="flex items-center justify-between gap-1.5">
                            <Link
                              href={`/app/trips/${trip.id}/edit`}
                              className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg border border-slate-200 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 transition"
                            >
                              <Edit3 className="w-3 h-3" />
                              Edit
                            </Link>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDuplicate(trip)}
                              className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg border border-slate-200 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 transition disabled:opacity-50 cursor-pointer"
                            >
                              {isBusy ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                              Duplicate
                            </button>
                            {canDelete && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  setConfirmModal({ type: "delete", trip })
                                }
                                className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg border border-rose-200 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 transition disabled:opacity-50 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                            {canCancel && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  setConfirmModal({ type: "cancel", trip })
                                }
                                className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg border border-amber-200 text-[11px] font-semibold text-amber-700 hover:bg-amber-50 transition disabled:opacity-50 cursor-pointer"
                              >
                                <Ban className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Load error */}
      {!loading && error && (
        <div className="bg-white rounded-2xl border border-rose-200 p-6 text-center space-y-3">
          <p className="text-sm font-semibold text-rose-700">{error}</p>
          <button
            type="button"
            onClick={fetchDashboard}
            className="px-4 py-2 rounded-xl bg-sky-500 text-white text-xs font-bold hover:bg-sky-600 transition cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* 5. Original RecommendedPlaces (2 cols) + TravelCompanion (1 col) */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RecommendedPlaces />
        </div>
        <div className="lg:col-span-1">
          <TravelCompanion />
        </div>
      </section>

      {/* Delete / Cancel Confirmation Modal */}
      {confirmModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">
              {confirmModal.type === "delete"
                ? "Delete draft trip?"
                : "Cancel this trip?"}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {confirmModal.type === "delete"
                ? `Are you sure you want to delete "${confirmModal.trip.title}"? This draft trip will be removed from your dashboard.`
                : `Are you sure you want to cancel "${confirmModal.trip.title}"? Published or active trips cannot be deleted — cancelling will mark the trip as cancelled and notify joined members.`}
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                disabled={busyTripId !== null}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
              >
                Keep trip
              </button>
              <button
                type="button"
                onClick={handleConfirmAction}
                disabled={busyTripId !== null}
                className={`px-4 py-2 rounded-xl text-xs font-bold text-white transition disabled:opacity-50 cursor-pointer ${
                  confirmModal.type === "delete"
                    ? "bg-rose-600 hover:bg-rose-700"
                    : "bg-amber-600 hover:bg-amber-700"
                }`}
              >
                {busyTripId !== null
                  ? "Processing..."
                  : confirmModal.type === "delete"
                    ? "Yes, delete draft"
                    : "Yes, cancel trip"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
