"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Download,
  FileCheck2,
  FileText,
  ShieldCheck,
  X,
} from "lucide-react";
import { extractApiError } from "@/lib/api";
import {
  downloadVendorDocument,
  getVendorProfilesForReview,
  reviewVendorDocument,
  reviewVendorProfile,
  type VendorDocument,
  type VendorProfile,
  type VendorProfileStatus,
} from "@/lib/vendor-api";

const statuses: { value: VendorProfileStatus; label: string }[] = [
  { value: "PENDING", label: "Pending review" },
  { value: "NEEDS_INFO", label: "Needs information" },
  { value: "REJECTED", label: "Not approved" },
  { value: "APPROVED", label: "Approved" },
  { value: "DRAFT", label: "Draft" },
];

const inputClass =
  "min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-sky-400 focus:ring-4 focus:ring-sky-100";

function saveBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function documentTypeLabel(document: VendorDocument) {
  return document.type.replaceAll("_", " ").toLowerCase();
}

export default function VendorVerificationAdmin() {
  const [filter, setFilter] = useState<VendorProfileStatus>("PENDING");
  const [profiles, setProfiles] = useState<VendorProfile[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [profileNote, setProfileNote] = useState("");
  const [documentNotes, setDocumentNotes] = useState<Record<string, string>>(
    {},
  );
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let mounted = true;
    getVendorProfilesForReview(filter)
      .then((result) => {
        if (!mounted) return;
        setProfiles(result);
        setSelectedId((current) =>
          result.some((profile) => profile.id === current)
            ? current
            : (result[0]?.id ?? ""),
        );
      })
      .catch((err: unknown) => {
        if (mounted) {
          setError(
            extractApiError(
              err,
              "Could not load vendor applications. Confirm you have admin access.",
            ),
          );
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [filter]);

  const selectedProfile =
    profiles.find((profile) => profile.id === selectedId) ?? null;

  async function reloadQueue() {
    const result = await getVendorProfilesForReview(filter);
    setProfiles(result);
    setSelectedId((current) =>
      result.some((profile) => profile.id === current)
        ? current
        : (result[0]?.id ?? ""),
    );
  }

  async function decideProfile(
    status: "APPROVED" | "NEEDS_INFO" | "REJECTED",
  ) {
    if (!selectedProfile) return;
    if (status !== "APPROVED" && !profileNote.trim()) {
      setError("Add a note when requesting changes or rejecting a profile.");
      return;
    }

    setError("");
    setSuccess("");
    setBusy(`profile-${status}`);
    try {
      await reviewVendorProfile(
        selectedProfile.id,
        status,
        profileNote.trim() || undefined,
      );
      setSuccess(`Profile ${status.toLowerCase().replace("_", " ")}.`);
      setProfileNote("");
      await reloadQueue();
    } catch (err: unknown) {
      setError(extractApiError(err, "Could not update the vendor profile."));
    } finally {
      setBusy("");
    }
  }

  async function decideDocument(
    document: VendorDocument,
    status: "APPROVED" | "REJECTED",
  ) {
    const note = documentNotes[document.id]?.trim() ?? "";
    if (status === "REJECTED" && !note) {
      setError("Add a reason before rejecting a document.");
      return;
    }

    setError("");
    setSuccess("");
    setBusy(`document-${document.id}`);
    try {
      await reviewVendorDocument(
        document.id,
        status,
        note || undefined,
      );
      setSuccess(
        status === "APPROVED"
          ? "Document approved."
          : "Document rejected; the vendor was asked to resubmit.",
      );
      setDocumentNotes((current) => ({ ...current, [document.id]: "" }));
      await reloadQueue();
    } catch (err: unknown) {
      setError(extractApiError(err, "Could not review the document."));
    } finally {
      setBusy("");
    }
  }

  async function handleDownload(document: VendorDocument) {
    setError("");
    try {
      saveBlob(
        await downloadVendorDocument(document.id, true),
        document.originalName,
      );
    } catch (err: unknown) {
      setError(extractApiError(err, "Could not download the document."));
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-r from-slate-900 via-slate-800 to-sky-900 p-6 text-white shadow-lg sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-200">
          Administration
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
          Vendor verification
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
          Review business details and supporting documents, then approve,
          request changes, or reject an application.
        </p>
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

      <div className="grid items-start gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
        <aside className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-5">
            <label className="block text-xs font-bold uppercase tracking-wide text-slate-500">
              Application status
              <select
                className={`${inputClass} mt-2`}
                value={filter}
                onChange={(event) => {
                  setLoading(true);
                  setError("");
                  setFilter(event.target.value as VendorProfileStatus)
                }}
              >
                {statuses.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {loading ? (
            <div className="p-6 text-sm text-slate-500">
              Loading applications…
            </div>
          ) : profiles.length ? (
            <div className="max-h-[70vh] space-y-1 overflow-y-auto p-2">
              {profiles.map((profile) => (
                <button
                  type="button"
                  key={profile.id}
                  onClick={() => {
                    setSelectedId(profile.id);
                    setProfileNote("");
                  }}
                  className={`w-full rounded-xl p-4 text-left transition ${
                    selectedId === profile.id
                      ? "bg-sky-50 ring-1 ring-sky-200"
                      : "hover:bg-slate-50"
                  }`}
                >
                  <span className="flex items-center justify-between gap-3">
                    <span className="truncate text-sm font-bold text-slate-900">
                      {profile.businessName || "Unnamed business"}
                    </span>
                    <span className="shrink-0 rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600">
                      {profile.verificationStatus.replace("_", " ")}
                    </span>
                  </span>
                  <span className="mt-1 block truncate text-xs text-slate-500">
                    {profile.user?.full_name} · {profile.user?.email}
                  </span>
                  <span className="mt-1 block text-[11px] text-slate-400">
                    Submitted{" "}
                    {profile.submittedAt
                      ? new Date(profile.submittedAt).toLocaleDateString()
                      : "not yet"}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="p-7 text-center">
              <ShieldCheck className="mx-auto text-slate-300" size={25} />
              <p className="mt-3 text-sm font-semibold text-slate-700">
                No applications in this queue
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Choose another status to view more profiles.
              </p>
            </div>
          )}
        </aside>

        {selectedProfile ? (
          <section className="space-y-6">
            <section className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-sky-600">
                    Business profile
                  </p>
                  <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
                    {selectedProfile.businessName || "Unnamed business"}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {selectedProfile.user?.full_name} ·{" "}
                    {selectedProfile.user?.email}
                  </p>
                </div>
                <span className="rounded-full bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-800">
                  {selectedProfile.verificationStatus.replace("_", " ")}
                </span>
              </div>

              <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                    Business type
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {selectedProfile.businessType || "Not provided"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                    Services
                  </p>
                  <p className="mt-1 text-sm font-semibold capitalize text-slate-800">
                    {selectedProfile.categories?.join(", ") || "Not provided"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                    Contact
                  </p>
                  <p className="mt-1 text-sm text-slate-800">
                    {selectedProfile.contactPhone || "No phone"}
                    {selectedProfile.contactEmail
                      ? ` · ${selectedProfile.contactEmail}`
                      : ""}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                    Location
                  </p>
                  <p className="mt-1 text-sm text-slate-800">
                    {selectedProfile.address || "No address"}
                    {selectedProfile.district
                      ? ` · ${selectedProfile.district.name}, ${selectedProfile.district.province}`
                      : ""}
                  </p>
                  {selectedProfile.latitude !== null &&
                    selectedProfile.longitude !== null && (
                      <p className="mt-1 text-xs text-slate-500">
                        {selectedProfile.latitude}, {selectedProfile.longitude}
                      </p>
                    )}
                </div>
              </div>
              {selectedProfile.description && (
                <p className="mt-5 border-t border-slate-100 pt-4 text-sm leading-6 text-slate-600">
                  {selectedProfile.description}
                </p>
              )}
              {selectedProfile.verificationNote && (
                <div className="mt-4 rounded-xl bg-orange-50 p-3 text-sm text-orange-900">
                  Existing note: {selectedProfile.verificationNote}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm sm:p-7">
              <div className="flex items-center gap-2">
                <FileCheck2 className="text-sky-600" size={18} />
                <h2 className="text-lg font-bold text-slate-900">
                  Verification documents
                </h2>
              </div>
              <div className="mt-4 space-y-3">
                {selectedProfile.documents.map((document) => (
                  <article
                    key={document.id}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <FileText className="mt-0.5 shrink-0 text-slate-400" size={18} />
                        <div className="min-w-0">
                          <p className="break-all text-sm font-bold text-slate-800">
                            {document.originalName}
                          </p>
                          <p className="mt-1 text-xs capitalize text-slate-500">
                            {documentTypeLabel(document)} ·{" "}
                            {(document.sizeBytes / (1024 * 1024)).toFixed(1)} MB
                          </p>
                          <p className="mt-1 text-[11px] text-slate-400">
                            Uploaded{" "}
                            {new Date(document.uploadedAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                            document.status === "APPROVED"
                              ? "bg-emerald-50 text-emerald-700"
                              : document.status === "REJECTED"
                                ? "bg-rose-50 text-rose-700"
                                : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {document.status}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDownload(document)}
                          aria-label={`Download ${document.originalName}`}
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-sky-700"
                        >
                          <Download size={16} />
                        </button>
                      </div>
                    </div>
                    {document.reviewNote && (
                      <p className="mt-3 rounded-lg bg-rose-50 p-3 text-xs text-rose-800">
                        {document.reviewNote}
                      </p>
                    )}
                    {selectedProfile.verificationStatus === "PENDING" &&
                      document.status === "PENDING" && (
                        <div className="mt-4 border-t border-slate-100 pt-3">
                          <label className="block text-xs font-semibold text-slate-600">
                            Review note
                            <input
                              className={`${inputClass} mt-1`}
                              value={documentNotes[document.id] ?? ""}
                              onChange={(event) =>
                                setDocumentNotes((current) => ({
                                  ...current,
                                  [document.id]: event.target.value,
                                }))
                              }
                              placeholder="Required to reject a document"
                              maxLength={1000}
                            />
                          </label>
                          <div className="mt-3 flex flex-wrap justify-end gap-2">
                            <button
                              type="button"
                              disabled={!!busy}
                              onClick={() =>
                                decideDocument(document, "REJECTED")
                              }
                              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-rose-200 px-3 text-xs font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                            >
                              <X size={14} />
                              Reject
                            </button>
                            <button
                              type="button"
                              disabled={!!busy}
                              onClick={() =>
                                decideDocument(document, "APPROVED")
                              }
                              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                            >
                              <Check size={14} />
                              Approve document
                            </button>
                          </div>
                        </div>
                      )}
                    {document.history.length > 0 && (
                      <div className="mt-3 border-t border-slate-100 pt-3">
                        {document.history.map((entry) => (
                          <p
                            key={entry.id}
                            className="text-xs leading-5 text-slate-500"
                          >
                            {entry.previousStatus || "Uploaded"} →{" "}
                            {entry.newStatus}
                            {entry.changedBy
                              ? ` · ${entry.changedBy.full_name}`
                              : ""}
                            {entry.note ? ` · ${entry.note}` : ""}
                          </p>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
                {!selectedProfile.documents.length && (
                  <p className="rounded-xl border border-dashed border-slate-300 p-5 text-center text-sm text-slate-500">
                    No verification documents have been uploaded.
                  </p>
                )}
              </div>
            </section>

            {selectedProfile.verificationStatus === "PENDING" && (
              <section className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm sm:p-7">
                <h2 className="text-lg font-bold text-slate-900">
                  Profile decision
                </h2>
                <label className="mt-4 block text-sm font-semibold text-slate-700">
                  Note to vendor
                  <textarea
                    className={`${inputClass} mt-1.5 min-h-24 py-3`}
                    value={profileNote}
                    onChange={(event) => setProfileNote(event.target.value)}
                    placeholder="Required when requesting changes or rejecting"
                    maxLength={1000}
                  />
                </label>
                <div className="mt-4 flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    disabled={!!busy}
                    onClick={() => decideProfile("REJECTED")}
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-rose-200 px-4 text-sm font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                  >
                    <X size={15} />
                    Reject
                  </button>
                  <button
                    type="button"
                    disabled={!!busy}
                    onClick={() => decideProfile("NEEDS_INFO")}
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-amber-200 px-4 text-sm font-bold text-amber-800 hover:bg-amber-50 disabled:opacity-50"
                  >
                    Request changes
                  </button>
                  <button
                    type="button"
                    disabled={!!busy}
                    onClick={() => decideProfile("APPROVED")}
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <Check size={15} />
                    Approve profile
                  </button>
                </div>
              </section>
            )}
          </section>
        ) : (
          <section className="grid min-h-80 place-items-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <div>
              <ShieldCheck className="mx-auto text-slate-300" size={32} />
              <p className="mt-3 text-sm font-semibold text-slate-700">
                {loading
                  ? "Loading vendor applications…"
                  : "Select an application to review"}
              </p>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
