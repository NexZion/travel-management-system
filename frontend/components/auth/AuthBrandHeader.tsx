
import Link from "next/link";
import { useTranslations } from "next-intl";
import LanguageSwitcher from "@/components/i18n/LanguageSwitcher";

type AuthBrandHeaderProps = {
  title?: string;
  subtitle?: string;
};

export default function AuthBrandHeader({
  title,
  subtitle,
}: AuthBrandHeaderProps) {
  const t = useTranslations("auth.tabs");

  return (
    <div className="w-full space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/"
          aria-label={t("home")}
          className="inline-flex items-center gap-2.5"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500 text-sm font-bold text-white shadow-sm">
            X
          </span>

          <span className="text-xl font-bold tracking-tight text-slate-900">
            Xplore
          </span>
        </Link>
        <LanguageSwitcher />
      </div>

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
