"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import AuthGuard from "@/components/auth/AuthGuard";
import UserHeader from "@/components/layout/UserHeader";
import UserFooter from "@/components/layout/UserFooter";
import TripForm from "@/components/trips/TripForm";
import { extractApiError } from "@/lib/api";
import { getTripById, type TripCardData } from "@/lib/trips-api";

export default function EditTripPage() {
  const params = useParams<{ id: string }>();
  const [trip, setTrip] = useState<TripCardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!params?.id) return;
    let active = true;
    getTripById(params.id)
      .then((data) => {
        if (active) setTrip(data);
      })
      .catch((err) => {
        if (active) {
          setError(extractApiError(err, "Could not load trip details."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [params?.id]);

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#F0F8FF] text-slate-800">
        <UserHeader />
        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          {loading && (
            <div className="bg-white rounded-2xl border border-sky-100 p-12 flex flex-col items-center justify-center gap-3 text-slate-400">
              <Loader2 className="w-7 h-7 animate-spin text-sky-500" />
              <p className="text-xs font-semibold">Loading trip details...</p>
            </div>
          )}

          {!loading && error && (
            <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center space-y-3">
              <p className="text-sm font-semibold text-rose-700">{error}</p>
              <Link
                href="/app"
                className="inline-block px-4 py-2 rounded-xl bg-sky-500 text-white text-xs font-bold"
              >
                Back to Dashboard
              </Link>
            </div>
          )}

          {!loading && trip && <TripForm mode="edit" existingTrip={trip} />}
          <UserFooter />
        </main>
      </div>
    </AuthGuard>
  );
}
