import Link from "next/link";
import PublicBrowseLayout from "@/components/public-browse/PublicBrowseLayout";
import PublicBrowseState from "@/components/public-browse/PublicBrowseState";

export default function TripNotFound() {
  return (
    <PublicBrowseLayout>
      <PublicBrowseState
        title="Trip preview unavailable"
        description="We can’t verify that this trip is published and open to the public. Private and link-only trip details aren’t shown here."
      />
      <div className="mt-6 text-center">
        <Link
          href="/trips"
          className="text-sm font-bold text-sky-700 hover:text-sky-900"
        >
          Back to trips
        </Link>
      </div>
    </PublicBrowseLayout>
  );
}
