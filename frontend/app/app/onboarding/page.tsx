"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  Globe2,
  Heart,
  Loader2,
  Sparkles,
  Utensils,
} from "lucide-react";
import AuthGuard from "@/components/auth/AuthGuard";
import { extractApiError } from "@/lib/api";
import {
  completeTravelerOnboarding,
  DIETARY_OPTIONS,
  getTravelerProfile,
  INTEREST_OPTIONS,
  LANGUAGE_OPTIONS,
  TRAVEL_STYLE_OPTIONS,
} from "@/lib/traveler-api";

const TOTAL_STEPS = 3;

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [interests, setInterests] = useState<string[]>([]);
  const [travelStyles, setTravelStyles] = useState<string[]>([]);
  const [languages, setLanguages] = useState<string[]>(["English"]);
  const [dietaryPreferences, setDietaryPreferences] = useState<string[]>([]);

  const [initialLoading, setInitialLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [skipping, setSkipping] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadExisting() {
      try {
        const profile = await getTravelerProfile();
        if (!active) return;
        if (profile.interests.length > 0) setInterests(profile.interests);
        if (profile.travelStyles.length > 0)
          setTravelStyles(profile.travelStyles);
        if (profile.languages.length > 0) setLanguages(profile.languages);
        if (profile.dietaryPreferences.length > 0)
          setDietaryPreferences(profile.dietaryPreferences);
      } catch {
        // Keep defaults if profile cannot be preloaded
      } finally {
        if (active) setInitialLoading(false);
      }
    }
    loadExisting();
    return () => {
      active = false;
    };
  }, []);

  function toggleValue(
    value: string,
    list: string[],
    setter: (next: string[]) => void,
  ) {
    if (list.includes(value)) {
      setter(list.filter((item) => item !== value));
    } else {
      setter([...list, value]);
    }
  }

  async function handleSkip() {
    setError("");
    try {
      setSkipping(true);
      await completeTravelerOnboarding({});
      router.replace("/app");
    } catch (err) {
      setError(
        extractApiError(
          err,
          "Could not skip onboarding right now. Please try again.",
        ),
      );
    } finally {
      setSkipping(false);
    }
  }

  async function handleFinish() {
    setError("");
    try {
      setSubmitting(true);
      await completeTravelerOnboarding({
        interests,
        travelStyles,
        languages,
        dietaryPreferences,
      });
      router.replace("/app");
    } catch (err) {
      setError(
        extractApiError(
          err,
          "Could not save your preferences. Please try again.",
        ),
      );
    } finally {
      setSubmitting(false);
    }
  }

  const progressPercent = Math.round((step / TOTAL_STEPS) * 100);

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#F0F8FF] text-slate-800 flex flex-col">
        {/* Top bar */}
        <header className="bg-white/80 backdrop-blur-md border-b border-sky-100">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-sky-500 flex items-center justify-center text-white font-bold text-lg shadow-xs">
                X
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-800">
                Xplore
              </span>
            </div>

            <button
              type="button"
              onClick={handleSkip}
              disabled={skipping || submitting}
              className="text-sm font-semibold text-slate-500 hover:text-sky-600 transition disabled:opacity-50 cursor-pointer"
            >
              {skipping ? "Skipping..." : "Skip for now"}
            </button>
          </div>
        </header>

        {/* Main Card */}
        <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
          <div className="w-full max-w-2xl bg-white rounded-2xl border border-sky-100 shadow-sm p-6 sm:p-8 space-y-6">
            {/* Progress indicator */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span className="text-sky-600">
                  Step {step} of {TOTAL_STEPS}
                </span>
                <span>{progressPercent}% complete</span>
              </div>
              <div className="h-2 w-full bg-sky-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-sky-500 rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] font-medium">
                <span
                  className={
                    step >= 1 ? "text-sky-600 font-semibold" : "text-slate-400"
                  }
                >
                  1. Interests
                </span>
                <span
                  className={
                    step >= 2
                      ? "text-sky-600 font-semibold text-center"
                      : "text-slate-400 text-center"
                  }
                >
                  2. Travel Style
                </span>
                <span
                  className={
                    step >= 3
                      ? "text-sky-600 font-semibold text-right"
                      : "text-slate-400 text-right"
                  }
                >
                  3. Languages & Diet
                </span>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 font-medium"
              >
                {error}
              </div>
            )}

            {initialLoading ? (
              <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate-400">
                <Loader2 className="w-7 h-7 animate-spin text-sky-500" />
                <p className="text-sm font-medium">
                  Loading your preferences...
                </p>
              </div>
            ) : (
              <>
                {/* Step 1: Interests */}
                {step === 1 && (
                  <div className="space-y-5">
                    <div className="space-y-1.5">
                      <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-600 bg-sky-50 px-2.5 py-1 rounded-full">
                        <Heart className="w-3.5 h-3.5" />
                        Optional
                      </div>
                      <h1 className="text-2xl font-bold text-slate-900">
                        What excites you most when traveling?
                      </h1>
                      <p className="text-sm text-slate-500">
                        Pick a few interests so Xplore can prefill smarter place
                        and activity suggestions later. You can change these
                        anytime.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2.5">
                      {INTEREST_OPTIONS.map((option) => {
                        const selected = interests.includes(option.id);
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() =>
                              toggleValue(option.id, interests, setInterests)
                            }
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition cursor-pointer ${
                              selected
                                ? "bg-sky-500 text-white border-sky-500 shadow-xs"
                                : "bg-white text-slate-600 border-slate-200 hover:border-sky-300 hover:bg-sky-50/50"
                            }`}
                          >
                            {selected && <Check className="w-4 h-4" />}
                            <span>{option.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Step 2: Travel Style */}
                {step === 2 && (
                  <div className="space-y-5">
                    <div className="space-y-1.5">
                      <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-600 bg-sky-50 px-2.5 py-1 rounded-full">
                        <Compass className="w-3.5 h-3.5" />
                        Your Pace
                      </div>
                      <h1 className="text-2xl font-bold text-slate-900">
                        How do you like to travel?
                      </h1>
                      <p className="text-sm text-slate-500">
                        Select one or more travel styles that match your vibe.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {TRAVEL_STYLE_OPTIONS.map((style) => {
                        const selected = travelStyles.includes(style.id);
                        return (
                          <button
                            key={style.id}
                            type="button"
                            onClick={() =>
                              toggleValue(
                                style.id,
                                travelStyles,
                                setTravelStyles,
                              )
                            }
                            className={`text-left p-4 rounded-xl border transition cursor-pointer ${
                              selected
                                ? "bg-sky-50 border-sky-500 ring-2 ring-sky-200"
                                : "bg-white border-slate-200 hover:border-sky-300"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-slate-900">
                                {style.label}
                              </span>
                              <span
                                className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                                  selected
                                    ? "bg-sky-500 border-sky-500 text-white"
                                    : "border-slate-300"
                                }`}
                              >
                                {selected && <Check className="w-3 h-3" />}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                              {style.description}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Step 3: Languages & Dietary */}
                {step === 3 && (
                  <div className="space-y-6">
                    <div className="space-y-1.5">
                      <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-600 bg-sky-50 px-2.5 py-1 rounded-full">
                        <Sparkles className="w-3.5 h-3.5" />
                        Almost Done
                      </div>
                      <h1 className="text-2xl font-bold text-slate-900">
                        Languages & dietary preferences
                      </h1>
                      <p className="text-sm text-slate-500">
                        Helps group trip hosts connect with you and tailors meal
                        planning.
                      </p>
                    </div>

                    {/* Languages */}
                    <div className="space-y-2.5">
                      <label className="flex items-center gap-2 text-sm font-bold text-slate-800">
                        <Globe2 className="w-4 h-4 text-sky-500" />
                        Spoken languages
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {LANGUAGE_OPTIONS.map((lang) => {
                          const selected = languages.includes(lang);
                          return (
                            <button
                              key={lang}
                              type="button"
                              onClick={() =>
                                toggleValue(lang, languages, setLanguages)
                              }
                              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                                selected
                                  ? "bg-sky-500 text-white border-sky-500"
                                  : "bg-white text-slate-600 border-slate-200 hover:border-sky-300"
                              }`}
                            >
                              {selected && <Check className="w-3.5 h-3.5" />}
                              <span>{lang}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Dietary */}
                    <div className="space-y-2.5">
                      <label className="flex items-center gap-2 text-sm font-bold text-slate-800">
                        <Utensils className="w-4 h-4 text-sky-500" />
                        Dietary needs
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {DIETARY_OPTIONS.map((diet) => {
                          const selected = dietaryPreferences.includes(diet.id);
                          return (
                            <button
                              key={diet.id}
                              type="button"
                              onClick={() =>
                                toggleValue(
                                  diet.id,
                                  dietaryPreferences,
                                  setDietaryPreferences,
                                )
                              }
                              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                                selected
                                  ? "bg-emerald-600 text-white border-emerald-600"
                                  : "bg-white text-slate-600 border-slate-200 hover:border-emerald-300"
                              }`}
                            >
                              {selected && <Check className="w-3.5 h-3.5" />}
                              <span>{diet.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* Navigation Footer */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setError("");
                        setStep((prev) => Math.max(1, prev - 1));
                      }}
                      disabled={submitting || skipping}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition disabled:opacity-50 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Back
                    </button>
                  ) : (
                    <div />
                  )}

                  {step < TOTAL_STEPS ? (
                    <button
                      type="button"
                      onClick={() => {
                        setError("");
                        setStep((prev) => Math.min(TOTAL_STEPS, prev + 1));
                      }}
                      disabled={submitting || skipping}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-sm font-bold shadow-xs transition disabled:opacity-50 cursor-pointer"
                    >
                      Next
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleFinish}
                      disabled={submitting || skipping}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold shadow-xs transition disabled:opacity-50 cursor-pointer"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          Finish & Go to Dashboard
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}
