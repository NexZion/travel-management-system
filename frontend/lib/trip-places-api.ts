import api from "@/lib/api";

export interface CatalogDestination {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  coverImage: string | null;
  latitude: number;
  longitude: number;
  address: string | null;
  rating: number | null;
  reviewCount: number | null;
  averageVisitDurationMinutes: number;
  entryFee: number | null;
  openingHours: unknown;
  district?: {
    id: string;
    name: string;
    province: string;
  } | null;
}

export interface TripPlaceItem {
  id: string;
  tripId: string;
  destinationId: string;
  dayId: string | null;
  sortOrder: number;
  notes: string;
  source: string;
  createdAt: string;
  destination: CatalogDestination | null;
}

export interface TripDayWithPlaces {
  id: string;
  dayNumber: number;
  date: string;
  title: string;
  notes: string;
  places: TripPlaceItem[];
  overloadedWarning: boolean;
}

export interface TripPlacesResponse {
  tripId: string;
  days: TripDayWithPlaces[];
  unassigned: TripPlaceItem[];
  totalPlaces: number;
}

export async function searchCatalogDestinations(params?: {
  q?: string;
  district?: string;
}): Promise<CatalogDestination[]> {
  const endpoint = params?.q?.trim() ? "/destinations/search" : "/destinations";
  const query: Record<string, string | number> = {};
  if (params?.q?.trim()) {
    query.q = params.q.trim();
    query.limit = 50;
  }
  if (params?.district?.trim()) query.district = params.district.trim();

  const res = await api.get(endpoint, { params: query });
  const payload = res.data;
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

export async function getTripPlaces(
  tripId: string,
): Promise<TripPlacesResponse> {
  const res = await api.get<TripPlacesResponse>(`/trips/${tripId}/places`);
  return res.data;
}

export async function addTripPlace(
  tripId: string,
  payload: {
    destinationId: string;
    dayId?: string | null;
    notes?: string;
    source?: "MANUAL" | "AI";
  },
): Promise<{
  place: TripPlaceItem;
  dayPlaceCount: number;
  overloadedWarning: boolean;
}> {
  const res = await api.post(`/trips/${tripId}/places`, payload);
  return res.data;
}

export async function updateTripPlace(
  tripId: string,
  tripPlaceId: string,
  payload: {
    dayId?: string | null;
    sortOrder?: number;
    notes?: string | null;
  },
): Promise<{
  place: TripPlaceItem;
  dayPlaceCount: number;
  overloadedWarning: boolean;
}> {
  const res = await api.patch(
    `/trips/${tripId}/places/${tripPlaceId}`,
    payload,
  );
  return res.data;
}

export async function removeTripPlace(
  tripId: string,
  tripPlaceId: string,
): Promise<{ message: string }> {
  const res = await api.delete(`/trips/${tripId}/places/${tripPlaceId}`);
  return res.data;
}
