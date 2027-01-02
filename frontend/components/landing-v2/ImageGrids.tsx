import Image from "next/image";
import { useTranslations } from "next-intl";
import SectionHead from "@/components/ui/SectionHead";
import { DESTINATIONS, EXPERIENCES } from "@/lib/constants";

export function Destinations() {
  const t = useTranslations("landing.destinations");
  const destinationKeys = ["mountains", "beaches", "wildlife", "heritage"] as const;
  const textKeys = ["mountainsText", "beachesText", "wildlifeText", "heritageText"] as const;

  return (
    <section id="destinations" className="container-x section">
      <SectionHead label={t("label")} title={t("title")} text={t("description")} />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {DESTINATIONS.map((d, index) => {
          const title = t(destinationKeys[index]);
          return (
          <article key={d.title} className="card p-3 shadow-sm">
            <Image src={d.img} alt={title} width={300} height={200} className="h-36 w-full rounded-xl object-cover" />
            <h3 className="mt-3 px-1 text-sm font-semibold">{title}</h3>
            <p className="mt-1 px-1 pb-2 text-xs text-muted">{t(textKeys[index])}</p>
          </article>
          );
        })}
      </div>
    </section>
  );
}

export function Experiences() {
  const t = useTranslations("landing.experiences");
  const experienceKeys = ["village", "food", "safari", "camping", "waterfalls", "culture", "hiking", "photography"] as const;

  return (
    <section id="experiences" className="container-x section">
      <SectionHead label={t("label")} title={t("title")} text={t("description")} />
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        {EXPERIENCES.map((e, index) => (
          <article key={e.title} className="card p-3 shadow-sm">
            <Image src={e.img} alt={t(experienceKeys[index])} width={260} height={180} className="h-32 w-full rounded-xl object-cover" />
            <h3 className="mt-3 px-1 pb-1 text-sm font-semibold">{t(experienceKeys[index])}</h3>
          </article>
        ))}
      </div>
    </section>
  );
}
