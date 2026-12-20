import Image from "next/image";
import SectionHead from "@/components/ui/SectionHead";
import TravelImagePlaceholder from "@/components/ui/TravelImagePlaceholder";
import { DESTINATIONS, EXPERIENCES } from "@/lib/constants";

export function Destinations() {
  return (
    <section className="container-x landing-section">
      <SectionHead label="Destinations" title="Explore the best of Sri Lanka" text="From mountains and coastlines to wildlife and culture, discover the experiences that make every trip unforgettable." />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {DESTINATIONS.map((d) => (
          <article key={d.title} className="card p-4 shadow-sm">
            {d.title === "Mountains & Nature" ? (
              <div className="relative aspect-square w-full overflow-hidden rounded-xl">
                <Image
                  src="/images/sri-lanka-landscape.jpg"
                  alt="Misty hills and a winding road in Ella, Sri Lanka"
                  fill
                  sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
            ) : (
              <TravelImagePlaceholder
                kind={d.visual}
                label={d.title}
                className="aspect-square w-full rounded-xl"
              />
            )}
            <h3 className="mt-4 px-1 text-sm font-semibold">{d.title}</h3>
            <p className="mt-2 px-1 pb-2 text-sm leading-relaxed text-muted">{d.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Experiences() {
  return (
    <section id="experiences" className="container-x landing-section">
      <SectionHead label="Local experiences" title="Immerse yourself in authentic Sri Lanka" text="Choose the experiences that bring your trip to life, from village stays and food trails to wildlife and adventure." />
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        {EXPERIENCES.map((e) => (
          <article key={e.title} className="card p-4 shadow-sm">
            <TravelImagePlaceholder
              kind={e.visual}
              label={e.title}
              className="aspect-[8/7] w-full rounded-xl"
            />
            <h3 className="mt-4 px-1 pb-1 text-sm font-semibold">{e.title}</h3>
          </article>
        ))}
      </div>
    </section>
  );
}
