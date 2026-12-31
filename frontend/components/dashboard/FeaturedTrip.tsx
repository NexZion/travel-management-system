"use client";

import Link from "next/link";
import {
  ArrowRight,
  Ban,
  Check,
  Copy,
  Edit3,
  MapPin,
  Route,
  Trash2,
} from "lucide-react";
import {
  formatDateRange,
  STATUS_STYLES,
  type TripCardData,
} from "@/lib/trips-api";

interface FeaturedTripProps {
  trip?: TripCardData | null;
  loading?: boolean;
  onDuplicate?: (trip: TripCardData) => void;
  onDelete?: (trip: TripCardData) => void;
  onCancel?: (trip: TripCardData) => void;
}

const STEPS = [
  { key: "places", label: "Places" },
  { key: "stay", label: "Stay" },
  { key: "transport", label: "Transport" },
  { key: "meals", label: "Meals" },
  { key: "activities", label: "Activities" },
] as const;

export default function FeaturedTrip({
  trip,
  loading = false,
  onDuplicate,
  onDelete,
  onCancel,
}: FeaturedTripProps) {
  if (loading) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            Your next adventure
          </h2>
        </div>
        <div className="bg-white rounded-2xl border border-sky-100 shadow-xs overflow-hidden grid grid-cols-1 md:grid-cols-2 animate-pulse">
          <div className="min-h-[260px] bg-slate-200" />
          <div className="p-6 space-y-4">
            <div className="h-4 w-28 bg-slate-200 rounded-full" />
            <div className="h-6 w-3/4 bg-slate-200 rounded" />
            <div className="h-3 w-1/2 bg-slate-100 rounded" />
            <div className="h-10 w-full bg-slate-100 rounded-xl" />
            <div className="h-2 w-full bg-slate-100 rounded-full" />
            <div className="h-10 w-40 bg-slate-200 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            Your next adventure
          </h2>
        </div>
        <div className="bg-white rounded-2xl border border-sky-100 shadow-xs p-8 sm:p-10 text-center space-y-4 min-h-[280px] flex flex-col items-center justify-center">
          <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-500 flex items-center justify-center">
            <MapPin className="w-6 h-6" />
          </div>
          <div className="space-y-1 max-w-sm">
            <h3 className="text-lg font-bold text-slate-900">
              No trips planned yet
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Create your first trip to auto-generate your days and plan places,
              stays, transport, meals, and activities.
            </p>
          </div>
          <Link
            href="/app/trips/new"
            className="inline-flex items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-xs transition"
          >
            <span>Start planning</span>
            <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
          </Link>
        </div>
      </div>
    );
  }

  const statusMeta = STATUS_STYLES[trip.status] ?? STATUS_STYLES.DRAFT;
  const daysUntil = trip.startDate
    ? Math.ceil(
        (new Date(trip.startDate).getTime() - Date.now()) /
          (1000 * 60 * 60 * 24),
      )
    : null;
  const canDelete = trip.role === "OWNER" && trip.status === "DRAFT";
  const canCancel =
    trip.role === "OWNER" &&
    trip.status !== "DRAFT" &&
    trip.status !== "COMPLETED" &&
    trip.status !== "CANCELLED";

  return (
    <div className="space-y-3">
      {/* 1. Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">
          Your next adventure
        </h2>
        <Link
          href="#my-trips-section"
          className="flex items-center gap-1 group"
        >
          <span className="text-xs font-bold text-sky-600 group-hover:text-sky-700 transition">
            All trips
          </span>
          <ArrowRight className="w-3.5 h-3.5 stroke-[2.5] text-sky-600 group-hover:text-sky-700 transition" />
        </Link>
      </div>

      {/* 2. Main Split Card (Exact Original Design) */}
      <div className="bg-white rounded-2xl border border-sky-100 shadow-xs overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* Left: Cover Image */}
        <div className="relative min-h-[260px] md:min-h-full bg-gradient-to-br from-sky-500 to-cyan-600">
          {trip.coverImage && (
            <img
              src={trip.coverImage}
              alt={trip.title}
              className="absolute inset-0 w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

          {daysUntil !== null && daysUntil >= 0 && (
            <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-xs px-3 py-1 rounded-full text-[11px] font-bold text-slate-800 shadow-xs">
              {daysUntil === 0 ? "Starts today" : `${daysUntil} days to go`}
            </div>
          )}

          <div className="absolute bottom-4 left-4 right-4 text-white">
            <h3 className="text-xl font-bold leading-snug line-clamp-2">
              {trip.title}
            </h3>
            <p className="text-xs text-white/90 flex items-center gap-1 mt-0.5 font-medium capitalize">
              <MapPin className="w-3.5 h-3.5 text-sky-300 shrink-0" />
              <span>
                {trip.tripType.toLowerCase()} trip · {trip.totalDays}{" "}
                {trip.totalDays === 1 ? "day" : "days"}
              </span>
            </p>
          </div>
        </div>

        {/* Right: Trip Details */}
        <div className="p-6 flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between text-xs">
              <span
                className={`font-bold text-xs px-2.5 py-0.5 rounded-full border ${statusMeta.className}`}
              >
                {statusMeta.label}
              </span>
              <span className="text-slate-400 text-xs font-medium">
                {trip.groupSize}{" "}
                {trip.groupSize === 1 ? "traveler" : "travelers"}
              </span>
            </div>

            <h3 className="text-xl font-bold text-slate-900 mt-2 line-clamp-1">
              {trip.title}
            </h3>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              {formatDateRange(trip.startDate, trip.endDate)} ·{" "}
              {trip.totalDays} {trip.totalDays === 1 ? "day" : "days"}
              {trip.totalDays > 1 ? `, ${trip.totalDays - 1} nights` : ""}
            </p>
          </div>

          {/* Suggested Next Step Box */}
          <div className="bg-sky-50/70 border border-sky-100 rounded-xl p-3 flex items-center gap-2.5">
            <Route className="w-4 h-4 text-sky-500 shrink-0" />
            <span className="text-xs font-semibold text-slate-700">
              Next step: {trip.suggestedNextStep.label}
            </span>
          </div>

          {/* Plan Completeness Bar */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-xs font-semibold text-slate-700">
                Plan completeness ({trip.planCompleteness.completedSteps}/5)
              </span>
              <span className="text-xs font-bold text-sky-600">
                {trip.planCompleteness.percentage}%
              </span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-sky-500 rounded-full transition-all"
                style={{ width: `${trip.planCompleteness.percentage}%` }}
              />
            </div>
            <div className="flex flex-wrap gap-1 pt-0.5">
              {STEPS.map((s) => {
                const done = trip.planCompleteness[s.key];
                return (
                  <span
                    key={s.key}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      done
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {done && <Check className="w-2.5 h-2.5" />}
                    {s.label}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="pt-1 flex flex-wrap items-center gap-2">
            <Link
              href={trip.suggestedNextStep.href}
              className="inline-flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-600 px-4 py-2.5 rounded-xl shadow-xs transition text-white text-xs font-bold"
            >
              <span>{trip.suggestedNextStep.label}</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
            </Link>

            {trip.role === "OWNER" && (
              <>
                <Link
                  href={`/app/trips/${trip.id}/edit`}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit
                </Link>
                {onDuplicate && (
                  <button
                    type="button"
                    onClick={() => onDuplicate(trip)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Duplicate
                  </button>
                )}
                {canDelete && onDelete && (
                  <button
                    type="button"
                    onClick={() => onDelete(trip)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-rose-200 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                )}
                {canCancel && onCancel && (
                  <button
                    type="button"
                    onClick={() => onCancel(trip)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-amber-200 text-xs font-semibold text-amber-700 hover:bg-amber-50 transition cursor-pointer"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    Cancel
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
