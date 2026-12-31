import api from "@/lib/api";

export interface ProfileCompleteness {
  percentage: number;
  completedFields: string[];
  missingFields: string[];
}

export interface TravelerProfile {
  id: string | null;
  userId: string;
  fullName: string;
  email: string;
  avatar: string | null;
  bio: string;
  homeCity: string;
  phone: string;
  travelStyles: string[];
  interests: string[];
  languages: string[];
  dietaryPreferences: string[];
  emergencyContactName: string;
  emergencyContactPhone: string;
  onboardingCompleted: boolean;
  onboardingCompletedAt: string | null;
  profileCompleteness: ProfileCompleteness;
}

export interface UpdateTravelerProfilePayload {
  fullName?: string;
  avatar?: string | null;
  bio?: string;
  homeCity?: string;
  phone?: string;
  travelStyles?: string[];
  interests?: string[];
  languages?: string[];
  dietaryPreferences?: string[];
  emergencyContactName?: string;
  emergencyContactPhone?: string;
}

export interface NotificationPreferences {
  tripUpdates: boolean;
  joinRequests: boolean;
  groupChat: boolean;
  aiSuggestions: boolean;
}

export const INTEREST_OPTIONS = [
  { id: "beaches", label: "Beaches & Coast" },
  { id: "hiking", label: "Hiking & Trekking" },
  { id: "heritage", label: "Heritage & Temples" },
  { id: "wildlife", label: "Wildlife & Safari" },
  { id: "food", label: "Local Food & Street Eats" },
  { id: "tea_country", label: "Hill Country & Tea" },
  { id: "photography", label: "Photography" },
  { id: "wellness", label: "Wellness & Ayurveda" },
  { id: "surfing", label: "Surfing & Water Sports" },
  { id: "road_trips", label: "Scenic Road Trips" },
  { id: "nightlife", label: "Nightlife & Cafes" },
  { id: "markets", label: "Local Markets & Crafts" },
] as const;

export const TRAVEL_STYLE_OPTIONS = [
  {
    id: "relaxed",
    label: "Relaxed",
    description: "Slow pace, scenic views, plenty of downtime",
  },
  {
    id: "adventure",
    label: "Adventure",
    description: "Hikes, safaris, water sports, active days",
  },
  {
    id: "culture",
    label: "Culture",
    description: "History, temples, local stories, heritage sites",
  },
  {
    id: "luxury",
    label: "Luxury",
    description: "Boutique stays, private transfers, fine dining",
  },
  {
    id: "budget",
    label: "Budget",
    description: "Smart value, local transport, authentic guesthouses",
  },
] as const;

export const LANGUAGE_OPTIONS = [
  "English",
  "Sinhala",
  "Tamil",
  "French",
  "German",
  "Spanish",
  "Japanese",
  "Hindi",
  "Mandarin",
  "Arabic",
] as const;

export const DIETARY_OPTIONS = [
  { id: "vegetarian", label: "Vegetarian" },
  { id: "vegan", label: "Vegan" },
  { id: "halal", label: "Halal" },
  { id: "gluten_free", label: "Gluten-free" },
  { id: "dairy_free", label: "Dairy-free" },
  { id: "nut_free", label: "Nut-free" },
  { id: "pescatarian", label: "Pescatarian" },
  { id: "no_restrictions", label: "No restrictions" },
] as const;

export const APP_LANGUAGE_OPTIONS = [
  { id: "en", label: "English" },
  { id: "si", label: "Sinhala (සිංහල)" },
  { id: "ta", label: "Tamil (தமிழ்)" },
] as const;

export const PHONE_REGEX = /^\+?[0-9\s\-()]{7,20}$/;

export async function getTravelerProfile(): Promise<TravelerProfile> {
  const res = await api.get<TravelerProfile>("/traveler/profile");
  return res.data;
}

export async function updateTravelerProfile(
  payload: UpdateTravelerProfilePayload,
): Promise<TravelerProfile> {
  const res = await api.put<TravelerProfile>("/traveler/profile", payload);
  return res.data;
}

export async function completeTravelerOnboarding(
  payload: Partial<
    Pick<
      UpdateTravelerProfilePayload,
      "interests" | "travelStyles" | "languages" | "dietaryPreferences"
    >
  > = {},
): Promise<TravelerProfile> {
  const res = await api.post<TravelerProfile>(
    "/traveler/onboarding/complete",
    payload,
  );
  return res.data;
}

export async function changeUserPassword(
  currentPassword: string,
  newPassword: string,
): Promise<{ message?: string }> {
  const res = await api.patch("/users/change-password", {
    currentPassword,
    newPassword,
  });
  return res.data;
}
