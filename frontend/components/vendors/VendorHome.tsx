"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  FileCheck2,
  ListPlus,
  ShieldCheck,
  Store,
} from "lucide-react";
import { extractApiError } from "@/lib/api";
import {
  getVendorProfile,
  type VendorProfile,
  type VendorProfileStatus,
} from "@/lib/vendor-api";

const statusLabel: Record<VendorProfileStatus, string> = {
  DRAFT: "Draft",
  PENDING: "Under review",
  NEEDS_INFO: "Needs information",
  APPROVED: "Approved",
  REJECTED: "Not approved",
};

export default function VendorHome() {
  const [profile, setProfile] = useState<VendorProfile | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    getVendorProfile()
      .then((result) => {
        if (mounted) setProfile(result);
      })
      .catch((err: unknown) => {
        if (mounted) {
          setError(extractApiError(err, "Could not load your vendor workspace."));
        }
      })
      .finally(() => {
        if (mounted) setLoaded(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const status = profile?.verificationStatus;

  return (
    <div className="space-y-7">
      <section className="rounded-3xl bg-gradient-to-br from-sky-800 via-sky-700 to-cyan-500 p-6 text-white shadow-lg sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-100">
          Xplore partner workspace
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Welcome to your vendor workspace
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-sky-50">
          Register your business and complete verification to prepare for
          publishing services on Xplore.
        </p>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      <section className="grid gap-5 md:grid-cols-3">
        <Link
          href="/vendor/register"
          className="group rounded-2xl border border-sky-100 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-sky-50 text-sky-700">
            <ListPlus size={20} />
          </span>
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            Business registration
          </h2>
          <p className="mt-1 text-sm leading-6 text-slate-500">
            Add your business details, service categories, contact information,
            and location.
          </p>
          <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-sky-700">
            {profile ? "Update registration" : "Start registration"}
            <ArrowRight
              className="transition-transform group-hover:translate-x-1"
              size={16}
            />
          </span>
        </Link>

        <Link
          href="/vendor/verification"
          className="group rounded-2xl border border-sky-100 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
            {status === "APPROVED" ? (
              <ShieldCheck size={20} />
            ) : (
              <FileCheck2 size={20} />
            )}
          </span>
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            Documents & verification
          </h2>
          <p className="mt-1 text-sm leading-6 text-slate-500">
            Upload supporting documents, follow review progress, and resubmit
            if more information is needed.
          </p>
          <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-sky-700">
            {loaded && status ? statusLabel[status] : "View verification"}
            <ArrowRight
              className="transition-transform group-hover:translate-x-1"
              size={16}
            />
          </span>
        </Link>
        <Link
          href="/vendor/listings"
          className="group rounded-2xl border border-sky-100 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-violet-50 text-violet-700">
            <Store size={20} />
          </span>
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            Listing management
          </h2>
          <p className="mt-1 text-sm leading-6 text-slate-500">
            Create, edit, activate, pause, or archive your services.
          </p>
          <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-sky-700">
            Manage listings
            <ArrowRight
              className="transition-transform group-hover:translate-x-1"
              size={16}
            />
          </span>
        </Link>
      </section>

      <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-6">
        <h2 className="text-base font-bold text-slate-900">
          More vendor tools are being added in roadmap order
        </h2>
        <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-500">
          Listing media, availability, pricing, bookings, reviews, and earnings
          will appear here as those steps are completed.
        </p>
      </section>
    </div>
  );
}
