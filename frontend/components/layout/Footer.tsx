import Link from "next/link";
import { useTranslations } from "next-intl";
import { FaFacebookF, FaLinkedinIn, FaInstagram, FaYoutube } from "react-icons/fa";
import LanguageSwitcher from "@/components/i18n/LanguageSwitcher";

export default function Footer() {
  const t = useTranslations("footer");
  const cols = [
    { title: t("quickLinks"), links: ["home", "discover", "experiences", "vendors"] },
    { title: t("company"), links: ["about", "contact", "becomeVendor"] },
  ];

  return (
    <footer id="contact" className="border-t border-line bg-white">
      <div className="container-x grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr_1.6fr]">
        <div>
          <p className="flex items-center gap-2 text-lg font-bold"><span aria-hidden className="grid h-7 w-7 place-items-center rounded-lg bg-primary text-xs font-extrabold text-white">X</span> Xplore</p>
          <p className="mt-3 max-w-xs text-sm text-muted">{t("description")}</p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h3 className="text-sm font-semibold">{c.title}</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              {c.links.map((l) => <li key={l}><Link href="#" className="hover:text-ink">{t(l)}</Link></li>)}
            </ul>
          </div>
        ))}
        <div>
          <h3 className="text-sm font-semibold">{t("newsletter")}</h3>
          <p className="mt-3 text-sm text-muted">{t("newsletterDescription")}</p>
          <form className="mt-3 flex gap-2">
            <input type="email" aria-label={t("emailAddress")} placeholder={t("emailAddress")} className="field" />
            <button className="h-10 shrink-0 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-dark">{t("subscribe")}</button>
          </form>
        </div>
      </div>
      <div className="container-x flex items-center justify-between border-t border-line py-5 text-xs text-muted">
        <p>© {new Date().getFullYear()} Xplore</p>
        <div className="flex items-center gap-4">
          <LanguageSwitcher />
          {[FaFacebookF, FaLinkedinIn, FaYoutube, FaInstagram].map((I, i) => <I key={i} size={16} aria-hidden />)}
        </div>
      </div>
    </footer>
  );
}
