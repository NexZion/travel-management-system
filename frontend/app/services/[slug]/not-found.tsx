import Link from "next/link";
import PublicBrowseLayout from "@/components/public-browse/PublicBrowseLayout";
import PublicBrowseState from "@/components/public-browse/PublicBrowseState";

export default function ServiceNotFound() {
  return (
    <PublicBrowseLayout>
      <PublicBrowseState
        title="Service listing unavailable"
        description="This listing can’t be verified as active and associated with an approved vendor, so its details aren’t available."
      />
      <div className="mt-6 text-center">
        <Link
          href="/services"
          className="text-sm font-bold text-sky-700 hover:text-sky-900"
        >
          Back to services
        </Link>
      </div>
    </PublicBrowseLayout>
  );
}
