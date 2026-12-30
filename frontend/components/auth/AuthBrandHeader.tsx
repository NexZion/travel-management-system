
import Link from "next/link";

type AuthBrandHeaderProps = {
  title?: string;
  subtitle?: string;
};

export default function AuthBrandHeader({
  title,
  subtitle,
}: AuthBrandHeaderProps) {
  return (
    <div className="w-full space-y-6">
      <Link
        href="/"
        aria-label="Xplore home"
        className="inline-flex items-center gap-2.5"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500 text-sm font-bold text-white shadow-sm">
          X
        </span>

        <span className="text-xl font-bold tracking-tight text-slate-900">
          Xplore
        </span>
      </Link>

      {(title || subtitle) && (
        <div className="space-y-2">
          {title && (
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {title}
            </h1>
          )}

          {subtitle && (
            <p className="text-sm leading-6 text-slate-500">{subtitle}</p>
          )}
        </div>
      )}
    </div>
  );
}
