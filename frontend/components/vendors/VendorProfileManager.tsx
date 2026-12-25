"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Clock3,
  Download,
  FileText,
  LocateFixed,
  MapPin,
  RefreshCw,
  Send,
  Trash2,
  Upload,
} from "lucide-react";
import Button from "@/components/ui/Button";
import { extractApiError } from "@/lib/api";
import {
  deleteVendorDocument,
  downloadVendorDocument,
  getVendorProfile,
  getVendorProfileOptions,
  submitVendorProfile,
  updateVendorProfile,
  uploadVendorDocument,
  type VendorDocumentType,
  type VendorDistrict,
  type VendorProfile,
  type VendorProfileStatus,
  type VendorProfileUpdate,
} from "@/lib/vendor-api";

const categories = [
  ["accommodation", "Accommodation"],
  ["restaurant", "Restaurant"],
  ["transport", "Transport"],
  ["activity", "Activity"],
  ["guide", "Guide"],
] as const;

const documentTypes: { value: VendorDocumentType; label: string }[] = [
  { value: "BUSINESS_REGISTRATION", label: "Business registration" },
  { value: "TOURISM_LICENSE", label: "Tourism license" },
  { value: "ID_DOCUMENT", label: "Identity document" },
  { value: "OTHER", label: "Other" },
];

type ProfileForm = {
  businessName: string;
  businessType: "" | "INDIVIDUAL" | "COMPANY";
  categories: string[];
  description: string;
  contactPhone: string;
  contactEmail: string;
  whatsapp: string;
  website: string;
  address: string;
  districtId: string;
  latitude: string;
  longitude: string;
};

const EMPTY_FORM: ProfileForm = {
  businessName: "",
  businessType: "",
  categories: [],
  description: "",
  contactPhone: "",
  contactEmail: "",
  whatsapp: "",
  website: "",
  address: "",
  districtId: "",
  latitude: "",
  longitude: "",
};

const fieldClass =
  "mt-1.5 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100 disabled:bg-slate-50 disabled:text-slate-500";
const labelClass = "block text-sm font-semibold text-slate-700";

function formFromProfile(profile: VendorProfile | null): ProfileForm {
  if (!profile) return EMPTY_FORM;
  return {
    businessName: profile.businessName ?? "",
    businessType: profile.businessType ?? "",
    categories: Array.isArray(profile.categories) ? profile.categories : [],
    description: profile.description ?? "",
    contactPhone: profile.contactPhone ?? "",
    contactEmail: profile.contactEmail ?? "",
    whatsapp: profile.whatsapp ?? "",
    website: profile.website ?? "",
    address: profile.address ?? "",
    districtId: profile.districtId ?? "",
    latitude: profile.latitude?.toString() ?? "",
    longitude: profile.longitude?.toString() ?? "",
  };
}

function statusPresentation(status: VendorProfileStatus) {
  const presentation: Record<
    VendorProfileStatus,
    { label: string; classes: string; detail: string }
  > = {
    DRAFT: {
      label: "Draft",
      classes: "bg-slate-100 text-slate-700",
      detail: "Complete your profile and add verification documents to submit.",
    },
    PENDING: {
      label: "Under review",
      classes: "bg-amber-100 text-amber-800",
      detail:
        "Your profile is being reviewed. You can still update contact details.",
    },
    NEEDS_INFO: {
      label: "Needs information",
      classes: "bg-orange-100 text-orange-800",
      detail: "Review the notes below, update your details, then submit again.",
    },
    APPROVED: {
      label: "Approved",
      classes: "bg-emerald-100 text-emerald-800",
      detail: "Your vendor profile is verified.",
    },
    REJECTED: {
      label: "Not approved",
      classes: "bg-rose-100 text-rose-800",
      detail:
        "Review the notes below, update your application, and submit it again.",
    },
  };
  return presentation[status];
}

function saveBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function VendorProfileManager({
  mode,
}: {
  mode: "registration" | "verification";
}) {
  const [profile, setProfile] = useState<VendorProfile | null>(null);
  const [districts, setDistricts] = useState<VendorDistrict[]>([]);
  const [form, setForm] = useState<ProfileForm>(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [documentType, setDocumentType] =
    useState<VendorDocumentType>("BUSINESS_REGISTRATION");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let mounted = true;
    Promise.all([getVendorProfile(), getVendorProfileOptions()])
      .then(([loadedProfile, loadedDistricts]) => {
        if (!mounted) return;
        setProfile(loadedProfile);
        setForm(formFromProfile(loadedProfile));
        setDistricts(loadedDistricts);
      })
      .catch((err: unknown) => {
        if (mounted) {
          setError(
            extractApiError(err, "Could not load your vendor profile."),
          );
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const status = profile?.verificationStatus ?? "DRAFT";
  const presentation = statusPresentation(status);
  const profileLocked =
    status === "PENDING" || status === "APPROVED";
  const documentsLocked = profileLocked;

  function updateForm<K extends keyof ProfileForm>(
    key: K,
    value: ProfileForm[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const latitudeBlank = form.latitude.trim() === "";
    const longitudeBlank = form.longitude.trim() === "";
    if (latitudeBlank !== longitudeBlank) {
      setError("Enter both map coordinates, or leave both blank.");
      return;
    }

    let values: VendorProfileUpdate;
    if (status === "PENDING") {
      values = {
        contactPhone: form.contactPhone.trim() || null,
        contactEmail: form.contactEmail.trim() || null,
        whatsapp: form.whatsapp.trim() || null,
      };
    } else {
      values = {
        businessName: form.businessName.trim(),
        businessType: form.businessType || null,
        categories: form.categories,
        description: form.description.trim() || null,
        contactPhone: form.contactPhone.trim() || null,
        contactEmail: form.contactEmail.trim() || null,
        whatsapp: form.whatsapp.trim() || null,
        website: form.website.trim() || null,
        address: form.address.trim() || null,
        districtId: form.districtId || null,
      };
      if (!latitudeBlank && !longitudeBlank) {
        const latitude = Number(form.latitude);
        const longitude = Number(form.longitude);
        if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
          setError("Enter valid latitude and longitude values.");
          return;
        }
        values.latitude = latitude;
        values.longitude = longitude;
      } else if (
        profile &&
        (profile.latitude !== null || profile.longitude !== null)
      ) {
        values.latitude = null;
        values.longitude = null;
      }
    }

    try {
      setSaving(true);
      const updated = await updateVendorProfile(values);
      setProfile(updated);
      setForm(formFromProfile(updated));
      setSuccess("Your profile has been saved.");
    } catch (err: unknown) {
      setError(extractApiError(err, "Could not save your vendor profile."));
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmitForReview() {
    setError("");
    setSuccess("");
    try {
      setSubmitting(true);
      const updated = await submitVendorProfile();
      setProfile(updated);
      setForm(formFromProfile(updated));
      setSuccess("Your profile has been submitted for verification.");
    } catch (err: unknown) {
      setError(
        extractApiError(err, "Could not submit your profile for review."),
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setError("");
    setSuccess("");
    if (!profile) {
      setError("Save your vendor profile before uploading documents.");
      return;
    }
    if (!selectedFile) {
      setError("Choose a document file to upload.");
      return;
    }
    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("Documents must be 10 MB or smaller.");
      return;
    }

    try {
      setUploading(true);
      const uploaded = await uploadVendorDocument(selectedFile, documentType);
      setProfile((current) =>
        current
          ? { ...current, documents: [uploaded, ...current.documents] }
          : current,
      );
      setSelectedFile(null);
      setSuccess("Verification document uploaded.");
      formElement.reset();
    } catch (err: unknown) {
      setError(extractApiError(err, "Could not upload the document."));
    } finally {
      setUploading(false);
    }
  }

  async function handleDeleteDocument(documentId: string) {
    setError("");
    setSuccess("");
    try {
      await deleteVendorDocument(documentId);
      setProfile((current) =>
        current
          ? {
              ...current,
              documents: current.documents.filter(
                (document) => document.id !== documentId,
              ),
            }
          : current,
      );
      setSuccess("Document removed.");
    } catch (err: unknown) {
      setError(extractApiError(err, "Could not remove the document."));
    }
  }

  async function handleDownload(documentId: string, fileName: string) {
    setError("");
    try {
      saveBlob(await downloadVendorDocument(documentId), fileName);
    } catch (err: unknown) {
      setError(extractApiError(err, "Could not download the document."));
    }
  }

  function useCurrentLocation() {
    setError("");
    if (!navigator.geolocation) {
      setError("Location is not available in this browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        updateForm("latitude", coords.latitude.toFixed(6));
        updateForm("longitude", coords.longitude.toFixed(6));
      },
      () => setError("Could not get your location. Enter the map coordinates manually."),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-72 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-sky-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <section className="rounded-3xl bg-gradient-to-br from-sky-700 via-sky-600 to-cyan-500 p-6 text-white shadow-lg sm:p-9">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-100">
              {mode === "registration"
                ? "Vendor registration"
                : "Documents & verification"}
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              {mode === "registration"
                ? "Business details"
                : "Verification documents"}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-sky-50">
              {mode === "registration"
                ? "Add your business details after creating your Xplore account."
                : "Upload your supporting documents, track review status, and resubmit when requested."}
            </p>
          </div>
          <div className="rounded-2xl border border-white/25 bg-white/10 p-4 sm:min-w-52">
            <p className="text-xs font-semibold text-sky-100">
              Verification status
            </p>
            <span
              className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${presentation.classes}`}
            >
              {status === "APPROVED" ? (
                <CheckCircle2 size={14} />
              ) : (
                <Clock3 size={14} />
              )}
              {presentation.label}
            </span>
          </div>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
        >
          {error}
        </div>
      )}
      {success && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700"
        >
          {success}
        </div>
      )}

      <div
        className={
          mode === "registration"
            ? "mx-auto grid max-w-4xl gap-6"
            : "mx-auto grid max-w-5xl gap-6"
        }
      >
        {mode === "registration" && (
        <section className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-wider text-sky-600">
              Business details
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">
              Tell travelers about your business
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {presentation.detail}
            </p>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                Business name
                <input
                  className={fieldClass}
                  value={form.businessName}
                  onChange={(event) =>
                    updateForm("businessName", event.target.value)
                  }
                  maxLength={160}
                  disabled={profileLocked}
                  autoComplete="organization"
                />
              </label>
              <label className={labelClass}>
                Business type
                <select
                  className={fieldClass}
                  value={form.businessType}
                  onChange={(event) =>
                    updateForm(
                      "businessType",
                      event.target.value as ProfileForm["businessType"],
                    )
                  }
                  disabled={profileLocked}
                >
                  <option value="">Select business type</option>
                  <option value="INDIVIDUAL">Individual</option>
                  <option value="COMPANY">Company</option>
                </select>
              </label>
            </div>

            <fieldset disabled={profileLocked}>
              <legend className={labelClass}>Services you provide</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {categories.map(([value, label]) => {
                  const checked = form.categories.includes(value);
                  return (
                    <label
                      key={value}
                      className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold transition ${
                        checked
                          ? "border-sky-300 bg-sky-50 text-sky-800"
                          : "border-slate-200 text-slate-600 hover:border-sky-200"
                      }`}
                    >
                      <input
                        type="checkbox"
                        className="accent-sky-600"
                        checked={checked}
                        onChange={() =>
                          updateForm(
                            "categories",
                            checked
                              ? form.categories.filter(
                                  (category) => category !== value,
                                )
                              : [...form.categories, value],
                          )
                        }
                      />
                      {label}
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <label className={labelClass}>
              Business description
              <textarea
                className={`${fieldClass} min-h-24 py-3`}
                value={form.description}
                onChange={(event) =>
                  updateForm("description", event.target.value)
                }
                disabled={profileLocked}
                rows={3}
              />
            </label>

            <div className="border-t border-slate-100 pt-5">
              <h3 className="text-sm font-bold text-slate-800">
                Contact information
              </h3>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <label className={labelClass}>
                  Phone
                  <input
                    className={fieldClass}
                    type="tel"
                    value={form.contactPhone}
                    onChange={(event) =>
                      updateForm("contactPhone", event.target.value)
                    }
                    autoComplete="tel"
                  />
                </label>
                <label className={labelClass}>
                  Email
                  <input
                    className={fieldClass}
                    type="email"
                    value={form.contactEmail}
                    onChange={(event) =>
                      updateForm("contactEmail", event.target.value)
                    }
                    autoComplete="email"
                  />
                </label>
                <label className={labelClass}>
                  WhatsApp
                  <input
                    className={fieldClass}
                    type="tel"
                    value={form.whatsapp}
                    onChange={(event) =>
                      updateForm("whatsapp", event.target.value)
                    }
                  />
                </label>
                <label className={labelClass}>
                  Website
                  <input
                    className={fieldClass}
                    type="url"
                    placeholder="https://"
                    value={form.website}
                    onChange={(event) =>
                      updateForm("website", event.target.value)
                    }
                    disabled={profileLocked}
                  />
                </label>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-800">
                    Business location
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Select a district and add your map pin coordinates.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={useCurrentLocation}
                  disabled={profileLocked}
                  className="inline-flex items-center gap-2 rounded-lg border border-sky-200 px-3 py-2 text-xs font-bold text-sky-700 hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <LocateFixed size={15} />
                  Use my location
                </button>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className={labelClass}>
                  District
                  <select
                    className={fieldClass}
                    value={form.districtId}
                    onChange={(event) =>
                      updateForm("districtId", event.target.value)
                    }
                    disabled={profileLocked}
                  >
                    <option value="">Select district</option>
                    {districts.map((district) => (
                      <option key={district.id} value={district.id}>
                        {district.name} · {district.province}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={labelClass}>
                  Address
                  <input
                    className={fieldClass}
                    value={form.address}
                    onChange={(event) =>
                      updateForm("address", event.target.value)
                    }
                    autoComplete="street-address"
                    disabled={profileLocked}
                  />
                </label>
                <label className={labelClass}>
                  Latitude
                  <input
                    className={fieldClass}
                    type="number"
                    min="-90"
                    max="90"
                    step="any"
                    value={form.latitude}
                    onChange={(event) =>
                      updateForm("latitude", event.target.value)
                    }
                    disabled={profileLocked}
                  />
                </label>
                <label className={labelClass}>
                  Longitude
                  <input
                    className={fieldClass}
                    type="number"
                    min="-180"
                    max="180"
                    step="any"
                    value={form.longitude}
                    onChange={(event) =>
                      updateForm("longitude", event.target.value)
                    }
                    disabled={profileLocked}
                  />
                </label>
              </div>
              <p className="mt-2 flex items-center gap-1 text-xs text-slate-400">
                <MapPin size={13} />
                Coordinates are used to place your business on the map.
              </p>
            </div>

            <div className="flex flex-col-reverse justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
              <Button
                type="submit"
                loading={saving}
                disabled={status === "APPROVED"}
              >
                {saving ? "Saving..." : "Save profile"}
              </Button>
            </div>
          </form>
        </section>
        )}

        {mode === "verification" && (
        <div className="space-y-6">
          {profile?.verificationNote && (
            <div className="rounded-xl border border-orange-200 bg-orange-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-orange-800">
                Note from verification team
              </p>
              <p className="mt-1 text-sm text-orange-900">
                {profile.verificationNote}
              </p>
            </div>
          )}
          {!profile && (
            <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm">
              <p className="text-sm font-semibold text-slate-800">
                Save your business registration before uploading documents.
              </p>
              <Link
                href="/vendor/register"
                className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-sky-700 hover:text-sky-800"
              >
                Go to registration
                <Send size={14} />
              </Link>
            </div>
          )}
          <section className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm sm:p-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-sky-600">
                Verification documents
              </p>
              <h2 className="mt-1 text-xl font-bold text-slate-900">
                Supporting documents
              </h2>
              <p className="mt-1 text-sm leading-6 text-slate-500">
                Upload a clear PDF, JPG, or PNG file. Maximum file size: 10 MB.
              </p>
            </div>

            <form onSubmit={handleUpload} className="mt-5 space-y-3">
              <label className={labelClass}>
                Document type
                <select
                  className={fieldClass}
                  value={documentType}
                  onChange={(event) =>
                    setDocumentType(event.target.value as VendorDocumentType)
                  }
                  disabled={documentsLocked || !profile}
                >
                  {documentTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className={labelClass}>
                Choose file
                <input
                  className={`${fieldClass} cursor-pointer py-2`}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                  onChange={(event) =>
                    setSelectedFile(event.target.files?.[0] ?? null)
                  }
                  disabled={documentsLocked || !profile}
                />
              </label>
              <Button
                type="submit"
                fullWidth
                loading={uploading}
                disabled={documentsLocked || !profile || !selectedFile}
              >
                <Upload size={15} />
                Upload document
              </Button>
              {documentsLocked && (
                <p className="text-xs text-slate-500">
                  Documents cannot be changed while your profile is under
                  review or approved.
                </p>
              )}
            </form>

            <div className="mt-6 space-y-3">
              {profile?.documents.map((document) => (
                <article
                  key={document.id}
                  className="rounded-xl border border-slate-200 p-3.5"
                >
                  <div className="flex items-start gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-sky-50 text-sky-700">
                      <FileText size={17} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="break-all text-sm font-bold text-slate-800">
                        {document.originalName}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {documentTypes.find(
                          (type) => type.value === document.type,
                        )?.label ?? document.type}
                        {" · "}
                        {(document.sizeBytes / (1024 * 1024)).toFixed(1)} MB
                      </p>
                      <span
                        className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${
                          document.status === "APPROVED"
                            ? "bg-emerald-50 text-emerald-700"
                            : document.status === "REJECTED"
                              ? "bg-rose-50 text-rose-700"
                              : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {document.status.toLowerCase().replace("_", " ")}
                      </span>
                      {document.reviewNote && (
                        <p className="mt-2 text-xs leading-5 text-rose-700">
                          {document.reviewNote}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <button
                        type="button"
                        aria-label={`Download ${document.originalName}`}
                        onClick={() =>
                          handleDownload(document.id, document.originalName)
                        }
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-sky-700"
                      >
                        <Download size={16} />
                      </button>
                      {!documentsLocked && document.status !== "APPROVED" && (
                        <button
                          type="button"
                          aria-label={`Remove ${document.originalName}`}
                          onClick={() => handleDeleteDocument(document.id)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                  {document.history.length > 0 && (
                    <div className="mt-3 border-t border-slate-100 pt-2">
                      {document.history.map((entry) => (
                        <p
                          key={entry.id}
                          className="text-[11px] leading-5 text-slate-500"
                        >
                          {entry.newStatus.toLowerCase()} ·{" "}
                          {entry.note || "Reviewed"} ·{" "}
                          {new Date(entry.createdAt).toLocaleDateString()}
                        </p>
                      ))}
                    </div>
                  )}
                </article>
              ))}
              {!profile?.documents.length && (
                <div className="rounded-xl border border-dashed border-slate-300 p-5 text-center">
                  <FileText className="mx-auto text-slate-400" size={22} />
                  <p className="mt-2 text-sm font-semibold text-slate-700">
                    No documents uploaded
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Add at least one document before submitting.
                  </p>
                </div>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2">
              <RefreshCw className="text-sky-600" size={16} />
              <h2 className="text-lg font-bold text-slate-900">
                Verification history
              </h2>
            </div>
            <div className="mt-4 space-y-4">
              {profile?.verificationHistory.map((entry) => (
                <div key={entry.id} className="flex gap-3">
                  <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-sky-500" />
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {entry.previousStatus
                        ? `${entry.previousStatus.replace("_", " ")} → `
                        : ""}
                      {entry.newStatus.replace("_", " ")}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {entry.note || "Submitted for verification"}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {new Date(entry.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
              {!profile?.verificationHistory.length && (
                <p className="text-sm text-slate-500">
                  No verification activity yet.
                </p>
              )}
            </div>
          </section>
          <div className="flex justify-end">
            <Button
              type="button"
              disabled={
                !profile || status === "PENDING" || status === "APPROVED"
              }
              loading={submitting}
              onClick={handleSubmitForReview}
            >
              <Send size={15} />
              {status === "NEEDS_INFO" || status === "REJECTED"
                ? "Resubmit for verification"
                : "Submit for verification"}
            </Button>
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
