"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Image as ImageIcon,
  Info,
  Loader2,
  Minus,
  Plus,
  Users,
  Wallet,
} from "lucide-react";
import TripPlannerStepper from "@/components/trips/TripPlannerStepper";
import { extractApiError } from "@/lib/api";
import {
  countDaysInclusive,
  COVER_IMAGE_PRESETS,
  createTrip,
  formatDateRange,
  todayInputValue,
  toDateInputValue,
  TRIP_TYPE_OPTIONS,
  updateTrip,
  type TripCardData,
  type TripTypeOption,
} from "@/lib/trips-api";

interface TripFormProps {
  mode: "create" | "edit";
  existingTrip?: TripCardData;
}

interface FormState {
  title: string;
  tripType: TripTypeOption;
  startDate: string;
  endDate: string;
  groupSize: number;
  budgetTotal: string;
  coverImage: string;
  notes: string;
}

function buildInitialState(trip?: TripCardData): FormState {
  const today = todayInputValue();
  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 3);
  const defaultEnd = `${nextWeek.getFullYear()}-${String(nextWeek.getMonth() + 1).padStart(2, "0")}-${String(nextWeek.getDate()).padStart(2, "0")}`;

  if (!trip) {
    return {
      title: "",
      tripType: "SOLO",
      startDate: today,
      endDate: defaultEnd,
      groupSize: 1,
      budgetTotal: "",
      coverImage: COVER_IMAGE_PRESETS[0].url,
      notes: "",
    };
  }

  return {
    title: trip.title || "",
    tripType: (trip.tripType as TripTypeOption) || "SOLO",
    startDate: toDateInputValue(trip.startDate) || today,
    endDate: toDateInputValue(trip.endDate) || defaultEnd,
    groupSize: trip.groupSize || 1,
    budgetTotal:
      trip.budgetTotal !== null && trip.budgetTotal !== undefined
        ? String(trip.budgetTotal)
        : "",
    coverImage: trip.coverImage || "",
    notes: trip.notes || "",
  };
}

export default function TripForm({ mode, existingTrip }: TripFormProps) {
  const router = useRouter();
  const initialState = useMemo(
    () => buildInitialState(existingTrip),
    [existingTrip],
  );
  const [form, setForm] = useState<FormState>(initialState);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isDirty = useMemo(
    () => JSON.stringify(form) !== JSON.stringify(initialState),
    [form, initialState],
  );

  useEffect(() => {
    function handleBeforeUnload(e: BeforeUnloadEvent) {
      if (!isDirty) return;
      e.preventDefault();
      e.returnValue = "";
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const today = todayInputValue();
  const dayCount = countDaysInclusive(form.startDate, form.endDate);
  const originalDayCount = existingTrip?.totalDays ?? 0;
  const shortenedBy =
    mode === "edit" && dayCount > 0 && originalDayCount > dayCount
      ? originalDayCount - dayCount
      : 0;
  const extendedBy =
    mode === "edit" && dayCount > originalDayCount
      ? dayCount - originalDayCount
      : 0;

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setSubmitError("");
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function validate(): Record<string, string> {
    const errors: Record<string, string> = {};

    if (form.title.trim().length < 2) {
      errors.title = "Trip title must be at least 2 characters.";
    } else if (form.title.trim().length > 160) {
      errors.title = "Trip title cannot exceed 160 characters.";
    }

    if (!form.startDate) {
      errors.startDate = "Please select a start date.";
    } else if (
      (mode === "create" || form.startDate !== initialState.startDate) &&
      form.startDate < today
    ) {
      errors.startDate = "Past dates are not allowed.";
    }

    if (!form.endDate) {
      errors.endDate = "Please select an end date.";
    } else if (form.startDate && form.endDate < form.startDate) {
      errors.endDate = "End date cannot be before start date.";
    } else if (dayCount > 30) {
      errors.endDate = "Maximum 30 days allowed per trip.";
    }

    if (form.groupSize < 1 || form.groupSize > 50) {
      errors.groupSize = "Group size must be between 1 and 50.";
    }

    if (form.budgetTotal.trim() !== "") {
      const parsed = Number(form.budgetTotal);
      if (Number.isNaN(parsed) || parsed < 0) {
        errors.budgetTotal = "Budget must be a valid positive number.";
      }
    }

    return errors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError("");

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    try {
      setSubmitting(true);
      const budgetNumber =
        form.budgetTotal.trim() !== "" ? Number(form.budgetTotal) : undefined;

      if (mode === "create") {
        const created = await createTrip({
          title: form.title.trim(),
          tripType: form.tripType,
          startDate: form.startDate,
          endDate: form.endDate,
          groupSize: form.groupSize,
          budgetTotal: budgetNumber,
          currency: "LKR",
          coverImage: form.coverImage.trim() || undefined,
          notes: form.notes.trim() || undefined,
        });
        router.push(`/app/trips/${created.id}/places`);
      } else if (existingTrip) {
        await updateTrip(existingTrip.id, {
          title: form.title.trim(),
          tripType: form.tripType,
          startDate: form.startDate,
          endDate: form.endDate,
          groupSize: form.groupSize,
          budgetTotal: budgetNumber ?? null,
          coverImage: form.coverImage.trim() || null,
          notes: form.notes.trim() || null,
        });
        router.push(`/app/trips/${existingTrip.id}/places`);
      }
    } catch (err) {
      setSubmitError(
        extractApiError(
          err,
          mode === "create"
            ? "Could not create trip. Please check the form and try again."
            : "Could not update trip. Please try again.",
        ),
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header & Stepper */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <Link
            href="/app"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-sky-600 transition mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Dashboard
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {mode === "create" ? "Plan a New Trip" : "Edit Trip Details"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {mode === "create"
              ? "Set your dates, group size, and budget — Xplore will automatically generate your day-by-day structure."
              : "Adjust your trip schedule, group size, or cover details."}
          </p>
        </div>
      </div>

      <TripPlannerStepper tripId={existingTrip?.id} activeStep="details" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 bg-white rounded-2xl border border-sky-100 shadow-xs p-6 sm:p-7 space-y-6"
        >
          {submitError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm font-semibold text-rose-700"
            >
              {submitError}
            </div>
          )}

          {/* Title */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">
              Trip title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              maxLength={160}
              value={form.title}
              onChange={(e) => setField("title", e.target.value)}
              placeholder="e.g. 4-Day Hill Country Escape to Ella"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-300"
            />
            {fieldErrors.title && (
              <p className="text-xs font-semibold text-rose-600">
                {fieldErrors.title}
              </p>
            )}
          </div>

          {/* Trip Type */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700">
              Trip type
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {TRIP_TYPE_OPTIONS.map((opt) => {
                const active = form.tripType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setField("tripType", opt.id);
                      if (opt.id === "SOLO" && form.groupSize > 1) {
                        setField("groupSize", 1);
                      } else if (opt.id === "COUPLE" && form.groupSize < 2) {
                        setField("groupSize", 2);
                      }
                    }}
                    className={`rounded-xl border px-3 py-2.5 text-left transition cursor-pointer ${
                      active
                        ? "bg-sky-50 border-sky-500 ring-1 ring-sky-200"
                        : "bg-white border-slate-200 hover:border-sky-300"
                    }`}
                  >
                    <p
                      className={`text-xs font-bold ${
                        active ? "text-sky-700" : "text-slate-800"
                      }`}
                    >
                      {opt.label}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {opt.hint}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dates */}
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <CalendarDays className="w-3.5 h-3.5 text-sky-500" />
                  Start date <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  min={mode === "create" ? today : undefined}
                  value={form.startDate}
                  onChange={(e) => {
                    const nextStart = e.target.value;
                    setField("startDate", nextStart);
                    if (form.endDate && nextStart > form.endDate) {
                      setField("endDate", nextStart);
                    }
                  }}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-400"
                />
                {fieldErrors.startDate && (
                  <p className="text-xs font-semibold text-rose-600">
                    {fieldErrors.startDate}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <CalendarDays className="w-3.5 h-3.5 text-sky-500" />
                  End date <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  min={form.startDate || today}
                  value={form.endDate}
                  onChange={(e) => setField("endDate", e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-400"
                />
                {fieldErrors.endDate && (
                  <p className="text-xs font-semibold text-rose-600">
                    {fieldErrors.endDate}
                  </p>
                )}
              </div>
            </div>

            {dayCount > 0 && dayCount <= 30 && (
              <p className="text-xs font-medium text-slate-500">
                Duration:{" "}
                <span className="font-bold text-sky-700">
                  {dayCount} {dayCount === 1 ? "day" : "days"}
                </span>
                {dayCount > 1 && ` · ${dayCount - 1} nights`} (max 30 days)
              </p>
            )}

            {shortenedBy > 0 && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-amber-800 font-medium">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <span>
                  Shortening dates removes{" "}
                  <strong>
                    {shortenedBy} {shortenedBy === 1 ? "day" : "days"}
                  </strong>
                  . Any places or items assigned to removed days will move to
                  the Unscheduled pool.
                </span>
              </div>
            )}

            {extendedBy > 0 && (
              <div className="rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-sky-800 font-medium">
                <Info className="w-4 h-4 shrink-0 mt-0.5 text-sky-600" />
                <span>
                  Extending dates will add{" "}
                  <strong>
                    {extendedBy} new empty {extendedBy === 1 ? "day" : "days"}
                  </strong>{" "}
                  to your itinerary.
                </span>
              </div>
            )}
          </div>

          {/* Group Size & Budget */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-sky-500" />
                Group size (1–50)
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setField("groupSize", Math.max(1, form.groupSize - 1))
                  }
                  className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={form.groupSize}
                  onChange={(e) =>
                    setField(
                      "groupSize",
                      Math.max(1, Math.min(50, Number(e.target.value) || 1)),
                    )
                  }
                  className="w-20 text-center rounded-xl border border-slate-200 py-2 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-400"
                />
                <button
                  type="button"
                  onClick={() =>
                    setField("groupSize", Math.min(50, form.groupSize + 1))
                  }
                  className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              {fieldErrors.groupSize && (
                <p className="text-xs font-semibold text-rose-600">
                  {fieldErrors.groupSize}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5 text-sky-500" />
                Estimated budget (LKR, optional)
              </label>
              <input
                type="number"
                min={0}
                step="500"
                value={form.budgetTotal}
                onChange={(e) => setField("budgetTotal", e.target.value)}
                placeholder="e.g. 85000"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400"
              />
              {fieldErrors.budgetTotal && (
                <p className="text-xs font-semibold text-rose-600">
                  {fieldErrors.budgetTotal}
                </p>
              )}
            </div>
          </div>

          {/* Cover Image */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5 text-sky-500" />
              Cover image (optional)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {COVER_IMAGE_PRESETS.map((preset) => {
                const selected = form.coverImage === preset.url;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setField("coverImage", preset.url)}
                    className={`relative h-16 rounded-xl overflow-hidden border-2 transition cursor-pointer ${
                      selected
                        ? "border-sky-500 ring-2 ring-sky-200"
                        : "border-transparent hover:border-sky-300"
                    }`}
                  >
                    <img
                      src={preset.url}
                      alt={preset.label}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent flex items-end p-1.5">
                      <span className="text-[10px] font-bold text-white">
                        {preset.label}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
            <input
              type="url"
              value={form.coverImage}
              onChange={(e) => setField("coverImage", e.target.value)}
              placeholder="Or paste an image URL..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400"
            />
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">
              Trip notes (optional)
            </label>
            <textarea
              rows={3}
              maxLength={2000}
              value={form.notes}
              onChange={(e) => setField("notes", e.target.value)}
              placeholder="Key goals, travel pace, special occasions..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400"
            />
          </div>

          {/* Submit Row */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
            <Link
              href="/app"
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold shadow-xs transition disabled:opacity-50 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {mode === "create" ? "Creating trip..." : "Saving changes..."}
                </>
              ) : (
                <>
                  {mode === "create"
                    ? "Create Trip & Select Places"
                    : "Save & Continue"}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Live Preview Card */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-sky-100 shadow-xs overflow-hidden">
            <div className="relative h-44 bg-gradient-to-br from-sky-500 to-cyan-600">
              {form.coverImage && (
                <img
                  src={form.coverImage}
                  alt="Trip cover preview"
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
              <div className="absolute top-3 left-3 flex items-center gap-1.5">
                <span className="px-2.5 py-0.5 rounded-full bg-white/95 text-[11px] font-bold text-slate-800">
                  Draft
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-sky-600/90 text-[11px] font-bold text-white capitalize">
                  {form.tripType.toLowerCase()}
                </span>
              </div>
              <div className="absolute bottom-3 left-4 right-4 text-white">
                <h3 className="text-lg font-bold leading-snug line-clamp-2">
                  {form.title.trim() || "Your Sri Lanka Adventure"}
                </h3>
                <p className="text-xs text-white/85 mt-0.5">
                  {formatDateRange(form.startDate, form.endDate)}
                </p>
              </div>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span>Days generated</span>
                <span className="font-bold text-slate-900">
                  {dayCount > 0 ? `${dayCount} days` : "—"}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Travelers</span>
                <span className="font-bold text-slate-900">
                  {form.groupSize} {form.groupSize === 1 ? "person" : "people"}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Estimated budget</span>
                <span className="font-bold text-slate-900">
                  {form.budgetTotal.trim()
                    ? `LKR ${Number(form.budgetTotal).toLocaleString()}`
                    : "Not set yet"}
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
