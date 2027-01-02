import Image from "next/image";
import { Sparkles, ShieldCheck, Wallet, CircleCheck, Bot, LineChart, Users, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import SectionHead from "@/components/ui/SectionHead";
import Button from "@/components/ui/Button";

type Item = { icon: LucideIcon; title: string; text: string };

const IconCard = ({ icon: Icon, title, text }: Item) => (
  <div className="card p-6 shadow-sm">
    <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary"><Icon size={18} aria-hidden /></span>
    <h3 className="mt-4 font-semibold">{title}</h3>
    <p className="mt-2 text-xs text-muted">{text}</p>
  </div>
);

export const IconCards = ({ items }: { items: Item[] }) => (
  <div className="grid gap-5 md:grid-cols-3">{items.map((i) => <IconCard key={i.title} {...i} />)}</div>
);

export function WhyXplore() {
  const t = useTranslations("landing.why");

  return (
    <section className="container-x section">
      <SectionHead label={t("label")} title={t("title")} text={t("description")} />
      <IconCards items={[
        { icon: Sparkles, title: t("personalizedTitle"), text: t("personalizedText") },
        { icon: ShieldCheck, title: t("vendorsTitle"), text: t("vendorsText") },
        { icon: Wallet, title: t("budgetTitle"), text: t("budgetText") },
      ]} />
    </section>
  );
}

export function AICompanion() {
  const t = useTranslations("landing.companion");
  const points = [t("point1"), t("point2"), t("point3")];

  return (
    <section id="about" className="container-x section grid items-center gap-10 md:grid-cols-2">
      <div>
        <p className="text-xs font-semibold text-primary">{t("eyebrow")}</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">{t("title")}</h2>
        <p className="mt-3 text-sm text-muted">{t("description")}</p>
        <ul className="mt-5 space-y-3 text-sm">
          {points.map((point) => (
            <li key={point} className="flex items-center gap-2"><CircleCheck size={18} className="text-primary" aria-hidden />{point}</li>
          ))}
        </ul>
        <Button href="/trips/new" className="mt-6 text-white">{t("button")}</Button>
      </div>
      <Image src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=85" alt={t("imageAlt")} width={640} height={460} className="h-[320px] w-full rounded-2xl object-cover shadow-lg md:h-[380px]" />
    </section>
  );
}

export function Future() {
  const t = useTranslations("landing.future");

  return (
    <section className="container-x section">
      <SectionHead label={t("label")} title={t("title")} text={t("description")} />
      <IconCards items={[
        { icon: Bot, title: t("assistantTitle"), text: t("assistantText") },
        { icon: LineChart, title: t("budgetTitle"), text: t("budgetText") },
        { icon: Users, title: t("communityTitle"), text: t("communityText") },
      ]} />
    </section>
  );
}
