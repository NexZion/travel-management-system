"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { getTravelerProfile } from "@/lib/traveler-api";

export default function ProfileCompletenessNudge() {
  const [percentage, setPercentage] = useState<number | null>(null);
  const [onboardingCompleted, setOnboardingCompleted] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    getTravelerProfile()
      .then((profile) => {
        if (!active) return;
        setPercentage(profile.profileCompleteness.percentage);
        setOnboardingCompleted(profile.onboardingCompleted);
      })
      .catch(() => {
        // Non-blocking nudge
      });
    return () => {
      active = false;
    };
  }, []);

  if (percentage === null || percentage >= 100) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-sky-200 bg-white px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
      <div className="flex items-start sm:items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <p className="text-sm font-bold text-slate-900">
            Your traveler profile is {percentage}% complete
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            Add your interests, travel style, and emergency contact for better
            suggestions and smoother group trips.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {!onboardingCompleted && (
          <Link
            href="/app/onboarding"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-sky-200 text-xs font-bold text-sky-700 hover:bg-sky-50 transition"
          >
            Quick Setup
          </Link>
        )}
        <Link
          href="/app/profile"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold transition"
        >
          Complete Profile
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
