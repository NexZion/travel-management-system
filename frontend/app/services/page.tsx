import PublicBrowseLayout from "@/components/public-browse/PublicBrowseLayout";
import PublicBrowseState from "@/components/public-browse/PublicBrowseState";

export default function ServicesPage() {
  return (
    <PublicBrowseLayout>
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-600">
          Local partners
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Find travel services
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
          Explore stays, transport, activities, guides, and more from local
          providers.
        </p>
      </div>
      <PublicBrowseState
        title="Public service listings aren’t available yet"
        description="Service listings can’t be safely browsed until a public API can confirm that each listing is active and belongs to an approved vendor."
      />
    </PublicBrowseLayout>
  );
}
