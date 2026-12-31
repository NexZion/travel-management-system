"use client";

import { useEffect, useMemo, useState, type DragEvent } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CalendarDays,
  Check,
  Clock,
  ExternalLink,
  GripVertical,
  Info,
  List,
  Loader2,
  Map as MapIcon,
  MapPin,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react";
import AuthGuard from "@/components/auth/AuthGuard";
import UserHeader from "@/components/layout/UserHeader";
import UserFooter from "@/components/layout/UserFooter";
import TripPlannerStepper from "@/components/trips/TripPlannerStepper";
import { extractApiError } from "@/lib/api";
import {
  formatDateRange,
  getTripById,
  type TripCardData,
} from "@/lib/trips-api";
import {
  addTripPlace,
  getTripPlaces,
  removeTripPlace,
  searchCatalogDestinations,
  updateTripPlace,
  type CatalogDestination,
  type TripPlaceItem,
  type TripPlacesResponse,
} from "@/lib/trip-places-api";

export default function TripPlacesPage() {
  const params = useParams<{ id: string }>();
  const tripId = params?.id;

  const [trip, setTrip] = useState<TripCardData | null>(null);
  const [placesData, setPlacesData] = useState<TripPlacesResponse | null>(null);
  const [catalog, setCatalog] = useState<CatalogDestination[]>([]);

  const [loading, setLoading] = useState(true);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [catalogError, setCatalogError] = useState("");
  const [allDistricts, setAllDistricts] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionNotice, setActionNotice] = useState("");

  // Search & filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [targetDayId, setTargetDayId] = useState<string>(""); // "" = Unassigned
  const [infoPlace, setInfoPlace] = useState<CatalogDestination | null>(null);
  const [mapFocus, setMapFocus] = useState<CatalogDestination | null>(null);

  // Drag & drop + busy state
  const [draggedPlaceId, setDraggedPlaceId] = useState<string | null>(null);
  const [dragOverBucket, setDragOverBucket] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function loadTripAndPlaces() {
    if (!tripId) return;
    setError("");
    setLoading(true);
    try {
      const [tripRes, placesRes] = await Promise.all([
        getTripById(tripId),
        getTripPlaces(tripId),
      ]);
      setTrip(tripRes);
      setPlacesData(placesRes);
      if (placesRes.days.length > 0 && !targetDayId) {
        setTargetDayId(placesRes.days[0].id);
      }
    } catch (err) {
      setError(extractApiError(err, "Could not load trip places."));
    } finally {
      setLoading(false);
    }
  }

  async function loadCatalog(q?: string, district?: string) {
    setCatalogLoading(true);
    setCatalogError("");
    try {
      const items = await searchCatalogDestinations({ q, district });
      setCatalog(items);
      if (!q && !district) {
        const distSet = new Set<string>();
        items.forEach((item) => {
          if (item.district?.name) distSet.add(item.district.name);
        });
        setAllDistricts(Array.from(distSet).sort());
      }
      if (items.length > 0) {
        setMapFocus((prev) => prev ?? items[0]);
      }
    } catch (err) {
      setCatalogError(
        extractApiError(err, "Could not load places catalog from server."),
      );
    } finally {
      setCatalogLoading(false);
    }
  }

  useEffect(() => {
    loadTripAndPlaces();
    loadCatalog();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tripId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadCatalog(searchQuery, selectedDistrict);
    }, 280);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, selectedDistrict]);

  const districts = allDistricts;

  // Quick lookup of destinationIds already in the currently selected target bucket
  const destinationIdsInTarget = useMemo(() => {
    if (!placesData) return new Set<string>();
    const list =
      targetDayId === ""
        ? placesData.unassigned
        : (placesData.days.find((d) => d.id === targetDayId)?.places ?? []);
    return new Set(list.map((p) => p.destinationId));
  }, [placesData, targetDayId]);

  async function refreshPlaces() {
    if (!tripId) return;
    const res = await getTripPlaces(tripId);
    setPlacesData(res);
  }

  async function handleAddPlace(dest: CatalogDestination) {
    if (!tripId) return;
    setActionError("");
    setActionNotice("");
    try {
      setBusyId(dest.id);
      const res = await addTripPlace(tripId, {
        destinationId: dest.id,
        dayId: targetDayId || null,
        source: "MANUAL",
      });
      await refreshPlaces();
      if (res.overloadedWarning) {
        setActionNotice(
          `Added "${dest.name}". Note: This day now has more than 6 places.`,
        );
      } else {
        setActionNotice(`Added "${dest.name}" to your trip.`);
      }
    } catch (err) {
      setActionError(extractApiError(err, "Could not add place to trip."));
    } finally {
      setBusyId(null);
    }
  }

  async function handleMovePlace(
    tripPlaceId: string,
    newDayId: string | null,
  ) {
    if (!tripId) return;
    setActionError("");
    setActionNotice("");
    try {
      setBusyId(tripPlaceId);
      await updateTripPlace(tripId, tripPlaceId, { dayId: newDayId });
      await refreshPlaces();
    } catch (err) {
      setActionError(extractApiError(err, "Could not move place."));
    } finally {
      setBusyId(null);
    }
  }

  async function handleReorderPlace(
    tripPlaceId: string,
    newSortOrder: number,
  ) {
    if (!tripId) return;
    setActionError("");
    try {
      setBusyId(tripPlaceId);
      await updateTripPlace(tripId, tripPlaceId, { sortOrder: newSortOrder });
      await refreshPlaces();
    } catch (err) {
      setActionError(extractApiError(err, "Could not reorder place."));
    } finally {
      setBusyId(null);
    }
  }

  async function handleRemovePlace(tripPlaceId: string, name: string) {
    if (!tripId) return;
    setActionError("");
    setActionNotice("");
    try {
      setBusyId(tripPlaceId);
      await removeTripPlace(tripId, tripPlaceId);
      await refreshPlaces();
      setActionNotice(`Removed "${name}" from your trip.`);
    } catch (err) {
      setActionError(extractApiError(err, "Could not remove place."));
    } finally {
      setBusyId(null);
    }
  }

  function handleDragStart(e: DragEvent, tripPlaceId: string) {
    setDraggedPlaceId(tripPlaceId);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", tripPlaceId);
  }

  function handleDrop(e: DragEvent, bucketKey: string) {
    e.preventDefault();
    setDragOverBucket(null);
    const id = draggedPlaceId || e.dataTransfer.getData("text/plain");
    setDraggedPlaceId(null);
    if (!id) return;
    const target = bucketKey === "UNASSIGNED" ? null : bucketKey;
    handleMovePlace(id, target);
  }

  function renderSelectedPlaceRow(
    item: TripPlaceItem,
    index: number,
    totalInBucket: number,
  ) {
    const dest = item.destination;
    const isBusy = busyId === item.id;

    return (
      <div
        key={item.id}
        draggable
        onDragStart={(e) => handleDragStart(e, item.id)}
        className="group bg-white rounded-xl border border-slate-200/80 hover:border-sky-300 p-3 flex items-start gap-2.5 transition"
      >
        <div
          className="mt-0.5 text-slate-300 group-hover:text-slate-500 cursor-grab active:cursor-grabbing shrink-0"
          title="Drag to another day"
        >
          <GripVertical className="w-4 h-4" />
        </div>

        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 truncate">
                {dest?.name ?? "Unknown Place"}
              </p>
              <p className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                {dest?.district?.name && <span>{dest.district.name}</span>}
                {dest?.averageVisitDurationMinutes && (
                  <span>· ~{dest.averageVisitDurationMinutes} min</span>
                )}
              </p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {dest && (
                <button
                  type="button"
                  onClick={() => setInfoPlace(dest)}
                  className="p-1 rounded-lg text-slate-400 hover:text-sky-600 hover:bg-sky-50 transition cursor-pointer"
                  title="Place info"
                >
                  <Info className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                disabled={isBusy}
                onClick={() =>
                  handleRemovePlace(item.id, dest?.name ?? "place")
                }
                className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition disabled:opacity-50 cursor-pointer"
                title="Remove place"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Day selector & reorder controls */}
          <div className="flex items-center justify-between gap-2">
            <select
              aria-label="Assign day"
              disabled={isBusy}
              value={item.dayId ?? ""}
              onChange={(e) =>
                handleMovePlace(item.id, e.target.value || null)
              }
              className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-sky-400"
            >
              <option value="">Unassigned</option>
              {(placesData?.days ?? []).map((d) => (
                <option key={d.id} value={d.id}>
                  Day {d.dayNumber}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={isBusy || index === 0}
                onClick={() => handleReorderPlace(item.id, index - 1)}
                className="p-1 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
                title="Move up"
              >
                <ArrowUp className="w-3 h-3" />
              </button>
              <button
                type="button"
                disabled={isBusy || index === totalInBucket - 1}
                onClick={() => handleReorderPlace(item.id, index + 1)}
                className="p-1 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
                title="Move down"
              >
                <ArrowDown className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#F0F8FF] text-slate-800">
        <UserHeader />

        <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <TripPlannerStepper tripId={tripId} activeStep="places" />

          {loading && (
            <div className="bg-white rounded-2xl border border-sky-100 p-12 flex flex-col items-center gap-3 text-slate-400">
              <Loader2 className="w-7 h-7 animate-spin text-sky-500" />
              <p className="text-xs font-semibold">Loading place planner...</p>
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

          {!loading && trip && placesData && (
            <>
              {/* Top Trip Summary Bar */}
              <div className="bg-white rounded-2xl border border-sky-100 shadow-xs p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-sky-500">
                    Step 2 · Select Places
                  </span>
                  <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
                    {trip.title}
                  </h1>
                  <p className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="w-3.5 h-3.5 text-sky-500" />
                      {formatDateRange(trip.startDate, trip.endDate)}
                    </span>
                    <span>·</span>
                    <span className="font-semibold text-sky-700">
                      {placesData.totalPlaces}{" "}
                      {placesData.totalPlaces === 1 ? "place" : "places"}{" "}
                      selected
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled
                    title="AI Suggestions will be enabled in Task 9"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-sky-200 bg-sky-50/70 text-sky-700 text-xs font-bold opacity-75 cursor-not-allowed"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    AI Suggest (Task 9)
                  </button>
                  <Link
                    href={`/app/trips/${trip.id}/stay`}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold shadow-xs transition"
                  >
                    <span>Next: Accommodation</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {actionError && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm font-semibold text-rose-700"
                >
                  {actionError}
                </div>
              )}
              {actionNotice && (
                <div
                  role="status"
                  className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs sm:text-sm font-semibold text-emerald-700 flex items-center gap-2"
                >
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{actionNotice}</span>
                </div>
              )}

              {/* Main 2-Column Workspace */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* LEFT (7 cols): Browse Places (List + Map) */}
                <section className="lg:col-span-7 space-y-4">
                  {/* Search, District Filter, Target Day & View Toggle */}
                  <div className="bg-white rounded-2xl border border-sky-100 shadow-xs p-4 space-y-3">
                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <div className="relative flex-1">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search places in Sri Lanka..."
                          className="w-full h-10 rounded-xl border border-slate-200 pl-10 pr-3.5 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400"
                        />
                      </div>

                      <select
                        value={selectedDistrict}
                        onChange={(e) => setSelectedDistrict(e.target.value)}
                        className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-400"
                      >
                        <option value="">All districts</option>
                        {districts.map((dist) => (
                          <option key={dist} value={dist}>
                            {dist}
                          </option>
                        ))}
                      </select>

                      <div className="inline-flex rounded-xl border border-slate-200 p-1 bg-slate-50 self-start">
                        <button
                          type="button"
                          onClick={() => setViewMode("list")}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                            viewMode === "list"
                              ? "bg-white text-sky-600 shadow-2xs"
                              : "text-slate-500 hover:text-slate-800"
                          }`}
                        >
                          <List className="w-3.5 h-3.5" />
                          List
                        </button>
                        <button
                          type="button"
                          onClick={() => setViewMode("map")}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                            viewMode === "map"
                              ? "bg-white text-sky-600 shadow-2xs"
                              : "text-slate-500 hover:text-slate-800"
                          }`}
                        >
                          <MapIcon className="w-3.5 h-3.5" />
                          Map
                        </button>
                      </div>
                    </div>

                    {/* Adding-to Day Selector */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      <span className="text-[11px] font-semibold text-slate-500">
                        Quick-add places to:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => setTargetDayId("")}
                          className={`px-3 py-1 rounded-full text-[11px] font-bold border transition cursor-pointer ${
                            targetDayId === ""
                              ? "bg-sky-500 text-white border-sky-500"
                              : "bg-white text-slate-600 border-slate-200 hover:border-sky-300"
                          }`}
                        >
                          Unassigned
                        </button>
                        {placesData.days.map((d) => (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => setTargetDayId(d.id)}
                            className={`px-3 py-1 rounded-full text-[11px] font-bold border transition cursor-pointer ${
                              targetDayId === d.id
                                ? "bg-sky-500 text-white border-sky-500"
                                : "bg-white text-slate-600 border-slate-200 hover:border-sky-300"
                            }`}
                          >
                            Day {d.dayNumber}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Catalog Content: List vs Map */}
                  {catalogError && (
                    <div
                      role="alert"
                      className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
                    >
                      {catalogError}
                    </div>
                  )}
                  {catalogLoading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[1, 2, 3, 4].map((n) => (
                        <div
                          key={n}
                          className="bg-white rounded-2xl border border-sky-100 overflow-hidden animate-pulse"
                        >
                          <div className="h-32 bg-slate-200" />
                          <div className="p-4 space-y-2">
                            <div className="h-4 w-2/3 bg-slate-200 rounded" />
                            <div className="h-3 w-1/2 bg-slate-100 rounded" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : catalog.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-sky-100 p-10 text-center space-y-2">
                      <MapPin className="w-7 h-7 text-sky-400 mx-auto" />
                      <p className="text-sm font-bold text-slate-800">
                        No matching places found
                      </p>
                      <p className="text-xs text-slate-500">
                        Try clearing your search or selecting another district.
                      </p>
                    </div>
                  ) : viewMode === "list" ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {catalog.map((dest) => {
                        const alreadyInTarget = destinationIdsInTarget.has(
                          dest.id,
                        );
                        const isBusy = busyId === dest.id;

                        return (
                          <article
                            key={dest.id}
                            className="bg-white rounded-2xl border border-sky-100 shadow-xs hover:shadow-md transition overflow-hidden flex flex-col"
                          >
                            <div className="relative h-36 bg-gradient-to-br from-sky-400 to-cyan-600">
                              {dest.coverImage && (
                                <img
                                  src={dest.coverImage}
                                  alt={dest.name}
                                  className="w-full h-full object-cover"
                                />
                              )}
                              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                              {dest.district?.name && (
                                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/95 text-[10px] font-bold text-slate-800">
                                  {dest.district.name}
                                </span>
                              )}
                              {dest.rating && (
                                <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/55 text-[10px] font-bold text-white backdrop-blur-xs">
                                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                  {dest.rating.toFixed(1)}
                                </span>
                              )}
                              <h3 className="absolute bottom-2.5 left-3 right-3 text-sm font-bold text-white line-clamp-1">
                                {dest.name}
                              </h3>
                            </div>

                            <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                              <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                                {dest.description ||
                                  dest.address ||
                                  "Explore this destination in Sri Lanka."}
                              </p>

                              <div className="flex items-center justify-between text-[11px] text-slate-500">
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-sky-500" />
                                  ~{dest.averageVisitDurationMinutes || 60} min
                                </span>
                                {dest.entryFee !== null &&
                                  Number(dest.entryFee) > 0 && (
                                    <span className="font-semibold text-slate-700">
                                      LKR {Number(dest.entryFee).toLocaleString()}
                                    </span>
                                  )}
                              </div>

                              <div className="flex items-center gap-2 pt-1">
                                <button
                                  type="button"
                                  disabled={alreadyInTarget || isBusy}
                                  onClick={() => handleAddPlace(dest)}
                                  className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                                    alreadyInTarget
                                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default"
                                      : "bg-sky-500 hover:bg-sky-600 text-white"
                                  }`}
                                >
                                  {isBusy ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  ) : alreadyInTarget ? (
                                    <>
                                      <Check className="w-3.5 h-3.5" />
                                      Added
                                    </>
                                  ) : (
                                    <>
                                      <Plus className="w-3.5 h-3.5" />
                                      Add
                                    </>
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setInfoPlace(dest)}
                                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                                >
                                  Info
                                </button>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  ) : (
                    /* Map View */
                    <div className="bg-white rounded-2xl border border-sky-100 shadow-xs overflow-hidden">
                      {mapFocus && (
                        <div className="relative h-72 w-full bg-sky-50 border-b border-sky-100">
                          <iframe
                            title={`Map of ${mapFocus.name}`}
                            className="w-full h-full border-0"
                            loading="lazy"
                            src={`https://www.openstreetmap.org/export/embed.html?bbox=${mapFocus.longitude - 0.08}%2C${mapFocus.latitude - 0.05}%2C${mapFocus.longitude + 0.08}%2C${mapFocus.latitude + 0.05}&layer=mapnik&marker=${mapFocus.latitude}%2C${mapFocus.longitude}`}
                          />
                        </div>
                      )}
                      <div className="p-4 divide-y divide-slate-100 max-h-80 overflow-y-auto">
                        {catalog.map((dest) => {
                          const isFocused = mapFocus?.id === dest.id;
                          const alreadyInTarget = destinationIdsInTarget.has(
                            dest.id,
                          );
                          return (
                            <div
                              key={dest.id}
                              onClick={() => setMapFocus(dest)}
                              className={`py-2.5 px-2 rounded-lg flex items-center justify-between gap-3 cursor-pointer transition ${
                                isFocused ? "bg-sky-50" : "hover:bg-slate-50"
                              }`}
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-slate-900 truncate">
                                  {dest.name}
                                </p>
                                <p className="text-[11px] text-slate-400">
                                  {dest.district?.name || "Sri Lanka"} ·{" "}
                                  {dest.latitude.toFixed(3)},{" "}
                                  {dest.longitude.toFixed(3)}
                                </p>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <a
                                  href={`https://www.google.com/maps/search/?api=1&query=${dest.latitude},${dest.longitude}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-sky-600"
                                  title="Open in Google Maps"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                                <button
                                  type="button"
                                  disabled={alreadyInTarget || busyId === dest.id}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleAddPlace(dest);
                                  }}
                                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                                    alreadyInTarget
                                      ? "bg-emerald-50 text-emerald-700"
                                      : "bg-sky-500 hover:bg-sky-600 text-white"
                                  }`}
                                >
                                  {alreadyInTarget ? "Added" : "Add"}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </section>

                {/* RIGHT (5 cols): Selected Places Panel (Unassigned + Days) */}
                <aside className="lg:col-span-5 space-y-4">
                  {/* Unassigned Bucket */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverBucket("UNASSIGNED");
                    }}
                    onDragLeave={() => setDragOverBucket(null)}
                    onDrop={(e) => handleDrop(e, "UNASSIGNED")}
                    className={`bg-white rounded-2xl border p-4 space-y-3 transition ${
                      dragOverBucket === "UNASSIGNED"
                        ? "border-sky-500 ring-2 ring-sky-200 bg-sky-50/30"
                        : "border-sky-100 shadow-xs"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-bold text-slate-900">
                        Unassigned bucket
                      </h2>
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[11px] font-bold text-slate-600">
                        {placesData.unassigned.length}
                      </span>
                    </div>

                    {placesData.unassigned.length === 0 ? (
                      <p className="text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl p-3 text-center">
                        Drop places here or add without a day to decide later.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {placesData.unassigned.map((item, idx) =>
                          renderSelectedPlaceRow(
                            item,
                            idx,
                            placesData.unassigned.length,
                          ),
                        )}
                      </div>
                    )}
                  </div>

                  {/* Day-by-Day Buckets */}
                  {placesData.days.map((day) => (
                    <div
                      key={day.id}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOverBucket(day.id);
                      }}
                      onDragLeave={() => setDragOverBucket(null)}
                      onDrop={(e) => handleDrop(e, day.id)}
                      className={`bg-white rounded-2xl border p-4 space-y-3 transition ${
                        dragOverBucket === day.id
                          ? "border-sky-500 ring-2 ring-sky-200 bg-sky-50/30"
                          : "border-sky-100 shadow-xs"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-bold text-slate-900">
                            {day.title}
                          </h3>
                          <p className="text-[11px] font-medium text-slate-400">
                            {new Date(day.date).toLocaleDateString("en-GB", {
                              weekday: "short",
                              day: "numeric",
                              month: "short",
                              timeZone: "UTC",
                            })}
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            day.overloadedWarning
                              ? "bg-amber-100 text-amber-800"
                              : "bg-sky-50 text-sky-700"
                          }`}
                        >
                          {day.places.length}{" "}
                          {day.places.length === 1 ? "place" : "places"}
                        </span>
                      </div>

                      {day.overloadedWarning && (
                        <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 flex items-start gap-2 text-[11px] font-semibold text-amber-800">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600" />
                          <span>
                            More than 6 places on this day. Consider moving a
                            few stops to keep travel comfortable.
                          </span>
                        </div>
                      )}

                      {day.places.length === 0 ? (
                        <p className="text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl p-3 text-center">
                          Drag a place here or select Day {day.dayNumber} to add
                          stops.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {day.places.map((item, idx) =>
                            renderSelectedPlaceRow(item, idx, day.places.length),
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </aside>
              </div>
            </>
          )}

          {/* Place Info Modal (Guidance Panel) */}
          {infoPlace && (
            <div
              className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
            >
              <div className="bg-white rounded-2xl border border-sky-100 shadow-xl max-w-lg w-full overflow-hidden">
                <div className="relative h-44 bg-gradient-to-br from-sky-500 to-cyan-600">
                  {infoPlace.coverImage && (
                    <img
                      src={infoPlace.coverImage}
                      alt={infoPlace.name}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <button
                    type="button"
                    onClick={() => setInfoPlace(null)}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <div className="absolute bottom-3 left-4 right-4 text-white">
                    <h3 className="text-lg font-bold">{infoPlace.name}</h3>
                    <p className="text-xs text-white/90">
                      {infoPlace.district?.name
                        ? `${infoPlace.district.name}, ${infoPlace.district.province}`
                        : infoPlace.address || "Sri Lanka"}
                    </p>
                  </div>
                </div>

                <div className="p-5 space-y-4">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 text-[11px] font-bold">
                    <Info className="w-3 h-3" />
                    Place guidance (verify locally before visiting)
                  </span>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {infoPlace.description ||
                      "No detailed description available yet."}
                  </p>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-[11px] text-slate-400 font-semibold">
                        Suggested visit time
                      </p>
                      <p className="font-bold text-slate-800 mt-0.5">
                        ~{infoPlace.averageVisitDurationMinutes || 60} mins
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-[11px] text-slate-400 font-semibold">
                        Entry fee
                      </p>
                      <p className="font-bold text-slate-800 mt-0.5">
                        {infoPlace.entryFee !== null &&
                        Number(infoPlace.entryFee) > 0
                          ? `LKR ${Number(infoPlace.entryFee).toLocaleString()}`
                          : "Free / Not listed"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${infoPlace.latitude},${infoPlace.longitude}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Open in Maps
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        handleAddPlace(infoPlace);
                        setInfoPlace(null);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add to Trip
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          <UserFooter />
        </main>
      </div>
    </AuthGuard>
  );
}
