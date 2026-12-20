"use client";

import { useState, type FormEvent } from "react";
import SectionHead from "@/components/ui/SectionHead";
import { experiences } from "@/lib/constants";

const VIBES = [
  "Adventure",
  "Relaxation",
  "Culture",
  "Nature",
  "Day outs",
  "City Visit",
  "Camping",
  "Adventure & Nature",
] as const;
const TRIP_TYPES = ["Fun Trip", "Family", "Honeymoon", "Solo"] as const;
const STARTING_LOCATIONS = ["Colombo", "Kandy", "Galle"] as const;
const TRAVELER_COUNTS = ["1 Adult", "2 Adults", "3 Adults", "4+ Adults"] as const;
const BUDGETS = ["Budget", "Moderate", "Luxury"] as const;
const DESTINATIONS = [
  "Colombo",
  "Ella",
  "Galle",
  "Kandy",
  "Mirissa",
  "Nuwara Eliya",
  "Sigiriya",
  "Yala",
] as const;

type TravelVibe = (typeof VIBES)[number];
type PlannerRecommendation = Pick<(typeof experiences)[number], "title" | "description">;
type PlannerValues = {
  destination: string;
  tripType: string;
  startingLocation: string;
  startDate: string;
  endDate: string;
  travelerCount: string;
  budget: string;
};
type PlannerField = keyof PlannerValues;
type PlannerErrors = Partial<Record<PlannerField, string>>;
type PlanResult = {
  values: PlannerValues;
  vibe: TravelVibe | null;
  recommendations: PlannerRecommendation[];
};

const INITIAL_VALUES: PlannerValues = {
  destination: "",
  tripType: "",
  startingLocation: "",
  startDate: "",
  endDate: "",
  travelerCount: "",
  budget: "",
};

const RECOMMENDATIONS_BY_VIBE: Record<TravelVibe, readonly string[]> = {
  Adventure: ["Rafting & Adventure", "Wildlife Safaris", "Hiking & Trails"],
  Relaxation: ["Coastal Relaxation", "Tea Country Retreats", "Waterfall Escapes"],
  Culture: ["Cultural Tours", "Food & Flavours", "Village Experiences"],
  Nature: ["Wildlife Safaris", "Waterfall Escapes", "Tea Country Retreats"],
  "Day outs": ["Waterfall Escapes", "Food & Flavours", "Village Experiences"],
  "City Visit": ["Cultural Tours", "Food & Flavours", "Photography Tours"],
  Camping: ["Camping Under Stars", "Hiking & Trails", "Tea Country Retreats"],
  "Adventure & Nature": ["Wildlife Safaris", "Waterfall Escapes", "Hiking & Trails"],
};

const ADDITIONAL_RECOMMENDATIONS: PlannerRecommendation[] = [
  {
    title: "Coastal Relaxation",
    description: "Unwind by the shore with quiet beach time and sunset walks.",
  },
  {
    title: "Tea Country Retreats",
    description: "Enjoy peaceful hillside views and unhurried walks through tea country.",
  },
  {
    title: "Rafting & Adventure",
    description: "Try a guided river-rafting route and other active outdoor adventures.",
  },
];

const PLANNER_RECOMMENDATIONS: PlannerRecommendation[] = [
  ...experiences.map(({ title, description }) => ({ title, description })),
  ...ADDITIONAL_RECOMMENDATIONS,
];

const DEFAULT_RECOMMENDATIONS = [
  "Village Experiences",
  "Food & Flavours",
  "Cultural Tours",
] as const;

function getLocalDateString() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function validatePlanner(values: PlannerValues): PlannerErrors {
  const errors: PlannerErrors = {};

  if (!values.destination.trim()) {
    errors.destination = "Enter a destination.";
  } else if (values.destination.trim().length > 80) {
    errors.destination = "Destination must be 80 characters or fewer.";
  }
  if (!values.tripType) errors.tripType = "Choose a trip type.";
  if (!values.startingLocation) errors.startingLocation = "Choose a starting location.";
  if (!values.startDate) {
    errors.startDate = "Choose a start date.";
  } else if (values.startDate < getLocalDateString()) {
    errors.startDate = "Start date cannot be in the past.";
  }
  if (!values.endDate) {
    errors.endDate = "Choose an end date.";
  } else if (values.startDate && values.endDate < values.startDate) {
    errors.endDate = "End date must be on or after the start date.";
  }
  if (!values.travelerCount) errors.travelerCount = "Choose the number of travelers.";
  if (!values.budget) errors.budget = "Choose a budget range.";

  return errors;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;

  return (
    <p id={id} className="mt-1 text-xs text-red-600">
      {message}
    </p>
  );
}

function SelectField({
  id,
  label,
  options,
  value,
  error,
  onChange,
}: {
  id: PlannerField;
  label: string;
  options: readonly string[];
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  return (
    <label htmlFor={id} className="block text-xs font-medium">
      {label}
      <select
        id={id}
        name={id}
        value={value}
        required
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)}
        className="field mt-1 min-h-12 w-full font-normal"
      >
        <option value="" disabled>
          Choose {label.toLowerCase()}
        </option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <FieldError id={`${id}-error`} message={error} />
    </label>
  );
}

export default function TripPlanner() {
  const [values, setValues] = useState<PlannerValues>(INITIAL_VALUES);
  const [vibe, setVibe] = useState<TravelVibe | null>(null);
  const [errors, setErrors] = useState<PlannerErrors>({});
  const [plan, setPlan] = useState<PlanResult | null>(null);

  function updateField(field: PlannerField, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[field];
      return next;
    });
    setPlan(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validatePlanner(values);
    setErrors(nextErrors);
    setPlan(null);

    if (Object.keys(nextErrors).length > 0) return;

    const submittedVibeValue = new FormData(event.currentTarget).get("vibe");
    const submittedVibe = VIBES.find((option) => option === submittedVibeValue) ?? null;
    const recommendationTitles = submittedVibe
      ? RECOMMENDATIONS_BY_VIBE[submittedVibe]
      : DEFAULT_RECOMMENDATIONS;
    const recommendations = recommendationTitles.map((title) => {
      const recommendation = PLANNER_RECOMMENDATIONS.find((item) => item.title === title);
      if (!recommendation) {
        throw new Error(`Missing local planner recommendation: ${title}`);
      }
      return recommendation;
    });

    setPlan({ values, vibe: submittedVibe, recommendations });
  }

  return (
    <section className="container-x landing-section">
      <SectionHead
        label="Trip planner"
        title="Plan your Sri Lanka adventure in minutes"
        text="Choose a vibe, set your dates, and let Xplore suggest the right mix of experiences, stays, and transport for your budget."
      />
      <form
        noValidate
        onSubmit={handleSubmit}
        className="card space-y-6 p-8 shadow-sm"
      >
        {Object.keys(errors).length > 0 && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            Please check the highlighted fields and try again.
          </p>
        )}
        <div>
          <label htmlFor="destination" className="block text-xs font-medium">
            Destination
            <input
              id="destination"
              name="destination"
              type="text"
              list="destination-options"
              value={values.destination}
              required
              maxLength={80}
              placeholder="e.g. Ella"
              aria-invalid={Boolean(errors.destination)}
              aria-describedby={errors.destination ? "destination-error" : undefined}
              onChange={(event) => updateField("destination", event.target.value)}
              className="field mt-1 min-h-12 w-full font-normal"
            />
            <datalist id="destination-options">
              {DESTINATIONS.map((destination) => (
                <option key={destination} value={destination} />
              ))}
            </datalist>
            <FieldError id="destination-error" message={errors.destination} />
          </label>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <SelectField
            id="tripType"
            label="Trip type"
            options={TRIP_TYPES}
            value={values.tripType}
            error={errors.tripType}
            onChange={(value) => updateField("tripType", value)}
          />
          <SelectField
            id="startingLocation"
            label="Starting location"
            options={STARTING_LOCATIONS}
            value={values.startingLocation}
            error={errors.startingLocation}
            onChange={(value) => updateField("startingLocation", value)}
          />
          <label htmlFor="startDate" className="block text-xs font-medium">
            From date
            <input
              id="startDate"
              name="startDate"
              type="date"
              value={values.startDate}
              required
              aria-invalid={Boolean(errors.startDate)}
              aria-describedby={errors.startDate ? "startDate-error" : undefined}
              onChange={(event) => updateField("startDate", event.target.value)}
              className="field mt-1 min-h-12 w-full font-normal"
            />
            <FieldError id="startDate-error" message={errors.startDate} />
          </label>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <label htmlFor="endDate" className="block text-xs font-medium">
            To date
            <input
              id="endDate"
              name="endDate"
              type="date"
              value={values.endDate}
              min={values.startDate || undefined}
              required
              aria-invalid={Boolean(errors.endDate)}
              aria-describedby={errors.endDate ? "endDate-error" : undefined}
              onChange={(event) => updateField("endDate", event.target.value)}
              className="field mt-1 min-h-12 w-full font-normal"
            />
            <FieldError id="endDate-error" message={errors.endDate} />
          </label>
          <SelectField
            id="travelerCount"
            label="Person count"
            options={TRAVELER_COUNTS}
            value={values.travelerCount}
            error={errors.travelerCount}
            onChange={(value) => updateField("travelerCount", value)}
          />
          <SelectField
            id="budget"
            label="Budget range"
            options={BUDGETS}
            value={values.budget}
            error={errors.budget}
            onChange={(value) => updateField("budget", value)}
          />
        </div>
        <div
          role="group"
          aria-label="Choose a travel vibe (optional)"
          className="flex flex-wrap justify-center gap-3"
        >
          <input type="hidden" name="vibe" value={vibe ?? ""} />
          {VIBES.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={vibe === option}
              onClick={() => {
                setVibe(vibe === option ? null : option);
                setPlan(null);
              }}
              className={`rounded-full px-4 py-2 text-xs ${
                vibe === option ? "bg-primary text-white" : "bg-primary/10 text-primary"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            className="h-12 rounded-lg bg-primary px-6 text-sm font-semibold text-white hover:bg-primary-dark"
          >
            Explore sample ideas
          </button>
        </div>
      </form>
      {plan && (
        <div
          role="status"
          aria-live="polite"
          className="card mt-5 space-y-4 p-6 shadow-sm"
        >
          <div>
            <h3 className="text-lg font-semibold">
              Sample ideas for {plan.values.destination.trim()}
            </h3>
            <p className="mt-1 text-sm text-muted">
              {plan.values.tripType} · {plan.values.startDate} to{" "}
              {plan.values.endDate} · Starting in{" "}
              {plan.values.startingLocation} · {plan.values.travelerCount} ·{" "}
              {plan.values.budget} budget
              {plan.vibe ? ` · ${plan.vibe}` : ""}
            </p>
          </div>
          <p className="text-sm text-muted">
            These locally stored suggestions are examples only—not live search or booking results.
          </p>
          <ul className="grid gap-3 sm:grid-cols-3">
            {plan.recommendations.map((recommendation) => (
              <li key={recommendation.title} className="rounded-xl bg-sky-50 p-4">
                <h4 className="text-sm font-semibold">{recommendation.title}</h4>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  {recommendation.description}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
