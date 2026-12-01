import {
  Binoculars,
  Camera,
  Droplets,
  Footprints,
  House,
  Landmark,
  Map,
  Mountain,
  TentTree,
  Utensils,
  Waves,
  type LucideIcon,
} from "lucide-react";
import type { TravelVisual } from "@/types/landing";

const visuals: Record<
  TravelVisual,
  { icon: LucideIcon; background: string; foreground: string }
> = {
  mountains: {
    icon: Mountain,
    background: "from-emerald-100 via-sky-100 to-slate-100",
    foreground: "text-emerald-700",
  },
  beaches: {
    icon: Waves,
    background: "from-amber-100 via-cyan-100 to-sky-100",
    foreground: "text-cyan-700",
  },
  wildlife: {
    icon: Binoculars,
    background: "from-lime-100 via-emerald-100 to-sky-100",
    foreground: "text-emerald-700",
  },
  heritage: {
    icon: Landmark,
    background: "from-orange-100 via-amber-100 to-rose-100",
    foreground: "text-amber-800",
  },
  village: {
    icon: House,
    background: "from-amber-100 via-lime-100 to-emerald-100",
    foreground: "text-emerald-700",
  },
  food: {
    icon: Utensils,
    background: "from-orange-100 via-amber-100 to-rose-100",
    foreground: "text-orange-700",
  },
  safari: {
    icon: Binoculars,
    background: "from-lime-100 via-emerald-100 to-amber-100",
    foreground: "text-emerald-700",
  },
  camping: {
    icon: TentTree,
    background: "from-indigo-100 via-sky-100 to-emerald-100",
    foreground: "text-indigo-700",
  },
  waterfall: {
    icon: Droplets,
    background: "from-cyan-100 via-sky-100 to-emerald-100",
    foreground: "text-sky-700",
  },
  cultural: {
    icon: Landmark,
    background: "from-rose-100 via-amber-100 to-orange-100",
    foreground: "text-rose-800",
  },
  hiking: {
    icon: Footprints,
    background: "from-emerald-100 via-lime-100 to-sky-100",
    foreground: "text-emerald-700",
  },
  photography: {
    icon: Camera,
    background: "from-violet-100 via-sky-100 to-rose-100",
    foreground: "text-violet-700",
  },
  planner: {
    icon: Map,
    background: "from-sky-100 via-cyan-100 to-emerald-100",
    foreground: "text-sky-700",
  },
};

type TravelImagePlaceholderProps = {
  kind: TravelVisual;
  label: string;
  className?: string;
};

export default function TravelImagePlaceholder({
  kind,
  label,
  className = "",
}: TravelImagePlaceholderProps) {
  const { icon: Icon, background, foreground } = visuals[kind];

  return (
    <div
      role="img"
      aria-label={`${label} illustration`}
      className={`relative isolate flex items-center justify-center overflow-hidden bg-gradient-to-br ${background} ${className}`}
    >
      <span
        aria-hidden="true"
        className="absolute -right-8 -top-10 h-28 w-28 rounded-full bg-white/35"
      />
      <span
        aria-hidden="true"
        className="absolute -bottom-12 -left-8 h-28 w-28 rounded-full bg-white/35"
      />
      <span
        aria-hidden="true"
        className="relative grid h-14 w-14 place-items-center rounded-full bg-white/65 shadow-sm ring-1 ring-white/80"
      >
        <Icon size={28} strokeWidth={1.7} className={foreground} />
      </span>
    </div>
  );
}
