import Link from "next/link";
import { useTranslations } from "next-intl";
import LanguageSwitcher from "@/components/i18n/LanguageSwitcher";

export default function UserFooter() {
  const t = useTranslations("footer");

  return (
    <footer className="w-full mt-14 pt-6 pb-10 border-t border-sky-200/80 text-[11px] text-slate-400">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Copyright notice */}
        <p>© {new Date().getFullYear()} Xplore · {t("userCopyright")}</p>

        {/* Links with dot separator */}
        <div className="flex items-center gap-3">
          <Link href="#" className="hover:text-slate-600 transition">
            {t("help")}
          </Link>
          <span className="text-slate-300">·</span>
          <Link href="#" className="hover:text-slate-600 transition">
            {t("preferences")}
          </Link>
          <LanguageSwitcher />
        </div>
      </div>
    </footer>
  );
}
