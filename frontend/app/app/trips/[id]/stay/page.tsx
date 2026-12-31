"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bed,
  Check,
  Loader2,
  MapPin,
  Plus,
  Trash2,
} from "lucide-react";
import AuthGuard from "@/components/auth/AuthGuard";
import UserHeader from "@/components/layout/UserHeader";
import UserFooter from "@/components/layout/UserFooter";
import TripPlannerStepper from "@/components/trips/TripPlannerStepper";
import { extractApiError } from "@/lib/api";
import {
  getTripById,
  toDateInputValue,
  type TripCardData,
} from "@/lib/trips-api";
import {
  createAccommodation,
  deleteAccommodation,
  getAccommodations,
  type AccommodationsResponse,
} from "@/lib/plan-sets-api";

export default function TripStayPage() {
  const params = useParams<{ id: string }>();
  const tripId = params?.id;

  const [trip, setTrip] = useState<TripCardData | null>(null);
  const [data, setData] = useState<AccommodationsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [checkInDate, setCheckInDate] = useState("");
  const [checkOutDate, setCheckOutDate] = useState("");
  const [rooms, setRooms] = useState(1);
  const [estimatedCost, setEstimatedCost] = useState("");
  const [notes, setNotes] = useState("");

  async function load() {
    if (!tripId) return;
    setError("");
    setLoading(true);
    try {
      const [tripRes, stayRes] = await Promise.all([
        getTripById(tripId),
        getAccommodations(tripId),
      ]);
      setTrip(tripRes);
      setData(stayRes);
      if (!checkInDate && tripRes.startDate) {
        setCheckInDate(toDateInputValue(tripRes.startDate));
      }
      if (!checkOutDate && tripRes.endDate) {
        setCheckOutDate(toDateInputValue(tripRes.endDate));
      }
    } catch (err) {
      setError(extractApiError(err, "Could not load accommodations."));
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

    if (name.trim().length < 2) {
      setFormError("Please enter a stay name.");
      return;
    }
    if (!checkInDate || !checkOutDate || checkOutDate <= checkInDate) {
      setFormError("Check-out date must be after check-in date.");
      return;
    }
    if (rooms < 1) {
      setFormError("Rooms must be at least 1.");
      return;
    }

    try {
      setSubmitting(true);
      await createAccommodation(tripId, {
        name: name.trim(),
        address: address.trim() || undefined,
        checkInDate,
        checkOutDate,
        rooms,
        estimatedCost: estimatedCost.trim() ? Number(estimatedCost) : undefined,
        notes: notes.trim() || undefined,
      });
      setName("");
      setAddress("");
      setEstimatedCost("");
      setNotes("");
      setNotice("Stay added to your trip.");
      const refreshed = await getAccommodations(tripId);
      setData(refreshed);
    } catch (err) {
      setFormError(extractApiError(err, "Could not add stay."));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(itemId: string) {
    if (!tripId) return;
    setFormError("");
    try {
      await deleteAccommodation(tripId, itemId);
      const refreshed = await getAccommodations(tripId);
      setData(refreshed);
    } catch (err) {
      setFormError(extractApiError(err, "Could not remove stay."));
    }
  }

  const tripMinDate = toDateInputValue(trip?.startDate);
  const tripMaxDate = toDateInputValue(trip?.endDate);

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#F0F8FF] text-slate-800">
        <UserHeader />
        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <TripPlannerStepper tripId={tripId} activeStep="stay" />

          {loading ? (
            <div className="bg-white rounded-2xl border border-sky-100 p-12 flex flex-col items-center gap-3 text-slate-400">
              <Loader2 className="w-7 h-7 animate-spin text-sky-500" />
              <p className="text-xs font-semibold">Loading stays...</p>
            </div>
          ) : error ? (
            <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center">
              <p className="text-sm font-semibold text-rose-700">{error}</p>
            </div>
          ) : (
            trip &&
            data && (
              <>
                {/* Header */}
                <div className="bg-white rounded-2xl border border-sky-100 shadow-xs p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-sky-500">
                      Step 3 · Accommodation (T6)
                    </span>
                    <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
                      {trip.title}
                    </h1>
                    <p className="text-xs text-slate-500 mt-1">
                      {data.coverage.coveredCount} of{" "}
                      {data.coverage.nights.length} nights covered · Estimated
                      stay total:{" "}
                      <strong className="text-slate-800">
                        {trip.currency}{" "}
                        {data.totalEstimatedCost.toLocaleString()}
                      </strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/app/trips/${trip.id}/places`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      Places
                    </Link>
                    <Link
                      href={`/app/trips/${trip.id}/transport`}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold shadow-xs"
                    >
                      Next: Transport
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Night-by-night coverage bar */}
                {data.coverage.nights.length > 0 && (
                  <section className="bg-white rounded-2xl border border-sky-100 shadow-xs p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-sm font-bold text-slate-900">
                        Night-by-night coverage
                      </h2>
                      {data.coverage.uncoveredCount > 0 ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 bg-amber-50 px-3 py-1 rounded-full">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          {data.coverage.uncoveredCount} uncovered{" "}
                          {data.coverage.uncoveredCount === 1
                            ? "night"
                            : "nights"}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                          <Check className="w-3.5 h-3.5" />
                          All nights covered
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
                      {data.coverage.nights.map((night) => (
                        <div
                          key={night.date}
                          className={`rounded-xl border p-2.5 text-xs ${
                            night.covered
                              ? "bg-emerald-50/70 border-emerald-200 text-emerald-900"
                              : "bg-amber-50/70 border-amber-200 text-amber-900"
                          }`}
                        >
                          <p className="font-bold">Night {night.nightNumber}</p>
                          <p className="text-[11px] opacity-80">{night.date}</p>
                          <p className="text-[10px] font-semibold mt-1 truncate">
                            {night.covered ? night.stayName : "No stay yet"}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Add Stay Manually Form */}
                  <form
                    onSubmit={handleSubmit}
                    className="lg:col-span-5 bg-white rounded-2xl border border-sky-100 shadow-xs p-5 space-y-4"
                  >
                    <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                      <Bed className="w-4 h-4 text-sky-500" />
                      <h2 className="text-sm font-bold text-slate-900">
                        Add stay manually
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

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Property / Hotel name *
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Ella Green Stay"
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-400"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Address (optional)
                      </label>
                      <input
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="e.g. Waterfall Road, Ella"
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-400"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">
                          Check-in *
                        </label>
                        <input
                          type="date"
                          min={tripMinDate}
                          max={tripMaxDate}
                          value={checkInDate}
                          onChange={(e) => setCheckInDate(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-400"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">
                          Check-out *
                        </label>
                        <input
                          type="date"
                          min={checkInDate || tripMinDate}
                          max={tripMaxDate}
                          value={checkOutDate}
                          onChange={(e) => setCheckOutDate(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-400"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">
                          Rooms *
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={50}
                          value={rooms}
                          onChange={(e) =>
                            setRooms(Math.max(1, Number(e.target.value) || 1))
                          }
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-400"
                        />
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
                          placeholder="e.g. 24000"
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
                        placeholder="Breakfast included, late check-in..."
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
                      Add Stay
                    </button>
                  </form>

                  {/* Stays List */}
                  <section className="lg:col-span-7 space-y-3">
                    <h2 className="text-sm font-bold text-slate-900">
                      Planned stays ({data.items.length})
                    </h2>

                    {data.items.length === 0 ? (
                      <div className="bg-white rounded-2xl border border-sky-100 p-10 text-center space-y-2">
                        <Bed className="w-7 h-7 text-sky-400 mx-auto" />
                        <p className="text-sm font-bold text-slate-800">
                          No stays planned yet
                        </p>
                        <p className="text-xs text-slate-500">
                          Add hotels, guesthouses, or homestays for your trip
                          nights.
                        </p>
                      </div>
                    ) : (
                      data.items.map((stay) => (
                        <div
                          key={stay.id}
                          className="bg-white rounded-2xl border border-sky-100 shadow-xs p-5 flex items-start justify-between gap-4"
                        >
                          <div className="space-y-1.5">
                            <h3 className="text-base font-bold text-slate-900">
                              {stay.name}
                            </h3>
                            {stay.address && (
                              <p className="text-xs text-slate-500 flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5 text-sky-500" />
                                {stay.address}
                              </p>
                            )}
                            <p className="text-xs font-semibold text-sky-700">
                              {stay.checkInDate} → {stay.checkOutDate} ·{" "}
                              {stay.rooms} {stay.rooms === 1 ? "room" : "rooms"}
                            </p>
                            {stay.notes && (
                              <p className="text-xs text-slate-500">
                                {stay.notes}
                              </p>
                            )}
                          </div>

                          <div className="text-right space-y-2 shrink-0">
                            <p className="text-sm font-bold text-slate-900">
                              {stay.estimatedCost !== null
                                ? `${stay.currency} ${stay.estimatedCost.toLocaleString()}`
                                : "Cost not set"}
                            </p>
                            <button
                              type="button"
                              onClick={() => handleDelete(stay.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 text-[11px] font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                              Remove
                            </button>
                          </div>
                        </div>
                      ))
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
