import { Sparkles, ShieldCheck, Wallet, CircleCheck, Bot, LineChart, Users, type LucideIcon } from "lucide-react";
import SectionHead from "@/components/ui/SectionHead";
import Button from "@/components/ui/Button";
import TravelImagePlaceholder from "@/components/ui/TravelImagePlaceholder";

type Item = { icon: LucideIcon; title: string; text: string };

const IconCard = ({ icon: Icon, title, text }: Item) => (
  <div className="card landing-detail-card self-start p-7 shadow-sm">
    <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
      <Icon size={20} aria-hidden />
    </span>
    <h3 className="mt-4 text-2xl leading-7 font-semibold">{title}</h3>
    <p className="mt-3 text-base leading-7 text-muted">{text}</p>
  </div>
);

export const IconCards = ({ items }: { items: Item[] }) => (
  <div className="grid gap-7 md:grid-cols-3 lg:max-w-[1207px]">
    {items.map((i) => <IconCard key={i.title} {...i} />)}
  </div>
);

export function WhyXplore() {
  return (
    <section className="container-x landing-section">
      <SectionHead
        label="Why Xplore"
        title="Travel Smarter. Travel Better."
        text="Personalized recommendations, verified vendors, and budget-friendly planning come together in one seamless experience."
        variant="landing"
      />
      <IconCards items={[
        { icon: Sparkles, title: "Personalized Recommendations", text: "Get tailored itinerary ideas that match your interests, pace, and budget from the moment you start planning." },
        { icon: ShieldCheck, title: "Verified Vendors", text: "Book trusted accommodation, guides, transport, and experiences with partners that have been vetted for quality and reliability." },
        { icon: Wallet, title: "Budget-Friendly Planning", text: "Compare options, adjust your budget range, and refine your itinerary without losing the experiences that matter most." },
      ]} />
    </section>
  );
}

export function AICompanion() {
  return (
    <section id="about" className="container-x landing-section grid items-center gap-10 md:grid-cols-2 lg:gap-14">
      <div>
        <p className="text-xs font-semibold text-primary">Meet Your AI Travel Companion</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">Your itinerary, smarter from day one</h2>
        <p className="mt-3 text-sm text-muted">Xplore helps you discover hidden gems, balance budget with quality, and turn vague travel ideas into a practical, bookable plan.</p>
        <ul className="mt-5 space-y-3 text-sm">
          {["Personalized itineraries built around your interests", "Budget-aware recommendations that stay realistic", "Hidden gems and smart suggestions for every route"].map((t) => (
            <li key={t} className="flex items-center gap-2"><CircleCheck size={18} className="text-primary" aria-hidden />{t}</li>
          ))}
        </ul>
        <Button href="/trips/new" className="mt-6">Try AI Trip Planning</Button>
      </div>
      <TravelImagePlaceholder
        kind="planner"
        label="Trip planning"
        className="h-[360px] w-full rounded-2xl shadow-lg md:h-[440px] lg:h-[560px]"
      />
    </section>
  );
}

export function Future() {
  return (
    <section className="container-x landing-section">
      <SectionHead
        label="Future vision"
        title="Building The Future Of Travel"
        text="We're shaping smarter planning tools, more accurate budgeting, and a community that makes every trip feel more personal."
        variant="landing"
      />
      <IconCards items={[
        { icon: Bot, title: "AI Travel Assistant", text: "Smarter itinerary suggestions that learn from your preferences and adapt to every stage of planning." },
        { icon: LineChart, title: "Budget Forecasting", text: "Clearer cost estimates and budget-aware recommendations that help you plan with confidence." },
        { icon: Users, title: "Travel Community", text: "A space for travelers to share tips, discover new routes, and inspire better journeys together." },
      ]} />
    </section>
  );
}
