import PublicBrowseLayout from "@/components/public-browse/PublicBrowseLayout";
import PublicBrowseState from "@/components/public-browse/PublicBrowseState";

export default function TripsPage() {
  return (
    <PublicBrowseLayout>
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-600">
          Explore together
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Find a trip to join
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
          Browse published trips and discover your next shared adventure.
        </p>
      </div>
      <PublicBrowseState
        title="Public trip discovery isn’t available yet"
        description="There isn’t a public trip search service connected yet. Private and link-only trips are intentionally excluded until a public listing API can verify visibility and availability."
      />
    </PublicBrowseLayout>
  );
}
