"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Car,
  Clock,
  Loader2,
  Plus,
  Route,
  Sparkles,
  Trash2,
} from "lucide-react";
import AuthGuard from "@/components/auth/AuthGuard";
import UserHeader from "@/components/layout/UserHeader";
import UserFooter from "@/components/layout/UserFooter";
import TripPlannerStepper from "@/components/trips/TripPlannerStepper";
import { extractApiError } from "@/lib/api";
import { getTripById, type TripCardData } from "@/lib/trips-api";
import {
  createTransport,
  deleteTransport,
  getTransports,
  TRANSPORT_MODE_OPTIONS,
  type SuggestedTransportLeg,
  type TransportsResponse,
} from "@/lib/plan-sets-api";

export default function TripTransportPage() {
  const params = useParams<{ id: string }>();
  const tripId = params?.id;

  const [trip, setTrip] = useState<TripCardData | null>(null);
  const [data, setData] = useState<TransportsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [dayId, setDayId] = useState("");
  const [fromLabel, setFromLabel] = useState("");
  const [toLabel, setToLabel] = useState("");
  const [mode, setMode] = useState("tuk_tuk");
  const [distanceKm, setDistanceKm] = useState("");
  const [durationMin, setDurationMin] = useState("");
  const [estimatedCost, setEstimatedCost] = useState("");
  const [notes, setNotes] = useState("");

  async function load() {
    if (!tripId) return;
    setError("");
    setLoading(true);
    try {
      const [tripRes, transRes] = await Promise.all([
        getTripById(tripId),
        getTransports(tripId),
      ]);
      setTrip(tripRes);
      setData(transRes);
      if (!dayId && transRes.days.length > 0) {
        setDayId(transRes.days[0].id);
      }
    } catch (err) {
      setError(extractApiError(err, "Could not load transport legs."));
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

    if (!dayId || !fromLabel.trim() || !toLabel.trim()) {
      setFormError("Please select a day and enter From & To locations.");
      return;
    }

    try {
      setSubmitting(true);
      await createTransport(tripId, {
        dayId,
        fromLabel: fromLabel.trim(),
        toLabel: toLabel.trim(),
        mode,
        distanceKm: distanceKm.trim() ? Number(distanceKm) : undefined,
        durationMin: durationMin.trim() ? Number(durationMin) : undefined,
        estimatedCost: estimatedCost.trim() ? Number(estimatedCost) : undefined,
        notes: notes.trim() || undefined,
      });
      setFromLabel("");
      setToLabel("");
      setDistanceKm("");
      setDurationMin("");
      setEstimatedCost("");
      setNotes("");
      setNotice("Transport leg added.");
      setData(await getTransports(tripId));
    } catch (err) {
      setFormError(extractApiError(err, "Could not add transport leg."));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleQuickAddSuggested(leg: SuggestedTransportLeg) {
    if (!tripId) return;
    setFormError("");
    setNotice("");
    try {
      await createTransport(tripId, {
        dayId: leg.dayId,
        fromLabel: leg.fromLabel,
        toLabel: leg.toLabel,
        fromPlaceId: leg.fromPlaceId,
        toPlaceId: leg.toPlaceId,
        mode: leg.distanceKm > 15 ? "private_car" : "tuk_tuk",
        distanceKm: leg.distanceKm,
        durationMin: leg.durationMin,
      });
      setNotice(`Added leg: ${leg.fromLabel} → ${leg.toLabel}`);
      setData(await getTransports(tripId));
    } catch (err) {
      setFormError(extractApiError(err, "Could not add suggested leg."));
    }
  }

  async function handleDelete(itemId: string) {
    if (!tripId) return;
    try {
      await deleteTransport(tripId, itemId);
      setData(await getTransports(tripId));
    } catch (err) {
      setFormError(extractApiError(err, "Could not remove leg."));
    }
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#F0F8FF] text-slate-800">
        <UserHeader />
        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <TripPlannerStepper tripId={tripId} activeStep="transport" />

          {loading ? (
            <div className="bg-white rounded-2xl border border-sky-100 p-12 flex flex-col items-center gap-3 text-slate-400">
              <Loader2 className="w-7 h-7 animate-spin text-sky-500" />
              <p className="text-xs font-semibold">Loading transport...</p>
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
                      Step 4 · Transport (T7)
                    </span>
                    <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
                      {trip.title}
                    </h1>
                    <p className="text-xs text-slate-500 mt-1">
                      {data.items.length} transport{" "}
                      {data.items.length === 1 ? "leg" : "legs"} · Total:{" "}
                      <strong className="text-slate-800">
                        {trip.currency}{" "}
                        {data.totalEstimatedCost.toLocaleString()}
                      </strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/app/trips/${trip.id}/stay`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      Stay
                    </Link>
                    <Link
                      href={`/app/trips/${trip.id}/meals`}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold shadow-xs"
                    >
                      Next: Meals
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Auto-suggested legs from consecutive selected places */}
                {data.suggestedLegs.length > 0 && (
                  <section className="bg-white rounded-2xl border border-sky-200 shadow-xs p-5 space-y-3">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-sky-500" />
                      <h2 className="text-sm font-bold text-slate-900">
                        Suggested legs from your selected places (
                        {data.suggestedLegs.length})
                      </h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {data.suggestedLegs.map((leg, idx) => (
                        <div
                          key={`${leg.dayId}-${idx}`}
                          className="rounded-xl border border-sky-100 bg-sky-50/40 p-3 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-[11px] font-bold text-sky-600">
                              Day {leg.dayNumber}
                            </p>
                            <p className="text-xs font-bold text-slate-800 truncate">
                              {leg.fromLabel} → {leg.toLabel}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              ~{leg.distanceKm} km · ~{leg.durationMin} min
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleQuickAddSuggested(leg)}
                            className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-600 text-white text-[11px] font-bold shrink-0 cursor-pointer"
                          >
                            + Add leg
                          </button>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Add Transport Form */}
                  <form
                    onSubmit={handleSubmit}
                    className="lg:col-span-5 bg-white rounded-2xl border border-sky-100 shadow-xs p-5 space-y-4"
                  >
                    <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                      <Car className="w-4 h-4 text-sky-500" />
                      <h2 className="text-sm font-bold text-slate-900">
                        Add transport leg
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
                          Mode *
                        </label>
                        <select
                          value={mode}
                          onChange={(e) => setMode(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-sky-400"
                        >
                          {TRANSPORT_MODE_OPTIONS.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">
                          From *
                        </label>
                        <input
                          type="text"
                          value={fromLabel}
                          onChange={(e) => setFromLabel(e.target.value)}
                          placeholder="e.g. Kandy"
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-400"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">
                          To *
                        </label>
                        <input
                          type="text"
                          value={toLabel}
                          onChange={(e) => setToLabel(e.target.value)}
                          placeholder="e.g. Ella"
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-400"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">
                          Distance (km)
                        </label>
                        <input
                          type="number"
                          min={0}
                          step="0.1"
                          value={distanceKm}
                          onChange={(e) => setDistanceKm(e.target.value)}
                          placeholder="135"
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-400"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">
                          Duration (min)
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={durationMin}
                          onChange={(e) => setDurationMin(e.target.value)}
                          placeholder="180"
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
                          placeholder="3500"
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-400"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Notes
                      </label>
                      <input
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="e.g. 08:47 scenic blue train, 2nd class"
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
                      Add Transport Leg
                    </button>
                  </form>

                  {/* Transport List */}
                  <section className="lg:col-span-7 space-y-3">
                    <h2 className="text-sm font-bold text-slate-900">
                      Planned legs ({data.items.length})
                    </h2>

                    {data.items.length === 0 ? (
                      <div className="bg-white rounded-2xl border border-sky-100 p-10 text-center space-y-2">
                        <Route className="w-7 h-7 text-sky-400 mx-auto" />
                        <p className="text-sm font-bold text-slate-800">
                          No transport legs yet
                        </p>
                        <p className="text-xs text-slate-500">
                          Add trains, tuk-tuks, buses, or private transfers
                          between stops.
                        </p>
                      </div>
                    ) : (
                      data.items.map((leg) => {
                        const day = data.days.find((d) => d.id === leg.dayId);
                        const modeLabel =
                          TRANSPORT_MODE_OPTIONS.find((m) => m.id === leg.mode)
                            ?.label ?? leg.mode;
                        return (
                          <div
                            key={leg.id}
                            className="bg-white rounded-2xl border border-sky-100 shadow-xs p-5 flex items-start justify-between gap-4"
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-center gap-2">
                                <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 text-[11px] font-bold">
                                  Day {day?.dayNumber ?? "?"}
                                </span>
                                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold">
                                  {modeLabel}
                                </span>
                              </div>
                              <h3 className="text-sm font-bold text-slate-900">
                                {leg.fromLabel} → {leg.toLabel}
                              </h3>
                              <p className="text-xs text-slate-500 flex items-center gap-2">
                                {leg.distanceKm !== null && (
                                  <span>{leg.distanceKm} km</span>
                                )}
                                {leg.durationMin !== null && (
                                  <span className="inline-flex items-center gap-1">
                                    <Clock className="w-3 h-3 text-sky-500" />
                                    {leg.durationMin} min
                                  </span>
                                )}
                              </p>
                              {leg.notes && (
                                <p className="text-xs text-slate-500">
                                  {leg.notes}
                                </p>
                              )}
                            </div>

                            <div className="text-right space-y-2 shrink-0">
                              <p className="text-sm font-bold text-slate-900">
                                {leg.estimatedCost !== null
                                  ? `${trip.currency} ${leg.estimatedCost.toLocaleString()}`
                                  : "Cost not set"}
                              </p>
                              <button
                                type="button"
                                onClick={() => handleDelete(leg.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 text-[11px] font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                Remove
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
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
