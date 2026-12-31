import api from "@/lib/api";
import type { TripDayItem } from "@/lib/trips-api";

// --- T6 Accommodation ---
export interface AccommodationItem {
  id: string;
  tripId: string;
  name: string;
  address: string | null;
  checkInDate: string;
  checkOutDate: string;
  rooms: number;
  estimatedCost: number | null;
  currency: string;
  notes: string | null;
  bookingId: string | null;
}

export interface NightCoverageItem {
  nightNumber: number;
  date: string;
  covered: boolean;
  stayId: string | null;
  stayName: string | null;
}

export interface AccommodationsResponse {
  tripId: string;
  items: AccommodationItem[];
  coverage: {
    nights: NightCoverageItem[];
    coveredCount: number;
    uncoveredCount: number;
  };
  totalEstimatedCost: number;
}

// --- T7 Transport ---
export const TRANSPORT_MODE_OPTIONS = [
  { id: "train", label: "Train" },
  { id: "bus", label: "Bus" },
  { id: "tuk_tuk", label: "Tuk-tuk" },
  { id: "private_car", label: "Private car" },
  { id: "van", label: "Van" },
  { id: "taxi", label: "Taxi" },
  { id: "bike", label: "Bike" },
  { id: "walk", label: "Walk" },
  { id: "flight", label: "Flight" },
] as const;

export interface TransportItem {
  id: string;
  tripId: string;
  dayId: string;
  fromLabel: string;
  toLabel: string;
  mode: string;
  departsAt: string | null;
  arrivesAt: string | null;
  distanceKm: number | null;
  durationMin: number | null;
  estimatedCost: number | null;
  notes: string | null;
}

export interface SuggestedTransportLeg {
  dayId: string;
  dayNumber: number;
  fromLabel: string;
  toLabel: string;
  fromPlaceId: string;
  toPlaceId: string;
  distanceKm: number;
  durationMin: number;
}

export interface TransportsResponse {
  tripId: string;
  days: TripDayItem[];
  items: TransportItem[];
  suggestedLegs: SuggestedTransportLeg[];
  totalEstimatedCost: number;
}

// --- T8 Meals ---
export const MEAL_TYPE_OPTIONS = [
  { id: "breakfast", label: "Breakfast" },
  { id: "lunch", label: "Lunch" },
  { id: "dinner", label: "Dinner" },
  { id: "snack", label: "Snack" },
] as const;

export interface MealItem {
  id: string;
  tripId: string;
  dayId: string;
  mealType: string;
  name: string;
  plannedTime: string | null;
  estimatedCost: number | null;
  dietaryNotes: string | null;
}

export interface MealsResponse {
  tripId: string;
  days: TripDayItem[];
  items: MealItem[];
  totalEstimatedCost: number;
}

// --- T9 Activities ---
export const ACTIVITY_CATEGORIES = [
  "Sightseeing",
  "Hiking & Nature",
  "Water Sports",
  "Wildlife Safari",
  "Cultural & Heritage",
  "Food & Tea Tour",
  "Wellness",
  "Other",
] as const;

export interface ActivityItem {
  id: string;
  tripId: string;
  dayId: string;
  title: string;
  category: string | null;
  startTime: string | null;
  durationMin: number | null;
  participants: number | null;
  estimatedCost: number | null;
  notes: string | null;
  hasTimeOverlap: boolean;
}

export interface ActivitiesResponse {
  tripId: string;
  groupSize: number;
  days: TripDayItem[];
  items: ActivityItem[];
  totalEstimatedCost: number;
}

// API Calls
export async function getAccommodations(
  tripId: string,
): Promise<AccommodationsResponse> {
  const res = await api.get<AccommodationsResponse>(
    `/trips/${tripId}/accommodations`,
  );
  return res.data;
}

export async function createAccommodation(
  tripId: string,
  payload: {
    name: string;
    address?: string;
    checkInDate: string;
    checkOutDate: string;
    rooms: number;
    estimatedCost?: number;
    notes?: string;
  },
) {
  const res = await api.post(`/trips/${tripId}/accommodations`, payload);
  return res.data;
}

export async function deleteAccommodation(tripId: string, itemId: string) {
  const res = await api.delete(`/trips/${tripId}/accommodations/${itemId}`);
  return res.data;
}

export async function getTransports(
  tripId: string,
): Promise<TransportsResponse> {
  const res = await api.get<TransportsResponse>(`/trips/${tripId}/transports`);
  return res.data;
}

export async function createTransport(
  tripId: string,
  payload: {
    dayId: string;
    fromLabel: string;
    toLabel: string;
    fromPlaceId?: string;
    toPlaceId?: string;
    mode: string;
    distanceKm?: number;
    durationMin?: number;
    estimatedCost?: number;
    notes?: string;
  },
) {
  const res = await api.post(`/trips/${tripId}/transports`, payload);
  return res.data;
}

export async function deleteTransport(tripId: string, itemId: string) {
  const res = await api.delete(`/trips/${tripId}/transports/${itemId}`);
  return res.data;
}

export async function getMeals(tripId: string): Promise<MealsResponse> {
  const res = await api.get<MealsResponse>(`/trips/${tripId}/meals`);
  return res.data;
}

export async function createMeal(
  tripId: string,
  payload: {
    dayId: string;
    mealType: string;
    name: string;
    plannedTime?: string;
    estimatedCost?: number;
    dietaryNotes?: string;
  },
) {
  const res = await api.post(`/trips/${tripId}/meals`, payload);
  return res.data;
}

export async function deleteMeal(tripId: string, itemId: string) {
  const res = await api.delete(`/trips/${tripId}/meals/${itemId}`);
  return res.data;
}

export async function getActivities(
  tripId: string,
): Promise<ActivitiesResponse> {
  const res = await api.get<ActivitiesResponse>(`/trips/${tripId}/activities`);
  return res.data;
}

export async function createActivity(
  tripId: string,
  payload: {
    dayId: string;
    title: string;
    category?: string;
    startTime?: string;
    durationMin?: number;
    participants?: number;
    estimatedCost?: number;
    notes?: string;
  },
) {
  const res = await api.post(`/trips/${tripId}/activities`, payload);
  return res.data;
}

export async function deleteActivity(tripId: string, itemId: string) {
  const res = await api.delete(`/trips/${tripId}/activities/${itemId}`);
  return res.data;
}
