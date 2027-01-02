import Image from "next/image";
import { useTranslations } from "next-intl";
import Button from "@/components/ui/Button";

export default function Hero() {
  const t = useTranslations("landing.hero");
  const tags = [t("tagVerified"), t("tagBudget"), t("tagHidden")];

  return (
    <section className="container-x grid items-center gap-10 py-16 md:grid-cols-2">
      <div>
        <span className="inline-block rounded-full bg-primary/10 px-3 py-1 text-[11px] font-medium text-primary">{t("eyebrow")}</span>
        <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight md:text-5xl">{t("title")}</h1>
        <p className="mt-4 max-w-md text-sm text-muted md:text-base">{t("description")}</p>
        <div className="mt-6 flex gap-3">
          <Button href="/trips/new" className="text-white">{t("startPlanning")}</Button>
          <Button href="/register?role=vendor" variant="outline">{t("becomeVendor")}</Button>
        </div>
        <ul className="mt-6 flex flex-wrap gap-2 text-[11px]">
          {tags.map((tag) => <li key={tag} className="rounded-full border border-line bg-white px-3 py-1">{tag}</li>)}
        </ul>
      </div>
      <Image src="https://images.unsplash.com/photo-1581515903209-9722c3b21e57?auto=format&fit=crop&w=1200&q=85" alt={t("imageAlt")} width={640} height={520} priority className="h-[320px] w-full rounded-2xl object-cover shadow-lg md:h-[420px]" />
    </section>
  );
}
