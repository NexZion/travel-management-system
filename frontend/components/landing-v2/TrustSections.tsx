import Image from "next/image";
import { Building2, MapPin, Bus, Star } from "lucide-react";
import { useTranslations } from "next-intl";
import SectionHead from "@/components/ui/SectionHead";
import Button from "@/components/ui/Button";
import { IconCards } from "./FeatureSections";
import { TESTIMONIALS } from "@/lib/constants";

export function Partners() {
  const t = useTranslations("landing.partners");

  return (
    <section id="vendors" className="container-x section">
      <SectionHead label={t("label")} title={t("title")} text={t("description")} />
      <IconCards items={[
        { icon: Building2, title: t("accommodationTitle"), text: t("accommodationText") },
        { icon: MapPin, title: t("guidesTitle"), text: t("guidesText") },
        { icon: Bus, title: t("transportTitle"), text: t("transportText") },
      ]} />
      <div className="card mt-6 flex flex-col items-start justify-between gap-4 p-6 shadow-sm sm:flex-row sm:items-center">
        <div>
          <h3 className="font-semibold">{t("becomeVendor")}</h3>
          <p className="mt-1 text-xs text-muted">{t("vendorDescription")}</p>
        </div>
        <Button href="/register?role=vendor" className="text-white">{t("apply")}</Button>
      </div>
    </section>
  );
}

export function HowItWorks() {
  const t = useTranslations("landing.howItWorks");
  const steps = [
    [t("step1Title"), t("step1Text")],
    [t("step2Title"), t("step2Text")],
    [t("step3Title"), t("step3Text")],
    [t("step4Title"), t("step4Text")],
  ];

  return (
    <section className="container-x section">
      <SectionHead label={t("label")} title={t("title")} text={t("description")} />
      <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(([title, description], i) => (
          <li key={title} className="card p-6 shadow-sm">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-primary text-xs font-bold text-white">{i + 1}</span>
            <h3 className="mt-4 font-semibold">{title}</h3>
            <p className="mt-2 text-xs text-muted">{description}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Testimonials() {
  const t = useTranslations("landing.testimonials");
  const quoteKeys = ["quote1", "quote2", "quote3"] as const;
  const travelerKeys = ["traveler1", "traveler2", "traveler3"] as const;

  return (
    <section className="container-x section">
      <SectionHead label={t("label")} title={t("title")} />
      <div className="grid gap-5 md:grid-cols-3">
        {TESTIMONIALS.map((testimonial, index) => (
          <figure key={testimonial.name} className="card p-6 shadow-sm">
            <blockquote className="text-sm font-medium">“{t(quoteKeys[index])}”</blockquote>
            <figcaption className="mt-4 flex items-center gap-3 text-xs">
              <Image src={testimonial.img} alt="" width={32} height={32} className="h-8 w-8 rounded-full object-cover" />
              <span>
                <span className="block font-semibold">{t(travelerKeys[index])}</span>
                <span className="flex items-center gap-0.5 text-muted">{t("rating", { rating: "5.0" })} {Array.from({ length: 5 }).map((_, i) => <Star key={i} size={10} className="fill-primary text-primary" aria-hidden />)}</span>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export function Stats() {
  const t = useTranslations("landing.stats");
  const stats = [
    ["10,000+", t("trips")],
    ["500+", t("vendors")],
    ["AI", t("assistant")],
    [t("budget"), t("forecasting")],
  ];

  return (
    <section className="container-x pb-8">
      <dl className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        {stats.map(([n, l]) => (
          <div key={l} className="card flex flex-col-reverse p-6 shadow-sm">
            <dt className="text-xs text-muted">{l}</dt>
            <dd className="text-3xl font-bold">{n}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
