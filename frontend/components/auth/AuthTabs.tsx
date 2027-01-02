
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

export default function AuthTabs() {
  const pathname = usePathname();
  const isLogin = pathname === "/login";
  const t = useTranslations("auth.tabs");

  return (
    <div className="flex w-full items-center gap-6">
      <Link
        href="/login"
        aria-current={isLogin ? "page" : undefined}
        className={[
          "pb-2 text-base font-semibold transition-colors",
          isLogin
            ? "border-b-2 border-sky-500 text-slate-900"
            : "text-slate-400 hover:text-slate-700",
        ].join(" ")}
      >
        {t("signIn")}
      </Link>

      <Link
        href="/register"
        aria-current={!isLogin ? "page" : undefined}
        className={[
          "pb-2 text-base font-semibold transition-colors",
          !isLogin
            ? "border-b-2 border-sky-500 text-slate-900"
            : "text-slate-400 hover:text-slate-700",
        ].join(" ")}
      >
        {t("signUp")}
      </Link>
    </div>
  );
}
