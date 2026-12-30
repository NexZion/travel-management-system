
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
  imageSrc = "/images/auth-tea-hills.jpg",
  imageAlt = "Lush Sri Lankan tea plantations with a scenic mountain road",
}: AuthBrandPanelProps) {
  return (
    <section className="relative hidden min-h-screen overflow-hidden bg-white lg:flex lg:w-1/2">
      <div className="flex h-full w-full flex-col gap-2">
        {[0, 1, 2].map((index) => (
          <div key={index} className="relative flex-1 overflow-hidden">
            <Image
              src={imageSrc}
              alt={imageAlt}
              fill
              priority={index === 0}
              sizes="50vw"
              className="object-cover"
            />
          </div>
        ))}
      </div>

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
