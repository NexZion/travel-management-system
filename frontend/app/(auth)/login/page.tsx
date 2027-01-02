
import AuthBrandPanel from "@/components/auth/AuthBrandPanel";
import AuthBrandHeader from "@/components/auth/AuthBrandHeader";
import AuthTabs from "@/components/auth/AuthTabs";
import AuthFormPanel from "@/components/auth/AuthFormPanel";
import LoginForm from "@/components/auth/LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ registered?: string }>;
}) {
  const { registered } = await searchParams;
  const t = await getTranslations("auth.brand");

  return (
    <main className="flex min-h-screen w-full bg-white">
      <AuthBrandPanel
        title={t("loginTitle")}
        description={t("loginDescription")}
        imageAlt={t("loginAlt")}
      />

      <AuthFormPanel>
        <div className="space-y-8">
          <AuthBrandHeader />

          <AuthTabs />

          <LoginForm registered={registered === "1"} />
        </div>
      </AuthFormPanel>
    </main>
  );
}
import { getTranslations } from "next-intl/server";
