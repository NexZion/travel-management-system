"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Check, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import { extractApiError } from "@/lib/api";
import {
  createVendorListing,
  getVendorListing,
  updateVendorListing,
  type VendorListingCategory,
  type VendorServiceListing,
} from "@/lib/vendor-api";

type AttributeField = {
  key: string;
  label: string;
  kind: "text" | "number" | "list";
  required?: boolean;
  hint?: string;
};

const categories: {
  value: VendorListingCategory;
  label: string;
  description: string;
}[] = [
  {
    value: "ACCOMMODATION",
    label: "Accommodation",
    description: "Hotels, guesthouses, homestays, and other stays",
  },
  {
    value: "RESTAURANT",
    label: "Restaurant",
    description: "Restaurants, cafes, and dining experiences",
  },
  {
    value: "TRANSPORT",
    label: "Transport",
    description: "Vehicles and passenger transport services",
  },
  {
    value: "ACTIVITY",
    label: "Activity",
    description: "Tours, outdoor activities, and experiences",
  },
  {
    value: "GUIDE",
    label: "Guide",
    description: "Local guides and specialist tour leaders",
  },
];

const attributeFields: Record<VendorListingCategory, AttributeField[]> = {
  ACCOMMODATION: [
    { key: "propertyType", label: "Property type", kind: "text", required: true },
    {
      key: "maxGuests",
      label: "Maximum guests",
      kind: "number",
      required: true,
    },
    { key: "bedrooms", label: "Bedrooms", kind: "number" },
    { key: "bathrooms", label: "Bathrooms", kind: "number" },
  ],
  RESTAURANT: [
    { key: "cuisineType", label: "Cuisine type", kind: "text", required: true },
    { key: "seatingCapacity", label: "Seating capacity", kind: "number" },
    {
      key: "dietaryOptions",
      label: "Dietary options",
      kind: "list",
      hint: "Separate options with commas",
    },
  ],
  TRANSPORT: [
    { key: "vehicleType", label: "Vehicle type", kind: "text", required: true },
    {
      key: "passengerCapacity",
      label: "Passenger capacity",
      kind: "number",
      required: true,
    },
    { key: "luggageCapacity", label: "Luggage capacity", kind: "number" },
  ],
  ACTIVITY: [
    { key: "activityType", label: "Activity type", kind: "text", required: true },
    {
      key: "durationMinutes",
      label: "Duration in minutes",
      kind: "number",
      required: true,
    },
    { key: "maxParticipants", label: "Maximum participants", kind: "number" },
  ],
  GUIDE: [
    {
      key: "languages",
      label: "Languages",
      kind: "list",
      required: true,
      hint: "Separate languages with commas",
    },
    {
      key: "specialties",
      label: "Specialties",
      kind: "list",
      required: true,
      hint: "Separate specialties with commas",
    },
    { key: "yearsExperience", label: "Years of experience", kind: "number" },
  ],
};

const steps = ["Service type", "Basic details", "Service details", "Review"];
const inputClass =
  "mt-1.5 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100";
const labelClass = "block text-sm font-semibold text-slate-700";

function attributeFormFromListing(listing: VendorServiceListing) {
  const form: Record<string, string> = {};
  for (const [key, value] of Object.entries(listing.attributes)) {
    if (Array.isArray(value)) {
      form[key] = value
        .filter((item): item is string => typeof item === "string")
        .join(", ");
    } else if (typeof value === "string" || typeof value === "number") {
      form[key] = String(value);
    }
  }
  return form;
}

function listingAttributes(
  category: VendorListingCategory,
  values: Record<string, string>,
) {
  const attributes: Record<string, unknown> = {};
  for (const field of attributeFields[category]) {
    const value = values[field.key]?.trim();
    if (!value) continue;
    if (field.kind === "number") {
      attributes[field.key] = Number(value);
    } else if (field.kind === "list") {
      attributes[field.key] = value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    } else {
      attributes[field.key] = value;
    }
  }
  return attributes;
}

export default function VendorListingForm({
  listingId,
}: {
  listingId?: string;
}) {
  const router = useRouter();
  const [listing, setListing] = useState<VendorServiceListing | null>(null);
  const [category, setCategory] = useState<VendorListingCategory | "">("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [attributes, setAttributes] = useState<Record<string, string>>({});
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(Boolean(listingId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!listingId) return;
    let mounted = true;
    getVendorListing(listingId)
      .then((result) => {
        if (!mounted) return;
        setListing(result);
        setCategory(result.category);
        setTitle(result.title);
        setDescription(result.description ?? "");
        setAttributes(attributeFormFromListing(result));
      })
      .catch((err: unknown) => {
        if (mounted) {
          setError(extractApiError(err, "Could not load this listing."));
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [listingId]);

  function validateCurrentStep() {
    if (step === 0 && !category) {
      setError("Choose a service type to continue.");
      return false;
    }
    if (step === 1 && !title.trim()) {
      setError("Enter a listing title to continue.");
      return false;
    }
    if (step === 2 && category) {
      for (const field of attributeFields[category]) {
        const value = attributes[field.key]?.trim() ?? "";
        if (field.required && !value) {
          setError(`${field.label} is required.`);
          return false;
        }
        if (field.kind === "number" && value) {
          const number = Number(value);
          const minimum = field.key === "yearsExperience" ? 0 : 1;
          if (!Number.isInteger(number) || number < minimum) {
            setError(
              `${field.label} must be a whole number of at least ${minimum}.`,
            );
            return false;
          }
        }
        if (field.kind === "list" && value && !value.split(",").some((part) => part.trim())) {
          setError(`Enter at least one value for ${field.label.toLowerCase()}.`);
          return false;
        }
      }
    }
    setError("");
    return true;
  }

  function continueToNextStep() {
    if (validateCurrentStep()) setStep((current) => Math.min(current + 1, 3));
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!category || !validateCurrentStep()) return;
    setSaving(true);
    setError("");
    const input = {
      title: title.trim(),
      description: description.trim() || undefined,
      attributes: listingAttributes(category, attributes),
    };
    try {
      if (listingId) {
        await updateVendorListing(listingId, {
          ...input,
          description: description.trim() || null,
        });
      } else {
        await createVendorListing({
          ...input,
          category,
          description: description.trim() || undefined,
        });
      }
      router.push("/vendor/listings");
      router.refresh();
    } catch (err: unknown) {
      setError(extractApiError(err, "Could not save this listing."));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-72 items-center justify-center text-sky-700">
        <LoaderCircle className="animate-spin" size={28} />
      </div>
    );
  }

  const selectedCategory = categories.find((item) => item.value === category);

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      <section className="rounded-3xl bg-gradient-to-br from-sky-800 via-sky-700 to-cyan-500 p-6 text-white shadow-lg sm:p-9">
        <Link
          href="/vendor/listings"
          className="inline-flex items-center gap-2 text-sm font-semibold text-sky-100 hover:text-white"
        >
          <ArrowLeft size={16} />
          Back to listings
        </Link>
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-sky-100">
          {listingId ? "Edit listing" : "Create listing"}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
          {listingId ? "Update your service" : "Tell travelers what you offer"}
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-sky-50">
          Complete the four steps. New listings are saved as drafts.
        </p>
      </section>

      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {steps.map((label, index) => (
          <li
            key={label}
            className={`flex items-center gap-2 rounded-xl border px-3 py-3 text-xs font-bold sm:text-sm ${
              step === index
                ? "border-sky-300 bg-sky-50 text-sky-800"
                : step > index
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-slate-200 bg-white text-slate-500"
            }`}
          >
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white text-[11px]">
              {step > index ? <Check size={14} /> : index + 1}
            </span>
            {label}
          </li>
        ))}
      </ol>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm sm:p-7"
      >
        {step === 0 && (
          <section>
            <h2 className="text-xl font-bold text-slate-900">
              Choose a service type
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Choose one of the categories in your vendor registration.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {categories.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  disabled={Boolean(listingId)}
                  onClick={() => setCategory(item.value)}
                  className={`rounded-xl border p-4 text-left transition ${
                    category === item.value
                      ? "border-sky-400 bg-sky-50 ring-2 ring-sky-100"
                      : "border-slate-200 hover:border-sky-200"
                  } disabled:cursor-not-allowed disabled:opacity-80`}
                >
                  <span className="block text-sm font-bold text-slate-900">
                    {item.label}
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-slate-500">
                    {item.description}
                  </span>
                </button>
              ))}
            </div>
            {listingId && (
              <p className="mt-3 text-xs text-slate-500">
                Listing category cannot be changed after creation.
              </p>
            )}
          </section>
        )}

        {step === 1 && (
          <section className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Basic details
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Describe the service clearly so travelers know what to expect.
              </p>
            </div>
            <label className={labelClass}>
              Listing title <span className="text-rose-600">*</span>
              <input
                className={inputClass}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={160}
                required
              />
            </label>
            <label className={labelClass}>
              Description
              <textarea
                className={`${inputClass} min-h-36 py-3`}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                maxLength={5000}
                placeholder="What makes this service special?"
              />
              <span className="mt-1 block text-xs font-normal text-slate-500">
                {description.length}/5000 characters
              </span>
            </label>
          </section>
        )}

        {step === 2 && category && (
          <section className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                {selectedCategory?.label} details
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Add the details travelers need to compare this service.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {attributeFields[category].map((field) => (
                <label key={field.key} className={labelClass}>
                  {field.label}
                  {field.required && <span className="ml-1 text-rose-600">*</span>}
                  <input
                    className={inputClass}
                    type={field.kind === "number" ? "number" : "text"}
                    min={
                      field.kind === "number"
                        ? field.key === "yearsExperience"
                          ? 0
                          : 1
                        : undefined
                    }
                    step={field.kind === "number" ? 1 : undefined}
                    value={attributes[field.key] ?? ""}
                    onChange={(event) =>
                      setAttributes((current) => ({
                        ...current,
                        [field.key]: event.target.value,
                      }))
                    }
                    placeholder={field.kind === "list" ? "e.g. English, Sinhala" : ""}
                  />
                  {field.hint && (
                    <span className="mt-1 block text-xs font-normal text-slate-500">
                      {field.hint}
                    </span>
                  )}
                </label>
              ))}
            </div>
          </section>
        )}

        {step === 3 && category && (
          <section>
            <h2 className="text-xl font-bold text-slate-900">
              Review your listing
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              This listing will be saved as a draft. You can activate it after
              vendor verification is approved.
            </p>
            <div className="mt-5 rounded-xl bg-slate-50 p-5">
              <p className="text-xs font-bold uppercase tracking-wide text-sky-700">
                {selectedCategory?.label}
              </p>
              <h3 className="mt-2 text-xl font-bold text-slate-900">
                {title.trim() || "Untitled service"}
              </h3>
              {description.trim() && (
                <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                  {description.trim()}
                </p>
              )}
              <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                {attributeFields[category].map((field) => {
                  const value = attributes[field.key]?.trim();
                  if (!value) return null;
                  return (
                    <div key={field.key} className="rounded-lg bg-white p-3">
                      <dt className="text-xs font-medium text-slate-500">
                        {field.label}
                      </dt>
                      <dd className="mt-1 text-sm font-semibold text-slate-800">
                        {value}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          </section>
        )}

        <div className="mt-7 flex flex-col-reverse justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row">
          <Button
            type="button"
            variant="secondary"
            disabled={step === 0 || saving}
            onClick={() => {
              setError("");
              setStep((current) => Math.max(current - 1, 0));
            }}
          >
            <ArrowLeft size={15} />
            Back
          </Button>
          {step < 3 ? (
            <Button type="button" onClick={continueToNextStep}>
              Continue
              <ArrowRight size={15} />
            </Button>
          ) : (
            <Button type="submit" loading={saving} disabled={listing?.status === "ARCHIVED"}>
              {listingId ? "Save changes" : "Save as draft"}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
