"use client";

import Link from "next/link";
import { Check } from "lucide-react";

const STEPS = [
  { key: "details", label: "Details", path: "edit" },
  { key: "places", label: "Places", path: "places" },
  { key: "stay", label: "Stay", path: "stay" },
  { key: "transport", label: "Transport", path: "transport" },
  { key: "meals", label: "Meals", path: "meals" },
  { key: "activities", label: "Activities", path: "activities" },
  { key: "itinerary", label: "Itinerary", path: "itinerary" },
  { key: "budget", label: "Budget", path: "budget" },
  { key: "plan", label: "Final Plan", path: "plan" },
] as const;

export type PlannerStepKey = (typeof STEPS)[number]["key"];

export default function TripPlannerStepper({
  tripId,
  activeStep,
}: {
  tripId?: string;
  activeStep: PlannerStepKey;
}) {
  const activeIdx = STEPS.findIndex((s) => s.key === activeStep);

  return (
    <div className="bg-white rounded-2xl border border-sky-100 shadow-xs px-4 py-3 overflow-x-auto">
      <ol className="flex items-center gap-2 min-w-max">
        {STEPS.map((step, idx) => {
          const isCurrent = step.key === activeStep;
          const isPast = idx < activeIdx;
          const href = tripId ? `/app/trips/${tripId}/${step.path}` : null;

          const pill = (
            <div
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                isCurrent
                  ? "bg-sky-600 text-white shadow-2xs"
                  : isPast
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                    : "bg-slate-50 text-slate-500 border border-slate-200/80 hover:border-sky-200 hover:text-slate-700"
              }`}
            >
              <span
                className={`w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center ${
                  isCurrent
                    ? "bg-white/20 text-white"
                    : isPast
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-200 text-slate-600"
                }`}
              >
                {isPast ? <Check className="w-2.5 h-2.5" /> : idx + 1}
              </span>
              <span>{step.label}</span>
            </div>
          );

          return (
            <li key={step.key} className="flex items-center gap-2">
              {href && !isCurrent ? <Link href={href}>{pill}</Link> : pill}
              {idx < STEPS.length - 1 && (
                <span className="w-4 h-px bg-slate-200 shrink-0" />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
