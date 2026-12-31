"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";
import type { TripCardData } from "@/lib/trips-api";

interface TravelBudgetProps {
  trip?: TripCardData | null;
  loading?: boolean;
}

export default function TravelBudget({
  trip,
  loading = false,
}: TravelBudgetProps) {
  const budgetTotal = trip?.budgetTotal ?? null;
  const currency = trip?.currency ?? "LKR";
  const groupSize = trip?.groupSize ?? 1;
  const perPerson =
    budgetTotal !== null && groupSize > 0
      ? Math.round(budgetTotal / groupSize)
      : null;

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">Travel budget</h2>
        <span className="text-xs text-slate-400 font-medium truncate max-w-[140px]">
          {trip ? trip.title : "No active trip"}
        </span>
      </div>

      {/* Main Budget Card (Exact Original Design) */}
      <div className="bg-white rounded-2xl border border-sky-100 p-6 shadow-xs flex flex-col justify-between space-y-6 min-h-[260px]">
        {loading ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-4 w-32 bg-slate-200 rounded" />
            <div className="h-7 w-40 bg-slate-200 rounded" />
            <div className="h-2 w-full bg-slate-100 rounded-full" />
            <div className="h-2 w-3/4 bg-slate-100 rounded-full" />
          </div>
        ) : !trip ? (
          <div className="my-auto text-center space-y-2 py-6">
            <p className="text-sm font-bold text-slate-800">
              Budget tracker ready
            </p>
            <p className="text-xs text-slate-400">
              Create a trip with an optional budget to track per-person and
              category costs.
            </p>
          </div>
        ) : (
          <>
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">
                  Target trip budget
                </span>
                <span className="bg-emerald-50 text-emerald-700 text-xs font-bold px-2.5 py-0.5 rounded-full">
                  {budgetTotal !== null ? "Set" : "Optional"}
                </span>
              </div>

              <div className="mt-2">
                <h3 className="text-2xl font-bold text-slate-900 tracking-tight">
                  {budgetTotal !== null
                    ? `${currency} ${budgetTotal.toLocaleString()}`
                    : "Not set yet"}
                </h3>
                <p className="text-xs text-slate-400 font-medium mt-0.5">
                  {perPerson !== null
                    ? `~${currency} ${perPerson.toLocaleString()} per person · ${groupSize} ${groupSize === 1 ? "traveler" : "travelers"}`
                    : `For ${groupSize} ${groupSize === 1 ? "traveler" : "travelers"}`}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {(
                [
                  { label: "Stay", done: trip.planCompleteness.stay },
                  { label: "Transport", done: trip.planCompleteness.transport },
                  {
                    label: "Meals & Activities",
                    done:
                      trip.planCompleteness.meals ||
                      trip.planCompleteness.activities,
                  },
                ] as const
              ).map((item) => (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-600 font-medium">
                      {item.label}
                    </span>
                    <span className="text-slate-500 font-semibold">
                      {item.done ? "Planned" : "Not planned yet"}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full bg-sky-500 rounded-full transition-all ${
                        item.done ? "w-full" : "w-[8%]"
                      }`}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-sky-500 shrink-0" />
                <span className="text-xs font-semibold text-slate-700">
                  Update budget anytime in trip details.
                </span>
              </div>
              <Link
                href={`/app/trips/${trip.id}/edit`}
                className="text-xs font-bold text-sky-600 hover:text-sky-700 shrink-0"
              >
                Edit
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
