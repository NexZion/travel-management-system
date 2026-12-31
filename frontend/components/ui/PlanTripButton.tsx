"use client";

import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";

interface PlanTripButtonProps {
  label?: string;
  href?: string;
  onClick?: () => void;
  className?: string;
}

export default function PlanTripButton({
  label = "Plan new trip",
  href = "/app/trips/new",
  onClick,
  className = "",
}: PlanTripButtonProps) {
  const router = useRouter();

  function handleClick() {
    if (onClick) {
      onClick();
    } else if (href) {
      router.push(href);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`h-10 px-4.5 bg-sky-500 hover:bg-sky-600 active:scale-[0.98] rounded-2xl shadow-xs hover:shadow-sm transition-all duration-200 cursor-pointer flex items-center gap-2 whitespace-nowrap ${className}`}
    >
      <Sparkles className="w-3.5 h-3.5 stroke-[2.2] text-white shrink-0" />
      <span className="text-xs font-bold text-white tracking-wide">
        {label}
      </span>
    </button>
  );
}
