"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Clock,
  Compass,
  Loader2,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import AuthGuard from "@/components/auth/AuthGuard";
import UserHeader from "@/components/layout/UserHeader";
import UserFooter from "@/components/layout/UserFooter";
import TripPlannerStepper from "@/components/trips/TripPlannerStepper";
import { extractApiError } from "@/lib/api";
import { getTripById, type TripCardData } from "@/lib/trips-api";
import {
  ACTIVITY_CATEGORIES,
  createActivity,
  deleteActivity,
  getActivities,
  type ActivitiesResponse,
} from "@/lib/plan-sets-api";

export default function TripActivitiesPage() {
  const params = useParams<{ id: string }>();
  const tripId = params?.id;

  const [trip, setTrip] = useState<TripCardData | null>(null);
  const [data, setData] = useState<ActivitiesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [dayId, setDayId] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>(ACTIVITY_CATEGORIES[0]);
  const [startTime, setStartTime] = useState("");
  const [durationMin, setDurationMin] = useState(60);
  const [participants, setParticipants] = useState(1);
  const [estimatedCost, setEstimatedCost] = useState("");
  const [notes, setNotes] = useState("");

  async function load() {
    if (!tripId) return;
    setError("");
    setLoading(true);
    try {
      const [tripRes, actRes] = await Promise.all([
        getTripById(tripId),
        getActivities(tripId),
      ]);
      setTrip(tripRes);
      setData(actRes);
      setParticipants(tripRes.groupSize || 1);
      if (!dayId && actRes.days.length > 0) {
        setDayId(actRes.days[0].id);
      }
    } catch (err) {
      setError(extractApiError(err, "Could not load activities."));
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
    if (!tripId || !trip) return;
    setFormError("");
    setNotice("");

    if (title.trim().length < 2) {
      setFormError("Activity title is required.");
      return;
    }
    if (durationMin < 15 || durationMin > 720) {
      setFormError("Duration must be between 15 minutes and 12 hours (720 min).");
      return;
    }
    if (participants < 1 || participants > trip.groupSize) {
      setFormError(`Participants cannot exceed group size (${trip.groupSize}).`);
      return;
    }

    try {
      setSubmitting(true);
      await createActivity(tripId, {
        dayId,
        title: title.trim(),
        category,
        startTime: startTime.trim() || undefined,
        durationMin,
        participants,
        estimatedCost: estimatedCost.trim() ? Number(estimatedCost) : undefined,
        notes: notes.trim() || undefined,
      });
      setTitle("");
      setStartTime("");
      setEstimatedCost("");
      setNotes("");
      setNotice("Activity added.");
      setData(await getActivities(tripId));
    } catch (err) {
      setFormError(extractApiError(err, "Could not add activity."));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(itemId: string) {
    if (!tripId) return;
    try {
      await deleteActivity(tripId, itemId);
      setData(await getActivities(tripId));
    } catch (err) {
      setFormError(extractApiError(err, "Could not remove activity."));
    }
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#F0F8FF] text-slate-800">
        <UserHeader />
        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <TripPlannerStepper tripId={tripId} activeStep="activities" />

          {loading ? (
            <div className="bg-white rounded-2xl border border-sky-100 p-12 flex flex-col items-center gap-3 text-slate-400">
              <Loader2 className="w-7 h-7 animate-spin text-sky-500" />
              <p className="text-xs font-semibold">Loading activities...</p>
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
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-sky-500">
                      Step 6 · Activities (T9)
                    </span>
                    <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
                      {trip.title}
                    </h1>
                    <p className="text-xs text-slate-500 mt-1">
                      {data.items.length} planned{" "}
                      {data.items.length === 1 ? "activity" : "activities"} ·
                      Group size: {trip.groupSize} · Total:{" "}
                      <strong className="text-slate-800">
                        {trip.currency}{" "}
                        {data.totalEstimatedCost.toLocaleString()}
                      </strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/app/trips/${trip.id}/meals`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      Meals
                    </Link>
                    <Link
                      href={`/app/trips/${trip.id}/itinerary`}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold shadow-xs"
                    >
                      Next: Itinerary
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Add Activity Form */}
                  <form
                    onSubmit={handleSubmit}
                    className="lg:col-span-5 bg-white rounded-2xl border border-sky-100 shadow-xs p-5 space-y-4"
                  >
                    <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                      <Compass className="w-4 h-4 text-sky-500" />
                      <h2 className="text-sm font-bold text-slate-900">
                        Add activity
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
                          Category
                        </label>
                        <select
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-sky-400"
                        >
                          {ACTIVITY_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Activity title *
                      </label>
                      <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g. Flying Ravana Zipline"
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-400"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">
                          Start time
                        </label>
                        <input
                          type="time"
                          value={startTime}
                          onChange={(e) => setStartTime(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-400"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">
                          Duration (min)
                        </label>
                        <input
                          type="number"
                          min={15}
                          max={720}
                          value={durationMin}
                          onChange={(e) =>
                            setDurationMin(Number(e.target.value) || 60)
                          }
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-400"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">
                          People (≤{trip.groupSize})
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={trip.groupSize}
                          value={participants}
                          onChange={(e) =>
                            setParticipants(Number(e.target.value) || 1)
                          }
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-400"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Estimated cost ({trip.currency})
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={estimatedCost}
                        onChange={(e) => setEstimatedCost(e.target.value)}
                        placeholder="e.g. 6500"
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-400"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Notes
                      </label>
                      <input
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Bring hiking shoes & water"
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
                      Add Activity
                    </button>
                  </form>

                  {/* Per-day Activity List */}
                  <section className="lg:col-span-7 space-y-4">
                    {data.days.map((day) => {
                      const dayActs = data.items.filter(
                        (a) => a.dayId === day.id,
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
                              {dayActs.length}{" "}
                              {dayActs.length === 1 ? "activity" : "activities"}
                            </span>
                          </div>

                          {dayActs.length === 0 ? (
                            <p className="text-xs text-slate-400">
                              No activities scheduled for this day yet.
                            </p>
                          ) : (
                            <div className="space-y-2.5">
                              {dayActs.map((act) => (
                                <div
                                  key={act.id}
                                  className={`rounded-xl border p-3.5 flex items-start justify-between gap-3 ${
                                    act.hasTimeOverlap
                                      ? "border-amber-300 bg-amber-50/40"
                                      : "border-slate-200/80 bg-slate-50/40"
                                  }`}
                                >
                                  <div className="space-y-1">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <h4 className="text-xs font-bold text-slate-900">
                                        {act.title}
                                      </h4>
                                      {act.category && (
                                        <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 text-[10px] font-bold">
                                          {act.category}
                                        </span>
                                      )}
                                      {act.hasTimeOverlap && (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                                          <AlertTriangle className="w-3 h-3" />
                                          Time overlap
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-[11px] text-slate-500 flex flex-wrap items-center gap-2.5">
                                      {act.startTime && (
                                        <span className="inline-flex items-center gap-1">
                                          <Clock className="w-3 h-3 text-sky-500" />
                                          {act.startTime}
                                        </span>
                                      )}
                                      {act.durationMin && (
                                        <span>{act.durationMin} min</span>
                                      )}
                                      {act.participants && (
                                        <span className="inline-flex items-center gap-1">
                                          <Users className="w-3 h-3 text-sky-500" />
                                          {act.participants} people
                                        </span>
                                      )}
                                    </p>
                                    {act.notes && (
                                      <p className="text-[11px] text-slate-500">
                                        {act.notes}
                                      </p>
                                    )}
                                  </div>

                                  <div className="text-right space-y-1.5 shrink-0">
                                    <p className="text-xs font-bold text-slate-900">
                                      {act.estimatedCost !== null
                                        ? `${trip.currency} ${act.estimatedCost.toLocaleString()}`
                                        : "Cost not set"}
                                    </p>
                                    <button
                                      type="button"
                                      onClick={() => handleDelete(act.id)}
                                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-rose-200 text-[10px] font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                      Remove
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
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
