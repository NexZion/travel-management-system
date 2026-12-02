"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, MapPin, Search, SlidersHorizontal } from "lucide-react";
import TravelImagePlaceholder from "@/components/ui/TravelImagePlaceholder";
import {
  destinationData,
  type DestinationCategory,
} from "@/lib/destinationData";

const categories: DestinationCategory[] = [
  "Mountains & nature",
  "Beaches & islands",
  "Wildlife & adventure",
  "Heritage & culture",
];
const pageSize = 6;

export default function DestinationsListing() {
  const [query, setQuery] = useState("");
  const [district, setDistrict] = useState("");
  const [category, setCategory] = useState("");
  const [sortOrder, setSortOrder] = useState("featured");
  const [page, setPage] = useState(1);

  const districts = useMemo(
    () => [...new Set(destinationData.map((destination) => destination.district))].sort(),
    [],
  );

  const filteredDestinations = useMemo(() => {
    const searchTerm = query.trim().toLocaleLowerCase();
    const matches = destinationData.filter((destination) => {
      const searchableText = [
        destination.name,
        destination.district,
        destination.description,
        destination.category,
        ...destination.tags,
      ]
        .join(" ")
        .toLocaleLowerCase();

      return (
        (!searchTerm || searchableText.includes(searchTerm)) &&
        (!district || destination.district === district) &&
        (!category || destination.category === category)
      );
    });

    if (sortOrder === "name-asc") {
      matches.sort((first, second) => first.name.localeCompare(second.name));
    } else if (sortOrder === "name-desc") {
      matches.sort((first, second) => second.name.localeCompare(first.name));
    }

    return matches;
  }, [category, district, query, sortOrder]);

  const pageCount = Math.ceil(filteredDestinations.length / pageSize);
  const visibleDestinations = filteredDestinations.slice(
    (page - 1) * pageSize,
    page * pageSize,
  );

  function clearFilters() {
    setQuery("");
    setDistrict("");
    setCategory("");
    setSortOrder("featured");
    setPage(1);
  }

  function updateSearch(value: string) {
    setQuery(value);
    setPage(1);
  }

  function updateDistrict(value: string) {
    setDistrict(value);
    setPage(1);
  }

  function updateCategory(value: string) {
    setCategory(value);
    setPage(1);
  }

  function updateSortOrder(value: string) {
    setSortOrder(value);
    setPage(1);
  }

  return (
    <main className="container-x py-10 md:py-14">
      <section aria-labelledby="destinations-title">
        <p className="eyebrow">Explore Sri Lanka</p>
        <div className="max-w-3xl">
          <h1 id="destinations-title" className="section-title">
            Find a place that feels like you.
          </h1>
          <p className="section-description">
            Browse island escapes, hill country hideaways, wild landscapes, and
            places rich with history.
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-line bg-white p-4 shadow-sm md:p-5">
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-[minmax(240px,1fr)_minmax(160px,0.65fr)_minmax(190px,0.8fr)_minmax(160px,0.65fr)_auto]">
            <label className="relative block">
              <span className="sr-only">Search destinations</span>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => updateSearch(event.target.value)}
                placeholder="Search destinations"
                className="h-11 w-full rounded-xl border border-line bg-white pl-10 pr-3 text-sm text-ink outline-none transition placeholder:text-muted focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
              />
            </label>

            <label>
              <span className="sr-only">Filter by district</span>
              <span className="relative block">
                <MapPin
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                />
                <select
                  value={district}
                  onChange={(event) => updateDistrict(event.target.value)}
                  className="h-11 w-full appearance-none rounded-xl border border-line bg-white pl-10 pr-9 text-sm text-ink outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                >
                  <option value="">All districts</option>
                  {districts.map((districtName) => (
                    <option key={districtName} value={districtName}>
                      {districtName}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                />
              </span>
            </label>

            <label>
              <span className="sr-only">Filter by category</span>
              <span className="relative block">
                <SlidersHorizontal
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                />
                <select
                  value={category}
                  onChange={(event) => updateCategory(event.target.value)}
                  className="h-11 w-full appearance-none rounded-xl border border-line bg-white pl-10 pr-9 text-sm text-ink outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                >
                  <option value="">All categories</option>
                  {categories.map((categoryName) => (
                    <option key={categoryName} value={categoryName}>
                      {categoryName}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                />
              </span>
            </label>

            <label>
              <span className="sr-only">Sort destinations</span>
              <select
                value={sortOrder}
                onChange={(event) => updateSortOrder(event.target.value)}
                className="h-11 w-full rounded-xl border border-line bg-white px-3 text-sm text-ink outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
              >
                <option value="featured">Featured order</option>
                <option value="name-asc">Name (A–Z)</option>
                <option value="name-desc">Name (Z–A)</option>
              </select>
            </label>

            <button
              type="button"
              onClick={clearFilters}
              className="h-11 rounded-xl border border-line px-4 text-sm font-semibold text-ink transition hover:border-sky-300 hover:bg-sky-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              Clear filters
            </button>
          </div>
        </div>
      </section>

      <section aria-label="Destination results" className="mt-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-muted" aria-live="polite">
            {filteredDestinations.length === 1
              ? "1 destination"
              : `${filteredDestinations.length} destinations`}
          </p>
          {filteredDestinations.length > 0 && (
            <p className="text-xs text-muted">
              Showing {(page - 1) * pageSize + 1}–
              {Math.min(page * pageSize, filteredDestinations.length)} of{" "}
              {filteredDestinations.length}
            </p>
          )}
        </div>

        {visibleDestinations.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleDestinations.map((destination) => (
              <Link
                key={destination.slug}
                href={`/destinations/${destination.slug}`}
                className="group card overflow-hidden transition duration-200 hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <TravelImagePlaceholder
                  kind={destination.visual}
                  label={destination.name}
                  className="h-48 w-full sm:h-52"
                />
                <div className="p-5">
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full bg-sky-50 px-2.5 py-1 text-[11px] font-semibold text-sky-700">
                      {destination.category}
                    </span>
                    {destination.tags.slice(0, 1).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <h2 className="mt-3 text-lg font-bold tracking-tight text-ink transition-colors group-hover:text-sky-700">
                    {destination.name}
                  </h2>
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-muted">
                    <MapPin aria-hidden="true" size={14} />
                    {destination.district} District
                  </p>
                  <p className="mt-3 line-clamp-2 text-sm leading-6 text-muted">
                    {destination.description}
                  </p>
                  <span className="mt-4 inline-flex text-sm font-bold text-sky-700">
                    Explore destination
                    <span aria-hidden="true" className="ml-1 transition-transform group-hover:translate-x-1">
                      →
                    </span>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-sky-200 bg-white px-5 py-14 text-center">
            <h2 className="text-lg font-bold text-ink">No destinations found</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
              Try a different search or remove one or more filters to see more
              places.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="btn-secondary mt-5"
            >
              Clear filters
            </button>
          </div>
        )}

        {pageCount > 1 && (
          <nav
            aria-label="Destination pages"
            className="mt-8 flex items-center justify-center gap-4"
          >
            <button
              type="button"
              onClick={() => setPage((currentPage) => currentPage - 1)}
              disabled={page === 1}
              className="btn-secondary disabled:cursor-not-allowed disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-sm font-medium text-muted" aria-live="polite">
              Page {page} of {pageCount}
            </span>
            <button
              type="button"
              onClick={() => setPage((currentPage) => currentPage + 1)}
              disabled={page === pageCount}
              className="btn-secondary disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
            </button>
          </nav>
        )}
      </section>
    </main>
  );
}
