import api from "@/lib/api";

export type VendorProfileStatus =
  | "DRAFT"
  | "PENDING"
  | "NEEDS_INFO"
  | "APPROVED"
  | "REJECTED";

export type VendorDocumentStatus = "PENDING" | "APPROVED" | "REJECTED";

export type VendorDocumentType =
  | "BUSINESS_REGISTRATION"
  | "TOURISM_LICENSE"
  | "ID_DOCUMENT"
  | "OTHER";

export type VendorVerificationHistory = {
  id: string;
  previousStatus: VendorProfileStatus | null;
  newStatus: VendorProfileStatus;
  note: string | null;
  createdAt: string;
  changedBy: { id: string; full_name: string } | null;
};

export type VendorDocumentHistory = {
  id: string;
  previousStatus: VendorDocumentStatus | null;
  newStatus: VendorDocumentStatus;
  note: string | null;
  createdAt: string;
  changedBy: { id: string; full_name: string } | null;
};

export type VendorDocument = {
  id: string;
  vendorProfileId: string;
  type: VendorDocumentType;
  status: VendorDocumentStatus;
  reviewNote: string | null;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
  reviewedAt: string | null;
  history: VendorDocumentHistory[];
};

export type VendorDistrict = {
  id: string;
  name: string;
  province: string;
};

export type VendorProfile = {
  id: string;
  businessName: string | null;
  businessType: "INDIVIDUAL" | "COMPANY" | null;
  categories: string[] | null;
  description: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  whatsapp: string | null;
  website: string | null;
  address: string | null;
  districtId: string | null;
  district: VendorDistrict | null;
  latitude: number | null;
  longitude: number | null;
  verificationStatus: VendorProfileStatus;
  verificationNote: string | null;
  submittedAt: string | null;
  verifiedAt: string | null;
  documents: VendorDocument[];
  verificationHistory: VendorVerificationHistory[];
  user?: { id: string; full_name: string; email: string };
};

export type VendorProfileUpdate = {
  businessName?: string | null;
  businessType?: "INDIVIDUAL" | "COMPANY" | null;
  categories?: string[];
  description?: string | null;
  contactPhone?: string | null;
  contactEmail?: string | null;
  whatsapp?: string | null;
  website?: string | null;
  address?: string | null;
  districtId?: string | null;
  latitude?: number | null;
  longitude?: number | null;
};

export type VendorListingCategory =
  | "ACCOMMODATION"
  | "RESTAURANT"
  | "TRANSPORT"
  | "ACTIVITY"
  | "GUIDE";

export type VendorListingStatus = "DRAFT" | "ACTIVE" | "PAUSED" | "ARCHIVED";

export type VendorServiceListing = {
  id: string;
  category: VendorListingCategory;
  title: string;
  description: string | null;
  attributes: Record<string, unknown>;
  status: VendorListingStatus;
  createdAt: string;
  updatedAt: string;
};

export type VendorListingInput = {
  category: VendorListingCategory;
  title: string;
  description?: string;
  attributes: Record<string, unknown>;
};

export type VendorListingUpdate = {
  title?: string;
  description?: string | null;
  attributes?: Record<string, unknown>;
};

export async function getVendorProfile() {
  const { data } = await api.get<VendorProfile | null>("/vendor/profile");
  return data;
}

export async function getVendorProfileOptions() {
  const { data } = await api.get<VendorDistrict[]>("/vendor/profile/options");
  return data;
}

export async function updateVendorProfile(values: VendorProfileUpdate) {
  const { data } = await api.put<VendorProfile>("/vendor/profile", values);
  return data;
}

export async function submitVendorProfile() {
  const { data } = await api.post<VendorProfile>("/vendor/profile/submit");
  return data;
}

export async function uploadVendorDocument(
  file: File,
  type: VendorDocumentType,
) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("type", type);
  const { data } = await api.post<VendorDocument>(
    "/vendor/profile/documents",
    formData,
  );
  return data;
}

export async function deleteVendorDocument(documentId: string) {
  await api.delete(`/vendor/profile/documents/${documentId}`);
}

export async function downloadVendorDocument(
  documentId: string,
  admin = false,
) {
  const path = admin
    ? `/admin/vendor-documents/${documentId}/file`
    : `/vendor/profile/documents/${documentId}/file`;
  const { data } = await api.get<Blob>(path, { responseType: "blob" });
  return data;
}

export async function getVendorProfilesForReview(status: VendorProfileStatus) {
  const { data } = await api.get<VendorProfile[]>("/admin/vendor-profiles", {
    params: { status },
  });
  return data;
}

export async function reviewVendorProfile(
  profileId: string,
  status: "APPROVED" | "NEEDS_INFO" | "REJECTED",
  note?: string,
) {
  const { data } = await api.patch<VendorProfile>(
    `/admin/vendor-profiles/${profileId}/review`,
    { status, note },
  );
  return data;
}

export async function reviewVendorDocument(
  documentId: string,
  status: VendorDocumentStatus,
  reviewNote?: string,
) {
  const { data } = await api.patch<VendorDocument>(
    `/admin/vendor-documents/${documentId}/review`,
    { status, reviewNote },
  );
  return data;
}

export async function getVendorListings() {
  const { data } = await api.get<VendorServiceListing[]>("/vendor/listings");
  return data;
}

export async function getVendorListing(listingId: string) {
  const { data } = await api.get<VendorServiceListing>(
    `/vendor/listings/${listingId}`,
  );
  return data;
}

export async function createVendorListing(input: VendorListingInput) {
  const { data } = await api.post<VendorServiceListing>(
    "/vendor/listings",
    input,
  );
  return data;
}

export async function updateVendorListing(
  listingId: string,
  input: VendorListingUpdate,
) {
  const { data } = await api.patch<VendorServiceListing>(
    `/vendor/listings/${listingId}`,
    input,
  );
  return data;
}

export async function updateVendorListingStatus(
  listingId: string,
  status: VendorListingStatus,
) {
  const { data } = await api.patch<VendorServiceListing>(
    `/vendor/listings/${listingId}/status`,
    { status },
  );
  return data;
}
