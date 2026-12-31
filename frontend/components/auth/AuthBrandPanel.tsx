
import Image from "next/image";

type AuthBrandPanelProps = {
  title?: string;
  description?: string;
  imageSrc?: string;
  imageAlt?: string;
};

export default function AuthBrandPanel({
  title = "Your Intelligent Journey Starts Here.",
  description = "Experience Sri Lanka through the lens of AI-curated, hyper-personalized travel.",
  imageSrc = "https://images.unsplash.com/photo-1580910531902-1112518b26ea?auto=format&fit=crop&w=1200&q=85",
  imageAlt = "Coconut Tree Hill and turquoise coastline in Mirissa, Sri Lanka",
}: AuthBrandPanelProps) {
  return (
    <section className="relative hidden min-h-screen overflow-hidden bg-slate-900 lg:flex lg:w-1/2">
      <Image
        src={imageSrc}
        alt={imageAlt}
        fill
        priority
        sizes="50vw"
        className="object-cover"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/10" />

      <div className="pointer-events-none absolute inset-x-0 bottom-10 z-10 px-8 xl:px-12">
        <div className="max-w-sm rounded-2xl bg-white/90 p-6 text-slate-900 shadow-lg backdrop-blur-md xl:p-7">
          <h2 className="text-2xl font-bold leading-snug tracking-tight text-slate-900 xl:text-[26px]">
            {title}
          </h2>

          <p className="mt-3 text-xs leading-relaxed text-slate-600 xl:text-sm">
            {description}
          </p>
        </div>
      </div>
    </section>
  );
}
