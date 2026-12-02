"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarDays, MapPin, Search, Sparkles } from "lucide-react";
import TravelImagePlaceholder from "@/components/ui/TravelImagePlaceholder";
import { tripData, type TripStatus } from "@/lib/tripData";

const statusFilters: Array<"All" | TripStatus> = [
  "All",
  "Upcoming",
  "Ongoing",
  "Completed",
];

const statusStyles: Record<TripStatus, string> = {
  Upcoming: "bg-sky-50 text-sky-700",
  Ongoing: "bg-amber-50 text-amber-700",
  Completed: "bg-emerald-50 text-emerald-700",
};

export default function TripsListing() {
  const [activeStatus, setActiveStatus] = useState<"All" | TripStatus>("All");
  const [query, setQuery] = useState("");

  const filteredTrips = useMemo(() => {
    const searchTerm = query.trim().toLocaleLowerCase();

    return tripData.filter((trip) => {
      const matchesStatus =
        activeStatus === "All" || trip.status === activeStatus;
      const matchesSearch =
        !searchTerm ||
        `${trip.name} ${trip.destination}`
          .toLocaleLowerCase()
          .includes(searchTerm);

      return matchesStatus && matchesSearch;
    });
  }, [activeStatus, query]);

  function clearFilters() {
    setActiveStatus("All");
    setQuery("");
  }

  return (
    <main className="mx-auto w-full max-w-[1440px] px-4 py-8 text-slate-800 sm:px-6 lg:px-8 lg:py-12">
      <section aria-labelledby="trips-title">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-sky-600">
              Your travel space
            </p>
            <h1
              id="trips-title"
              className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl"
            >
              Your journeys, all in one place.
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Keep track of the places you are looking forward to and the
              journeys you have already made.
            </p>
          </div>
          <Link
            href="/trips/new"
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-sky-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
          >
            <Sparkles aria-hidden="true" size={16} />
            Plan a Trip
          </Link>
        </div>

        <div className="mt-7 rounded-2xl border border-sky-100 bg-white p-4 shadow-sm sm:p-5">
          <label className="relative block">
            <span className="sr-only">Search trips by name or destination</span>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search trips by name or destination"
              className="h-11 w-full rounded-xl border border-sky-100 bg-white pl-10 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-sky-300 focus:ring-2 focus:ring-sky-100"
            />
          </label>

          <div
            className="mt-4 flex flex-wrap gap-2"
            role="group"
            aria-label="Filter trips by status"
          >
            {statusFilters.map((status) => {
              const isActive = activeStatus === status;
              const count =
                status === "All"
                  ? tripData.length
                  : tripData.filter((trip) => trip.status === status).length;

              return (
                <button
                  key={status}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveStatus(status)}
                  className={`inline-flex min-h-9 items-center gap-2 rounded-xl px-3.5 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                    isActive
                      ? "bg-sky-100 text-sky-800"
                      : "bg-slate-50 text-slate-600 hover:bg-sky-50 hover:text-sky-700"
                  }`}
                >
                  {status}
                  <span
                    className={`text-[10px] ${
                      isActive ? "text-sky-700" : "text-slate-400"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section aria-label="Trip results" className="mt-7">
        <p className="mb-4 text-sm text-slate-500" aria-live="polite">
          {filteredTrips.length === 1
            ? "1 trip"
            : `${filteredTrips.length} trips`}
        </p>

        {filteredTrips.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredTrips.map((trip) => (
              <Link
                key={trip.id}
                href={`/trips/${trip.id}`}
                aria-label={`View trip: ${trip.name}`}
                className="group overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <article>
                  <TravelImagePlaceholder
                    kind={trip.visual}
                    label={trip.destination}
                    className="h-44 w-full sm:h-48"
                  />
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="text-base font-bold leading-snug text-slate-900 transition-colors group-hover:text-sky-700">
                        {trip.name}
                      </h2>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${statusStyles[trip.status]}`}
                      >
                        {trip.status}
                      </span>
                    </div>

                    <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-sky-700">
                      <MapPin aria-hidden="true" size={14} />
                      {trip.destination}
                    </p>
                    <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-slate-400">
                      <CalendarDays aria-hidden="true" size={14} />
                      {trip.dates}
                    </p>
                    <p className="mt-4 line-clamp-2 text-sm leading-6 text-slate-500">
                      {trip.description}
                    </p>
                    <span className="mt-4 inline-flex text-xs font-bold text-sky-700">
                      View trip
                      <span
                        aria-hidden="true"
                        className="ml-1 transition-transform group-hover:translate-x-1"
                      >
                        →
                      </span>
                    </span>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-sky-200 bg-white px-5 py-14 text-center">
            <h2 className="text-lg font-bold text-slate-900">No trips found</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Try another trip name or destination, or choose a different
              status filter.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 rounded-xl border border-sky-100 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:border-sky-300 hover:bg-sky-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              Clear search and filters
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
