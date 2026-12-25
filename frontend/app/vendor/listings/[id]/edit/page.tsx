import VendorListingForm from "@/components/vendors/VendorListingForm";

export default async function EditVendorListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <VendorListingForm listingId={id} />;
}
