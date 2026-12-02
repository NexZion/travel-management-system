import Link from "next/link";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import { notFound } from "next/navigation";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import TravelImagePlaceholder from "@/components/ui/TravelImagePlaceholder";
import { destinationData } from "@/lib/destinationData";

type DestinationDetailsPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function DestinationDetailsPage({
  params,
}: DestinationDetailsPageProps) {
  const { slug } = await params;
  const destination = destinationData.find((item) => item.slug === slug);

  if (!destination) {
    notFound();
  }

  return (
    <>
      <Header />
      <main className="container-x py-8 md:py-12">
        <Link
          href="/destinations"
          className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-muted transition hover:text-sky-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
        >
          <ArrowLeft aria-hidden="true" size={16} />
          Back to destinations
        </Link>

        <article className="mt-6 grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <TravelImagePlaceholder
            kind={destination.visual}
            label={destination.name}
            className="aspect-[4/3] min-h-64 w-full rounded-3xl border border-line shadow-sm sm:min-h-80"
          />

          <div className="py-2">
            <p className="eyebrow">Explore Sri Lanka</p>
            <span className="inline-flex rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">
              {destination.category}
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl md:text-5xl">
              {destination.name}
            </h1>
            <p className="mt-3 flex items-center gap-2 text-sm font-medium text-muted">
              <MapPin aria-hidden="true" size={17} className="text-sky-600" />
              {destination.district} District
            </p>
            <p className="mt-6 max-w-xl text-base leading-7 text-muted">
              {destination.description}
            </p>

            <div className="mt-7">
              <h2 className="text-sm font-bold text-ink">Explore by interest</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {destination.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-slate-600"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </div>

            <Link href="/trips/new" className="btn-primary mt-8">
              Plan a Trip
              <ArrowRight aria-hidden="true" size={16} />
            </Link>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
