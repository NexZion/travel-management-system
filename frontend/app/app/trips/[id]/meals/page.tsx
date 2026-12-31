"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Loader2,
  Plus,
  Trash2,
  Utensils,
} from "lucide-react";
import AuthGuard from "@/components/auth/AuthGuard";
import UserHeader from "@/components/layout/UserHeader";
import UserFooter from "@/components/layout/UserFooter";
import TripPlannerStepper from "@/components/trips/TripPlannerStepper";
import { extractApiError } from "@/lib/api";
import { getTripById, type TripCardData } from "@/lib/trips-api";
import { DIETARY_OPTIONS, getTravelerProfile } from "@/lib/traveler-api";
import {
  createMeal,
  deleteMeal,
  getMeals,
  MEAL_TYPE_OPTIONS,
  type MealsResponse,
} from "@/lib/plan-sets-api";

export default function TripMealsPage() {
  const params = useParams<{ id: string }>();
  const tripId = params?.id;

  const [trip, setTrip] = useState<TripCardData | null>(null);
  const [data, setData] = useState<MealsResponse | null>(null);
  const [dietaryPrefs, setDietaryPrefs] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [dayId, setDayId] = useState("");
  const [mealType, setMealType] = useState("breakfast");
  const [name, setName] = useState("");
  const [plannedTime, setPlannedTime] = useState("");
  const [estimatedCost, setEstimatedCost] = useState("");
  const [dietaryNotes, setDietaryNotes] = useState("");

  async function load() {
    if (!tripId) return;
    setError("");
    setLoading(true);
    try {
      const [tripRes, mealsRes, profileRes] = await Promise.all([
        getTripById(tripId),
        getMeals(tripId),
        getTravelerProfile().catch(() => null),
      ]);
      setTrip(tripRes);
      setData(mealsRes);
      if (profileRes?.dietaryPreferences) {
        setDietaryPrefs(profileRes.dietaryPreferences);
      }
      if (!dayId && mealsRes.days.length > 0) {
        setDayId(mealsRes.days[0].id);
      }
    } catch (err) {
      setError(extractApiError(err, "Could not load meals."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tripId]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!tripId) return;
    setFormError("");
    setNotice("");

    if (!dayId || !name.trim()) {
      setFormError("Please select a day and enter a meal or restaurant name.");
      return;
    }

    try {
      setSubmitting(true);
      await createMeal(tripId, {
        dayId,
        mealType,
        name: name.trim(),
        plannedTime: plannedTime.trim() || undefined,
        estimatedCost: estimatedCost.trim() ? Number(estimatedCost) : undefined,
        dietaryNotes: dietaryNotes.trim() || undefined,
      });
      setName("");
      setPlannedTime("");
      setEstimatedCost("");
      setDietaryNotes("");
      setNotice("Meal added.");
      setData(await getMeals(tripId));
    } catch (err) {
      setFormError(extractApiError(err, "Could not add meal."));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(itemId: string) {
    if (!tripId) return;
    try {
      await deleteMeal(tripId, itemId);
      setData(await getMeals(tripId));
    } catch (err) {
      setFormError(extractApiError(err, "Could not remove meal."));
    }
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#F0F8FF] text-slate-800">
        <UserHeader />
        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <TripPlannerStepper tripId={tripId} activeStep="meals" />

          {loading ? (
            <div className="bg-white rounded-2xl border border-sky-100 p-12 flex flex-col items-center gap-3 text-slate-400">
              <Loader2 className="w-7 h-7 animate-spin text-sky-500" />
              <p className="text-xs font-semibold">Loading meals...</p>
            </div>
          ) : error ? (
            <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center">
              <p className="text-sm font-semibold text-rose-700">{error}</p>
            </div>
          ) : (
            trip &&
            data && (
              <>
                <div className="bg-white rounded-2xl border border-sky-100 shadow-xs p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-sky-500">
                      Step 5 · Meals (T8)
                    </span>
                    <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                      {trip.title}
                    </h1>
                    <p className="text-xs text-slate-500">
                      {data.items.length} planned{" "}
                      {data.items.length === 1 ? "meal" : "meals"} · Total:{" "}
                      <strong className="text-slate-800">
                        {trip.currency}{" "}
                        {data.totalEstimatedCost.toLocaleString()}
                      </strong>
                    </p>
                    {dietaryPrefs.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-[11px] font-semibold text-slate-400">
                          Your dietary profile:
                        </span>
                        {dietaryPrefs.map((pref) => {
                          const label =
                            DIETARY_OPTIONS.find((d) => d.id === pref)?.label ??
                            pref;
                          return (
                            <span
                              key={pref}
                              className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold"
                            >
                              {label}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      href={`/app/trips/${trip.id}/transport`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      Transport
                    </Link>
                    <Link
                      href={`/app/trips/${trip.id}/activities`}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold shadow-xs"
                    >
                      Next: Activities
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Add Meal Form */}
                  <form
                    onSubmit={handleSubmit}
                    className="lg:col-span-4 bg-white rounded-2xl border border-sky-100 shadow-xs p-5 space-y-4"
                  >
                    <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                      <Utensils className="w-4 h-4 text-sky-500" />
                      <h2 className="text-sm font-bold text-slate-900">
                        Add meal
                      </h2>
                    </div>

                    {formError && (
                      <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                        {formError}
                      </div>
                    )}
                    {notice && (
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-700">
                        {notice}
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">
                          Day *
                        </label>
                        <select
                          value={dayId}
                          onChange={(e) => setDayId(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-sky-400"
                        >
                          {data.days.map((d) => (
                            <option key={d.id} value={d.id}>
                              Day {d.dayNumber}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">
                          Meal type *
                        </label>
                        <select
                          value={mealType}
                          onChange={(e) => setMealType(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-sky-400"
                        >
                          {MEAL_TYPE_OPTIONS.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Restaurant or meal name *
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Cafe Chill — Rice & Curry"
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-400"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">
                          Planned time
                        </label>
                        <input
                          type="time"
                          value={plannedTime}
                          onChange={(e) => setPlannedTime(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-400"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">
                          Cost ({trip.currency})
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={estimatedCost}
                          onChange={(e) => setEstimatedCost(e.target.value)}
                          placeholder="e.g. 2500"
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-400"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Dietary notes
                      </label>
                      <input
                        type="text"
                        value={dietaryNotes}
                        onChange={(e) => setDietaryNotes(e.target.value)}
                        placeholder="e.g. Vegetarian option, mild spice"
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-400"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold shadow-xs disabled:opacity-50 cursor-pointer"
                    >
                      {submitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Plus className="w-4 h-4" />
                      )}
                      Add Meal
                    </button>
                  </form>

                  {/* Day-by-Day Meal Grid */}
                  <section className="lg:col-span-8 space-y-4">
                    {data.days.map((day) => {
                      const dayMeals = data.items.filter(
                        (m) => m.dayId === day.id,
                      );
                      return (
                        <div
                          key={day.id}
                          className="bg-white rounded-2xl border border-sky-100 shadow-xs p-5 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <h3 className="text-sm font-bold text-slate-900">
                              {day.title || `Day ${day.dayNumber}`}
                            </h3>
                            <span className="text-[11px] font-medium text-slate-400">
                              {dayMeals.length}{" "}
                              {dayMeals.length === 1 ? "meal" : "meals"}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {MEAL_TYPE_OPTIONS.map((slot) => {
                              const slotMeals = dayMeals.filter(
                                (m) => m.mealType === slot.id,
                              );
                              return (
                                <div
                                  key={slot.id}
                                  className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-3 space-y-2"
                                >
                                  <p className="text-[11px] font-bold uppercase tracking-wider text-sky-600">
                                    {slot.label}
                                  </p>
                                  {slotMeals.length === 0 ? (
                                    <p className="text-xs text-slate-400">
                                      Not planned
                                    </p>
                                  ) : (
                                    slotMeals.map((m) => (
                                      <div
                                        key={m.id}
                                        className="bg-white rounded-lg border border-slate-200/80 p-2.5 flex items-start justify-between gap-2"
                                      >
                                        <div className="min-w-0">
                                          <p className="text-xs font-bold text-slate-800 truncate">
                                            {m.name}
                                          </p>
                                          <p className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                                            {m.plannedTime && (
                                              <span className="inline-flex items-center gap-0.5">
                                                <Clock className="w-3 h-3 text-sky-500" />
                                                {m.plannedTime}
                                              </span>
                                            )}
                                            {m.estimatedCost !== null && (
                                              <span className="font-semibold text-slate-700">
                                                {trip.currency}{" "}
                                                {m.estimatedCost.toLocaleString()}
                                              </span>
                                            )}
                                          </p>
                                          {m.dietaryNotes && (
                                            <p className="text-[10px] text-emerald-700 mt-0.5">
                                              {m.dietaryNotes}
                                            </p>
                                          )}
                                        </div>
                                        <button
                                          type="button"
                                          onClick={() => handleDelete(m.id)}
                                          className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                                          title="Remove meal"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    ))
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </section>
                </div>
              </>
            )
          )}

          <UserFooter />
        </main>
      </div>
    </AuthGuard>
  );
}
