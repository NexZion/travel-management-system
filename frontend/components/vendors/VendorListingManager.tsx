"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Archive,
  Building2,
  CarFront,
  Compass,
  Edit3,
  LoaderCircle,
  Pause,
  Play,
  Plus,
  Store,
  UserRoundCheck,
} from "lucide-react";
import { extractApiError } from "@/lib/api";
import {
  getVendorListings,
  updateVendorListingStatus,
  type VendorListingCategory,
  type VendorListingStatus,
  type VendorServiceListing,
} from "@/lib/vendor-api";

const categoryLabels: Record<VendorListingCategory, string> = {
  ACCOMMODATION: "Accommodation",
  RESTAURANT: "Restaurant",
  TRANSPORT: "Transport",
  ACTIVITY: "Activity",
  GUIDE: "Guide",
};

const statusStyles: Record<VendorListingStatus, string> = {
  DRAFT: "bg-slate-100 text-slate-700",
  ACTIVE: "bg-emerald-50 text-emerald-700",
  PAUSED: "bg-amber-50 text-amber-800",
  ARCHIVED: "bg-rose-50 text-rose-700",
};

const categoryIcons: Record<VendorListingCategory, typeof Building2> = {
  ACCOMMODATION: Building2,
  RESTAURANT: Store,
  TRANSPORT: CarFront,
  ACTIVITY: Compass,
  GUIDE: UserRoundCheck,
};

function displayAttribute(value: unknown) {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string").join(", ");
  }
  if (typeof value === "string" || typeof value === "number") return String(value);
  return "";
}

export default function VendorListingManager() {
  const [listings, setListings] = useState<VendorServiceListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    getVendorListings()
      .then((result) => {
        if (mounted) setListings(result);
      })
      .catch((err: unknown) => {
        if (mounted) {
          setError(extractApiError(err, "Could not load your listings."));
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  async function changeStatus(
    listing: VendorServiceListing,
    status: VendorListingStatus,
  ) {
    if (
      status === "ARCHIVED" &&
      !window.confirm(`Archive "${listing.title}"? You cannot reactivate it.`)
    ) {
      return;
    }
    setBusyId(listing.id);
    setError("");
    try {
      const updated = await updateVendorListingStatus(listing.id, status);
      setListings((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
    } catch (err: unknown) {
      setError(extractApiError(err, "Could not update this listing."));
    } finally {
      setBusyId("");
    }
  }

  const activeCount = listings.filter((item) => item.status === "ACTIVE").length;
  const draftCount = listings.filter((item) => item.status === "DRAFT").length;

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-5 rounded-3xl bg-gradient-to-br from-sky-800 via-sky-700 to-cyan-500 p-6 text-white shadow-lg sm:flex-row sm:items-end sm:p-9">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-100">
            Vendor workspace
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Your listings
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-sky-50">
            Create and manage the services your business offers to travelers.
          </p>
        </div>
        <Link
          href="/vendor/listings/new"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-sky-800 shadow-sm transition hover:bg-sky-50"
        >
          <Plus size={17} />
          Create listing
        </Link>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "All listings", value: listings.length },
          { label: "Active", value: activeCount },
          { label: "Drafts", value: draftCount },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm"
          >
            <p className="text-sm font-medium text-slate-500">{item.label}</p>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">
              {loading ? "—" : item.value}
            </p>
          </div>
        ))}
      </section>

      {loading ? (
        <div className="flex min-h-48 items-center justify-center text-sky-700">
          <LoaderCircle className="animate-spin" size={28} />
        </div>
      ) : listings.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <Building2 className="mx-auto text-slate-400" size={30} />
          <h2 className="mt-3 text-lg font-bold text-slate-900">
            No listings yet
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-slate-500">
            Start with one service. You can save it as a draft and activate it
            after your vendor profile is approved.
          </p>
          <Link
            href="/vendor/listings/new"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-sky-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-sky-800"
          >
            <Plus size={16} />
            Create your first listing
          </Link>
        </section>
      ) : (
        <section className="grid gap-4">
          {listings.map((listing) => {
            const Icon = categoryIcons[listing.category];
            const attributes = Object.entries(listing.attributes)
              .map(([key, value]) => [key, displayAttribute(value)] as const)
              .filter(([, value]) => value)
              .slice(0, 3);
            return (
              <article
                key={listing.id}
                className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="flex min-w-0 gap-4">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sky-50 text-sky-700">
                      <Icon size={20} />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="break-words text-lg font-bold text-slate-900">
                          {listing.title}
                        </h2>
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${statusStyles[listing.status]}`}
                        >
                          {listing.status.toLowerCase()}
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-sky-700">
                        {categoryLabels[listing.category]}
                      </p>
                      {listing.description && (
                        <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">
                          {listing.description}
                        </p>
                      )}
                      {attributes.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {attributes.map(([key, value]) => (
                            <span
                              key={key}
                              className="rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs text-slate-600"
                            >
                              <span className="font-semibold">{key}</span>: {value}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
                    {listing.status !== "ARCHIVED" && (
                      <Link
                        href={`/vendor/listings/${listing.id}/edit`}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                      >
                        <Edit3 size={14} />
                        Edit
                      </Link>
                    )}
                    {listing.status !== "ARCHIVED" && (
                      <button
                        type="button"
                        disabled={busyId === listing.id}
                        onClick={() =>
                          changeStatus(
                            listing,
                            listing.status === "ACTIVE" ? "PAUSED" : "ACTIVE",
                          )
                        }
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-sky-700 px-3 py-2 text-xs font-bold text-white hover:bg-sky-800 disabled:opacity-50"
                      >
                        {busyId === listing.id ? (
                          <LoaderCircle className="animate-spin" size={14} />
                        ) : listing.status === "ACTIVE" ? (
                          <Pause size={14} />
                        ) : (
                          <Play size={14} />
                        )}
                        {listing.status === "ACTIVE" ? "Pause" : "Activate"}
                      </button>
                    )}
                    {listing.status !== "ARCHIVED" && (
                      <button
                        type="button"
                        disabled={busyId === listing.id}
                        onClick={() => changeStatus(listing, "ARCHIVED")}
                        aria-label={`Archive ${listing.title}`}
                        className="grid min-h-10 w-10 place-items-center rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                      >
                        <Archive size={15} />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
