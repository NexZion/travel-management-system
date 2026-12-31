"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import {
  AlertTriangle,
  Bell,
  Camera,
  Check,
  Globe2,
  KeyRound,
  Loader2,
  Lock,
  Save,
  ShieldCheck,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import AuthGuard from "@/components/auth/AuthGuard";
import UserHeader from "@/components/layout/UserHeader";
import UserFooter from "@/components/layout/UserFooter";
import { extractApiError } from "@/lib/api";
import {
  APP_LANGUAGE_OPTIONS,
  changeUserPassword,
  DIETARY_OPTIONS,
  getTravelerProfile,
  INTEREST_OPTIONS,
  LANGUAGE_OPTIONS,
  PHONE_REGEX,
  TRAVEL_STYLE_OPTIONS,
  updateTravelerProfile,
  type NotificationPreferences,
  type TravelerProfile,
} from "@/lib/traveler-api";

const MAX_PHOTO_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png"];

const DEFAULT_NOTIFICATIONS: NotificationPreferences = {
  tripUpdates: true,
  joinRequests: true,
  groupChat: true,
  aiSuggestions: false,
};

interface ProfileFormState {
  fullName: string;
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
  appLanguage: string;
  notifications: NotificationPreferences;
}

function toFormState(
  profile: TravelerProfile,
  appLanguage: string,
  notifications: NotificationPreferences,
): ProfileFormState {
  return {
    fullName: profile.fullName || "",
    avatar: profile.avatar || null,
    bio: profile.bio || "",
    homeCity: profile.homeCity || "",
    phone: profile.phone || "",
    travelStyles: profile.travelStyles || [],
    interests: profile.interests || [],
    languages: profile.languages || [],
    dietaryPreferences: profile.dietaryPreferences || [],
    emergencyContactName: profile.emergencyContactName || "",
    emergencyContactPhone: profile.emergencyContactPhone || "",
    appLanguage,
    notifications,
  };
}

export default function TravelerProfilePage() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [email, setEmail] = useState("");
  const [completeness, setCompleteness] = useState(0);
  const [initialForm, setInitialForm] = useState<ProfileFormState | null>(null);
  const [form, setForm] = useState<ProfileFormState | null>(null);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Password change state (Dev 1 endpoint: PATCH /users/change-password)
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  async function loadProfile() {
    setLoadError("");
    setLoading(true);
    try {
      const profile = await getTravelerProfile();
      const savedLang =
        typeof window !== "undefined"
          ? localStorage.getItem("xplore_app_language") || "en"
          : "en";
      let savedNotifs = DEFAULT_NOTIFICATIONS;
      if (typeof window !== "undefined") {
        const raw = localStorage.getItem("xplore_notification_prefs");
        if (raw) {
          try {
            savedNotifs = { ...DEFAULT_NOTIFICATIONS, ...JSON.parse(raw) };
          } catch {
            // ignore corrupt localStorage
          }
        }
      }
      const nextState = toFormState(profile, savedLang, savedNotifs);
      setEmail(profile.email);
      setCompleteness(profile.profileCompleteness.percentage);
      setInitialForm(nextState);
      setForm(nextState);
    } catch (err) {
      setLoadError(
        extractApiError(
          err,
          "Could not load your profile. Please check your connection and try again.",
        ),
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProfile();
  }, []);

  const isDirty = useMemo(() => {
    if (!form || !initialForm) return false;
    return JSON.stringify(form) !== JSON.stringify(initialForm);
  }, [form, initialForm]);

  // Warn before closing/reloading tab with unsaved changes
  useEffect(() => {
    function handleBeforeUnload(event: BeforeUnloadEvent) {
      if (!isDirty) return;
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  function updateField<K extends keyof ProfileFormState>(
    key: K,
    value: ProfileFormState[K],
  ) {
    setSaveSuccess("");
    setSaveError("");
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  }

  function toggleArrayField(
    key: "interests" | "travelStyles" | "languages" | "dietaryPreferences",
    value: string,
  ) {
    if (!form) return;
    const list = form[key];
    const next = list.includes(value)
      ? list.filter((item) => item !== value)
      : [...list, value];
    updateField(key, next);
  }

  function handlePhotoSelect(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
      setFieldErrors((prev) => ({
        ...prev,
        avatar: "Photo must be a JPG or PNG image.",
      }));
      event.target.value = "";
      return;
    }

    if (file.size > MAX_PHOTO_BYTES) {
      setFieldErrors((prev) => ({
        ...prev,
        avatar: "Photo must be 2 MB or smaller.",
      }));
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateField("avatar", reader.result);
      }
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  }

  function validateForm(current: ProfileFormState): Record<string, string> {
    const errors: Record<string, string> = {};

    if (current.fullName.trim().length < 2) {
      errors.fullName = "Name must be at least 2 characters.";
    }

    if (current.phone.trim() && !PHONE_REGEX.test(current.phone.trim())) {
      errors.phone =
        "Enter a valid phone number (7 to 20 digits, e.g. +94 77 123 4567).";
    }

    if (
      current.emergencyContactPhone.trim() &&
      !PHONE_REGEX.test(current.emergencyContactPhone.trim())
    ) {
      errors.emergencyContactPhone =
        "Enter a valid emergency contact phone number.";
    }

    return errors;
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;

    setSaveError("");
    setSaveSuccess("");

    const errors = validateForm(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    try {
      setSaving(true);
      const updated = await updateTravelerProfile({
        fullName: form.fullName.trim(),
        avatar: form.avatar,
        bio: form.bio.trim(),
        homeCity: form.homeCity.trim(),
        phone: form.phone.trim(),
        travelStyles: form.travelStyles,
        interests: form.interests,
        languages: form.languages,
        dietaryPreferences: form.dietaryPreferences,
        emergencyContactName: form.emergencyContactName.trim(),
        emergencyContactPhone: form.emergencyContactPhone.trim(),
      });

      if (typeof window !== "undefined") {
        localStorage.setItem("xplore_app_language", form.appLanguage);
        localStorage.setItem(
          "xplore_notification_prefs",
          JSON.stringify(form.notifications),
        );
        const rawUser = localStorage.getItem("user");
        if (rawUser) {
          try {
            const parsed = JSON.parse(rawUser);
            parsed.full_name = updated.fullName;
            parsed.avatar = updated.avatar;
            localStorage.setItem("user", JSON.stringify(parsed));
            window.dispatchEvent(new Event("xplore-user-updated"));
          } catch {
            // ignore
          }
        }
      }

      const nextState = toFormState(
        updated,
        form.appLanguage,
        form.notifications,
      );
      setCompleteness(updated.profileCompleteness.percentage);
      setInitialForm(nextState);
      setForm(nextState);
      setSaveSuccess(
        "Profile saved. Changes will apply immediately to your future trips and requests.",
      );
    } catch (err) {
      setSaveError(
        extractApiError(err, "Could not save profile. Please try again."),
      );
    } finally {
      setSaving(false);
    }
  }

  async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (!currentPassword || !newPassword) {
      setPasswordError("Please fill in your current and new password.");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }

    try {
      setPasswordLoading(true);
      await changeUserPassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordSuccess("Password updated successfully.");
    } catch (err) {
      setPasswordError(
        extractApiError(
          err,
          "Could not update password. Please verify your current password.",
        ),
      );
    } finally {
      setPasswordLoading(false);
    }
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#F0F8FF] text-slate-800">
        <UserHeader />

        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
                Profile & Settings
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Manage your traveler profile, travel preferences, safety info,
                and account settings.
              </p>
            </div>
            {!loading && !loadError && (
              <div className="bg-white border border-sky-100 rounded-xl px-4 py-2.5 flex items-center gap-3 shadow-xs">
                <div className="text-right">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Completeness
                  </p>
                  <p className="text-sm font-bold text-sky-600">
                    {completeness}%
                  </p>
                </div>
                <div className="w-20 h-2 bg-sky-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-sky-500 rounded-full transition-all"
                    style={{ width: `${completeness}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Unsaved Changes Warning Banner */}
          {isDirty && (
            <div
              role="status"
              className="sticky top-22 z-30 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-sm"
            >
              <div className="flex items-center gap-2.5 text-amber-800 text-sm font-semibold">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>You have unsaved changes.</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (initialForm) setForm(initialForm);
                    setFieldErrors({});
                  }}
                  className="px-3 py-1.5 rounded-lg border border-amber-300 text-xs font-bold text-amber-800 hover:bg-amber-100 transition cursor-pointer"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  form="traveler-profile-form"
                  disabled={saving}
                  className="px-3.5 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-bold hover:bg-sky-700 transition disabled:opacity-50 cursor-pointer"
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </div>
          )}

          {/* Loading Skeleton */}
          {loading && (
            <div className="bg-white rounded-2xl border border-sky-100 p-6 sm:p-8 space-y-6 animate-pulse">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-full bg-slate-200" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 w-40 bg-slate-200 rounded" />
                  <div className="h-3 w-56 bg-slate-100 rounded" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="h-11 bg-slate-100 rounded-xl" />
                <div className="h-11 bg-slate-100 rounded-xl" />
                <div className="h-11 bg-slate-100 rounded-xl" />
                <div className="h-11 bg-slate-100 rounded-xl" />
              </div>
            </div>
          )}

          {/* Load Error */}
          {!loading && loadError && (
            <div className="bg-white rounded-2xl border border-rose-200 p-6 text-center space-y-3">
              <p className="text-sm font-semibold text-rose-700">{loadError}</p>
              <button
                type="button"
                onClick={loadProfile}
                className="px-4 py-2 rounded-xl bg-sky-500 text-white text-sm font-bold hover:bg-sky-600 transition cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {/* Main Profile Form */}
          {!loading && form && (
            <>
              <form
                id="traveler-profile-form"
                onSubmit={handleSave}
                className="space-y-6"
              >
                {saveError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
                  >
                    {saveError}
                  </div>
                )}

                {saveSuccess && (
                  <div
                    role="status"
                    className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 flex items-center gap-2"
                  >
                    <Check className="w-4 h-4 shrink-0" />
                    <span>{saveSuccess}</span>
                  </div>
                )}

                {/* 1. Personal Info */}
                <section className="bg-white rounded-2xl border border-sky-100 shadow-xs p-6 space-y-6">
                  <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
                    <UserIcon className="w-5 h-5 text-sky-500" />
                    <h2 className="text-lg font-bold text-slate-900">
                      Personal Information
                    </h2>
                  </div>

                  {/* Photo Upload */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                    <div className="relative w-20 h-20 rounded-full bg-sky-100 border-2 border-sky-200 overflow-hidden flex items-center justify-center shrink-0">
                      {form.avatar ? (
                        <img
                          src={form.avatar}
                          alt={form.fullName || "Profile photo"}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <UserIcon className="w-9 h-9 text-sky-500" />
                      )}
                    </div>

                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/jpeg,image/png"
                          onChange={handlePhotoSelect}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                        >
                          <Camera className="w-3.5 h-3.5" />
                          Upload photo
                        </button>
                        {form.avatar && (
                          <button
                            type="button"
                            onClick={() => updateField("avatar", null)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 text-xs font-bold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Remove
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-slate-400">
                        JPG or PNG only, maximum 2 MB.
                      </p>
                      {fieldErrors.avatar && (
                        <p className="text-xs font-semibold text-rose-600">
                          {fieldErrors.avatar}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Basic inputs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Full name
                      </label>
                      <input
                        type="text"
                        value={form.fullName}
                        onChange={(e) =>
                          updateField("fullName", e.target.value)
                        }
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                        placeholder="Your full name"
                      />
                      {fieldErrors.fullName && (
                        <p className="text-xs font-semibold text-rose-600">
                          {fieldErrors.fullName}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Email address
                      </label>
                      <input
                        type="email"
                        value={email}
                        disabled
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-500 cursor-not-allowed"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Home city
                      </label>
                      <input
                        type="text"
                        value={form.homeCity}
                        onChange={(e) =>
                          updateField("homeCity", e.target.value)
                        }
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                        placeholder="e.g. Colombo, Sri Lanka"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                        <span>Phone number</span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400">
                          <Lock className="w-3 h-3" />
                          Never public
                        </span>
                      </label>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => updateField("phone", e.target.value)}
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                        placeholder="+94 77 123 4567"
                      />
                      {fieldErrors.phone && (
                        <p className="text-xs font-semibold text-rose-600">
                          {fieldErrors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      Bio
                    </label>
                    <textarea
                      rows={3}
                      maxLength={1000}
                      value={form.bio}
                      onChange={(e) => updateField("bio", e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                      placeholder="Tell fellow travelers a little about yourself..."
                    />
                    <p className="text-[11px] text-slate-400 text-right">
                      {form.bio.length} / 1000
                    </p>
                  </div>
                </section>

                {/* 2. Travel Preferences */}
                <section className="bg-white rounded-2xl border border-sky-100 shadow-xs p-6 space-y-6">
                  <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
                    <Globe2 className="w-5 h-5 text-sky-500" />
                    <h2 className="text-lg font-bold text-slate-900">
                      Travel Preferences
                    </h2>
                  </div>

                  {/* Interests */}
                  <div className="space-y-2.5">
                    <label className="text-xs font-bold text-slate-700">
                      Interests
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {INTEREST_OPTIONS.map((option) => {
                        const active = form.interests.includes(option.id);
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() =>
                              toggleArrayField("interests", option.id)
                            }
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                              active
                                ? "bg-sky-500 text-white border-sky-500 shadow-2xs"
                                : "bg-white text-slate-600 border-slate-200 hover:border-sky-300 hover:text-sky-700"
                            }`}
                          >
                            {active && <Check className="w-3.5 h-3.5" />}
                            <span>{option.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Travel styles */}
                  <div className="space-y-2.5">
                    <label className="text-xs font-bold text-slate-700">
                      Travel styles
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {TRAVEL_STYLE_OPTIONS.map((style) => {
                        const active = form.travelStyles.includes(style.id);
                        return (
                          <button
                            key={style.id}
                            type="button"
                            onClick={() =>
                              toggleArrayField("travelStyles", style.id)
                            }
                            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                              active
                                ? "bg-sky-600 text-white border-sky-600 shadow-2xs"
                                : "bg-white text-slate-600 border-slate-200 hover:border-sky-300 hover:text-sky-700"
                            }`}
                          >
                            {active && <Check className="w-3.5 h-3.5" />}
                            <span>{style.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Languages */}
                  <div className="space-y-2.5">
                    <label className="text-xs font-bold text-slate-700">
                      Spoken languages
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {LANGUAGE_OPTIONS.map((lang) => {
                        const active = form.languages.includes(lang);
                        return (
                          <button
                            key={lang}
                            type="button"
                            onClick={() => toggleArrayField("languages", lang)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                              active
                                ? "bg-sky-500 text-white border-sky-500 shadow-2xs"
                                : "bg-white text-slate-600 border-slate-200 hover:border-sky-300 hover:text-sky-700"
                            }`}
                          >
                            {active && <Check className="w-3.5 h-3.5" />}
                            <span>{lang}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Dietary preferences */}
                  <div className="space-y-2.5">
                    <label className="text-xs font-bold text-slate-700">
                      Dietary needs
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {DIETARY_OPTIONS.map((diet) => {
                        const active = form.dietaryPreferences.includes(
                          diet.id,
                        );
                        return (
                          <button
                            key={diet.id}
                            type="button"
                            onClick={() =>
                              toggleArrayField("dietaryPreferences", diet.id)
                            }
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                              active
                                ? "bg-emerald-600 text-white border-emerald-600 shadow-2xs"
                                : "bg-white text-slate-600 border-slate-200 hover:border-emerald-300 hover:text-emerald-700"
                            }`}
                          >
                            {active && <Check className="w-3.5 h-3.5" />}
                            <span>{diet.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </section>

                {/* 3. Emergency Contact */}
                <section className="bg-white rounded-2xl border border-sky-100 shadow-xs p-6 space-y-5">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-2.5">
                      <ShieldCheck className="w-5 h-5 text-sky-500" />
                      <h2 className="text-lg font-bold text-slate-900">
                        Emergency Contact
                      </h2>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                      <Lock className="w-3 h-3" />
                      Visible only to you
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Contact name
                      </label>
                      <input
                        type="text"
                        value={form.emergencyContactName}
                        onChange={(e) =>
                          updateField("emergencyContactName", e.target.value)
                        }
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                        placeholder="e.g. Kamal Perera"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Contact phone
                      </label>
                      <input
                        type="tel"
                        value={form.emergencyContactPhone}
                        onChange={(e) =>
                          updateField("emergencyContactPhone", e.target.value)
                        }
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                        placeholder="+94 77 987 6543"
                      />
                      {fieldErrors.emergencyContactPhone && (
                        <p className="text-xs font-semibold text-rose-600">
                          {fieldErrors.emergencyContactPhone}
                        </p>
                      )}
                    </div>
                  </div>
                </section>

                {/* 4. Notifications & App Language */}
                <section className="bg-white rounded-2xl border border-sky-100 shadow-xs p-6 space-y-5">
                  <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
                    <Bell className="w-5 h-5 text-sky-500" />
                    <h2 className="text-lg font-bold text-slate-900">
                      Notifications & Language
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(
                      [
                        {
                          key: "tripUpdates",
                          label: "Trip status & reminders",
                        },
                        {
                          key: "joinRequests",
                          label: "Join request approvals & updates",
                        },
                        {
                          key: "groupChat",
                          label: "Group chat activity",
                        },
                        {
                          key: "aiSuggestions",
                          label: "AI route & place tips",
                        },
                      ] as const
                    ).map((item) => (
                      <label
                        key={item.key}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3 cursor-pointer hover:bg-slate-50"
                      >
                        <span className="text-sm font-medium text-slate-700">
                          {item.label}
                        </span>
                        <input
                          type="checkbox"
                          checked={form.notifications[item.key]}
                          onChange={(e) =>
                            updateField("notifications", {
                              ...form.notifications,
                              [item.key]: e.target.checked,
                            })
                          }
                          className="w-4 h-4 accent-sky-600 rounded"
                        />
                      </label>
                    ))}
                  </div>

                  <div className="max-w-xs space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      Preferred app language
                    </label>
                    <select
                      value={form.appLanguage}
                      onChange={(e) =>
                        updateField("appLanguage", e.target.value)
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-400"
                    >
                      {APP_LANGUAGE_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </section>

                {/* Save Button */}
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={saving || !isDirty}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold shadow-xs transition disabled:opacity-50 cursor-pointer"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        Save Profile
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* 5. Change Password (Dev 1 Endpoint) */}
              <section className="bg-white rounded-2xl border border-sky-100 shadow-xs p-6 space-y-5">
                <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
                  <KeyRound className="w-5 h-5 text-sky-500" />
                  <h2 className="text-lg font-bold text-slate-900">
                    Change Password
                  </h2>
                </div>

                {passwordError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
                  >
                    {passwordError}
                  </div>
                )}

                {passwordSuccess && (
                  <div
                    role="status"
                    className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 flex items-center gap-2"
                  >
                    <Check className="w-4 h-4 shrink-0" />
                    <span>{passwordSuccess}</span>
                  </div>
                )}

                <form
                  onSubmit={handlePasswordSubmit}
                  className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end"
                >
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      Current password
                    </label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                      placeholder="••••••••"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      New password
                    </label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                      placeholder="Min 8 characters"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      Confirm new password
                    </label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                      placeholder="Re-enter password"
                    />
                  </div>

                  <div className="sm:col-span-3 flex justify-end">
                    <button
                      type="submit"
                      disabled={passwordLoading}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-bold transition disabled:opacity-50 cursor-pointer"
                    >
                      {passwordLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Updating...
                        </>
                      ) : (
                        "Update Password"
                      )}
                    </button>
                  </div>
                </form>
              </section>
            </>
          )}

          <UserFooter />
        </main>
      </div>
    </AuthGuard>
  );
}
