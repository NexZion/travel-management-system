import api from "@/lib/api";

export type TripStatusType =
  | "DRAFT"
  | "PLANNED"
  | "ACTIVE"
  | "PUBLISHED"
  | "ONGOING"
  | "COMPLETED"
  | "CANCELLED";

export type TripTypeOption = "SOLO" | "COUPLE" | "FAMILY" | "FRIENDS" | "GROUP";

export interface TripPlanCompleteness {
  places: boolean;
  stay: boolean;
  transport: boolean;
  meals: boolean;
  activities: boolean;
  completedSteps: number;
  totalSteps: number;
  percentage: number;
}

export interface TripDayItem {
  id: string;
  tripId: string;
  dayNumber: number;
  date: string;
  title: string | null;
  notes: string | null;
}

export interface TripCardData {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  tripType: string;
  status: TripStatusType;
  startDate: string | null;
  endDate: string | null;
  totalDays: number;
  groupSize: number;
  travelerCount: number;
  budgetTotal: number | null;
  currency: string;
  coverImage: string | null;
  notes: string | null;
  isPublic: boolean;
  clonedFromTripId: string | null;
  role: "OWNER" | "MEMBER";
  planCompleteness: TripPlanCompleteness;
  suggestedNextStep: {
    label: string;
    href: string;
  };
  days?: TripDayItem[];
  createdAt: string;
  updatedAt: string;
}

export interface TripsDashboardSummary {
  totalOwned: number;
  activeCount: number;
  pastCount: number;
  joinedCount: number;
  publishedCount: number;
  pendingJoinRequestsCount: number;
  incomingJoinRequestsCount: number;
}

export interface TripsDashboardResponse {
  myTrips: TripCardData[];
  joinedTrips: TripCardData[];
  summary: TripsDashboardSummary;
}

export interface CreateTripPayload {
  title: string;
  tripType: TripTypeOption;
  startDate: string;
  endDate: string;
  groupSize: number;
  budgetTotal?: number;
  currency?: string;
  coverImage?: string;
  notes?: string;
}

export interface UpdateTripPayload {
  title?: string;
  tripType?: TripTypeOption;
  startDate?: string;
  endDate?: string;
  groupSize?: number;
  budgetTotal?: number | null;
  currency?: string;
  coverImage?: string | null;
  notes?: string | null;
}

export const TRIP_TYPE_OPTIONS: Array<{
  id: TripTypeOption;
  label: string;
  hint: string;
}> = [
  { id: "SOLO", label: "Solo", hint: "Just me" },
  { id: "COUPLE", label: "Couple", hint: "2 travelers" },
  { id: "FAMILY", label: "Family", hint: "Kids & relatives" },
  { id: "FRIENDS", label: "Friends", hint: "Small crew" },
  { id: "GROUP", label: "Group", hint: "Open or large group" },
];

export const COVER_IMAGE_PRESETS = [
  {
    label: "Ella Hills",
    url: "https://images.unsplash.com/photo-1586861635167-e5223aadc9fe?w=900&auto=format&fit=crop&q=80",
  },
  {
    label: "Mirissa Coast",
    url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&auto=format&fit=crop&q=80",
  },
  {
    label: "Sigiriya Rock",
    url: "https://images.unsplash.com/photo-1588598198321-9735fd52455b?w=900&auto=format&fit=crop&q=80",
  },
  {
    label: "Kandy Heritage",
    url: "https://images.unsplash.com/photo-1566296314736-6eaac1ca0cb9?w=900&auto=format&fit=crop&q=80",
  },
] as const;

export const STATUS_STYLES: Record<
  TripStatusType,
  { label: string; className: string }
> = {
  DRAFT: {
    label: "Draft",
    className: "bg-slate-100 text-slate-700 border-slate-200",
  },
  PLANNED: {
    label: "Planned",
    className: "bg-sky-50 text-sky-700 border-sky-200",
  },
  ACTIVE: {
    label: "Active",
    className: "bg-sky-50 text-sky-700 border-sky-200",
  },
  PUBLISHED: {
    label: "Published",
    className: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  ONGOING: {
    label: "Ongoing",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  COMPLETED: {
    label: "Completed",
    className: "bg-teal-50 text-teal-700 border-teal-200",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-rose-50 text-rose-700 border-rose-200",
  },
};

export function formatDateRange(
  startDate: string | null,
  endDate: string | null,
): string {
  if (!startDate || !endDate) return "Dates not set";
  const start = new Date(startDate);
  const end = new Date(endDate);
  const opts: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  };
  return `${start.toLocaleDateString("en-GB", opts)} – ${end.toLocaleDateString("en-GB", opts)}`;
}

export function toDateInputValue(iso: string | null | undefined): string {
  if (!iso) return "";
  return iso.slice(0, 10);
}

export function todayInputValue(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function countDaysInclusive(start: string, end: string): number {
  if (!start || !end) return 0;
  const s = new Date(`${start}T00:00:00Z`).getTime();
  const e = new Date(`${end}T00:00:00Z`).getTime();
  if (Number.isNaN(s) || Number.isNaN(e) || e < s) return 0;
  return Math.round((e - s) / (1000 * 60 * 60 * 24)) + 1;
}

export async function getTripsDashboard(): Promise<TripsDashboardResponse> {
  const res = await api.get<TripsDashboardResponse>("/trips");
  return res.data;
}

export async function getTripById(id: string): Promise<TripCardData> {
  const res = await api.get<TripCardData>(`/trips/${id}`);
  return res.data;
}

export async function createTrip(
  payload: CreateTripPayload,
): Promise<TripCardData> {
  const res = await api.post<TripCardData>("/trips", payload);
  return res.data;
}

export async function updateTrip(
  id: string,
  payload: UpdateTripPayload,
): Promise<TripCardData & { movedToUnscheduledCount?: number }> {
  const res = await api.put<TripCardData & { movedToUnscheduledCount?: number }>(
    `/trips/${id}`,
    payload,
  );
  return res.data;
}

export async function deleteTrip(id: string): Promise<{ message: string }> {
  const res = await api.delete<{ message: string }>(`/trips/${id}`);
  return res.data;
}

export async function cancelTrip(id: string): Promise<TripCardData> {
  const res = await api.post<TripCardData>(`/trips/${id}/cancel`);
  return res.data;
}

export async function duplicateTrip(
  id: string,
): Promise<{ message: string; newTripId: string; trip: TripCardData }> {
  const res = await api.post(`/trips/${id}/duplicate`);
  return res.data;
}

export async function getTripDays(id: string): Promise<TripDayItem[]> {
  const res = await api.get<TripDayItem[]>(`/trips/${id}/days`);
  return res.data;
}

export async function updateTripDay(
  tripId: string,
  dayId: string,
  payload: { title?: string; notes?: string },
): Promise<TripDayItem> {
  const res = await api.put<TripDayItem>(
    `/trips/${tripId}/days/${dayId}`,
    payload,
  );
  return res.data;
}
