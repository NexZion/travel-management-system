import { useTranslations } from "next-intl";
import PublicBrowseLayout from "@/components/public-browse/PublicBrowseLayout";
import PublicBrowseState from "@/components/public-browse/PublicBrowseState";

export default function ServicesPage() {
  const t = useTranslations("browse.services");

  return (
    <PublicBrowseLayout>
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-600">
          {t("label")}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          {t("title")}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
          {t("description")}
        </p>
      </div>
      <PublicBrowseState
        title={t("unavailableTitle")}
        description={t("unavailableDescription")}
      />
    </PublicBrowseLayout>
  );
}
