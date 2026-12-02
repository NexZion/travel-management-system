import Link from "next/link";
import { ArrowLeft, MapPinOff } from "lucide-react";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";

export default function DestinationNotFound() {
  return (
    <>
      <Header />
      <main className="container-x flex min-h-[55vh] flex-col items-center justify-center py-16 text-center">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-sky-50 text-sky-700">
          <MapPinOff aria-hidden="true" size={25} />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          Destination not found
        </h1>
        <p className="mt-3 max-w-md text-sm leading-6 text-muted">
          We couldn&apos;t find that destination. Browse the destination list to
          discover another place to explore.
        </p>
        <Link href="/destinations" className="btn-secondary mt-6">
          <ArrowLeft aria-hidden="true" className="mr-2" size={16} />
          Back to destinations
        </Link>
      </main>
      <Footer />
    </>
  );
}
