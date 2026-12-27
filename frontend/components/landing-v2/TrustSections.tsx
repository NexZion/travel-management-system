import Image from "next/image";
import { Building2, MapPin, Bus, Star } from "lucide-react";
import SectionHead from "@/components/ui/SectionHead";
import Button from "@/components/ui/Button";
import { IconCards } from "./FeatureSections";
import { TESTIMONIALS } from "@/lib/constants";

export function Partners() {
  return (
    <section id="vendors" className="container-x landing-section">
      <SectionHead
        label="Trusted travel partners"
        title="Every part of your journey, backed by trusted providers"
        text="From stays and guides to transport and activities, Xplore connects you with reliable partners who make travel easier."
        variant="landing"
      />
      <IconCards items={[
        { icon: Building2, title: "Accommodation Providers", text: "Boutique hotels, villas, and stays that match your style and budget." },
        { icon: MapPin, title: "Tour Guides", text: "Local experts who know the hidden routes, stories, and best moments." },
        { icon: Bus, title: "Transportation Services", text: "Reliable transfers, private cars, and transport options that keep your trip moving smoothly." },
      ]} />
      <div className="card landing-detail-card mt-8 flex flex-col items-start justify-between gap-4 p-7 shadow-sm sm:flex-row sm:items-center">
        <div>
          <h3 className="text-xl leading-7 font-semibold">Become a Vendor</h3>
          <p className="mt-2 max-w-[820px] text-base leading-7 text-muted">
            Join a network of trusted accommodation, guide, transport, and experience providers helping travelers plan better trips.
          </p>
        </div>
        <Button
          href="/register?role=vendor"
          size="lg"
          className="min-h-14 min-w-[136px] shrink-0 px-8 text-base"
        >
          Apply Now
        </Button>
      </div>
    </section>
  );
}

const STEPS = [
  ["Configure parameters", "Share your dates, interests, budget, and travel style to create a foundation for your trip."],
  ["Receive recommendations", "Get personalized itinerary ideas, hidden gems, and budget-aware suggestions tailored to your preferences."],
  ["Book trusted services", "Secure stays, guides, transport, and activities with verified partners who help your trip run smoothly."],
  ["Enjoy the journey", "Relax knowing your itinerary is built for discovery, flexibility, and the freedom to explore."],
];

export function HowItWorks() {
  return (
    <section className="container-x landing-section">
      <SectionHead
        label="How it works"
        title="Plan. Book. Explore."
        text="Four simple steps turn your travel ideas into a real, bookable itinerary with trusted partners every step of the way."
        variant="landing"
      />
      <ol className="grid gap-7 sm:grid-cols-2 lg:max-w-[1267px] lg:grid-cols-4">
        {STEPS.map(([t, d], i) => (
          <li key={t} className="card landing-detail-card self-start p-7 shadow-sm">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-primary text-sm font-bold text-white">
              {i + 1}
            </span>
            <h3 className="mt-4 text-2xl leading-7 font-semibold">{t}</h3>
            <p className="mt-3 text-base leading-7 text-muted">{d}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Testimonials() {
  return (
    <section className="container-x landing-section">
      <SectionHead
        label="Testimonials"
        title="Travelers love planning with Xplore"
        variant="landing-heading-only"
      />
      <div className="grid gap-7 md:grid-cols-3 lg:max-w-[1207px]">
        {TESTIMONIALS.map((t) => (
          <figure key={t.name} className="card landing-detail-card self-start px-7 py-[29px] shadow-sm">
            <blockquote className="max-w-[300px] text-xl font-medium leading-8">
              “{t.quote}”
            </blockquote>
            <figcaption className="mt-6 flex items-center gap-3 text-sm">
              <Image
                src={t.image}
                alt={`${t.name} profile photo`}
                width={48}
                height={48}
                className="h-12 w-12 shrink-0 rounded-full object-cover"
              />
              <span>
                <span className="block font-semibold">{t.name}</span>
                <span className="flex items-center gap-0.5 text-muted">
                  5.0{" "}
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={12} className="fill-primary text-primary" aria-hidden />
                  ))}
                </span>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export function Stats() {
  return (
    <section className="container-x landing-section">
      <dl className="grid grid-cols-2 gap-5 lg:grid-cols-4 lg:gap-7">
        {[["10,000+", "Trips Planned"], ["500+", "Verified Vendors"], ["AI", "Travel Assistant"], ["Budget", "Forecasting"]].map(([n, l]) => (
          <div key={l} className="card flex flex-col-reverse p-8 shadow-sm">
            <dt className="text-xs text-muted">{l}</dt>
            <dd className="text-4xl font-bold">{n}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
