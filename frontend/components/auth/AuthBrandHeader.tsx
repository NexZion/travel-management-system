
import Link from "next/link";
import XploreBrand from "@/components/ui/XploreBrand";

type AuthBrandHeaderProps = {
  title?: string;
  subtitle?: string;
};

export default function AuthBrandHeader({
  title = "Welcome back!",
  subtitle = "Sign in to continue your journey with Xplore.",
}: AuthBrandHeaderProps) {
  return (
    <div className="w-full space-y-6">
      <Link
        href="/"
        aria-label="Xplore home"
        className="inline-flex"
      >
        <XploreBrand />
      </Link>

      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {title}
        </h1>

        <p className="text-sm leading-6 text-slate-500">
          {subtitle}
        </p>
      </div>
    </div>
  );
}
