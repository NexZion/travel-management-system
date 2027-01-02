"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { setLocalePreference } from "@/app/actions/locale";
import { isAppLocale } from "@/i18n/locales";

export default function LanguageSwitcher() {
  const locale = useLocale();
  const t = useTranslations("language");
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState(false);

  function handleChange(value: string) {
    if (!isAppLocale(value)) {
      return;
    }

    setError(false);
    startTransition(async () => {
      try {
        await setLocalePreference(value);
        router.refresh();
      } catch {
        setError(true);
      }
    });
  }

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="language-switcher" className="sr-only">
        {t("label")}
      </label>
      <select
        id="language-switcher"
        value={locale}
        disabled={isPending}
        onChange={(event) => handleChange(event.currentTarget.value)}
        className="min-h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 disabled:opacity-60"
      >
        <option value="en">{t("english")}</option>
        <option value="si">{t("sinhala")}</option>
        <option value="ta">{t("tamil")}</option>
      </select>
      {isPending && (
        <span role="status" className="sr-only">
          {t("updating")}
        </span>
      )}
      {error && (
        <span role="alert" className="text-xs text-red-600">
          {t("error")}
        </span>
      )}
    </div>
  );
}
