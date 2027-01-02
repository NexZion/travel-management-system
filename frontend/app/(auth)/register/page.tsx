import { getTranslations } from "next-intl/server";
import AuthBrandPanel from "@/components/auth/AuthBrandPanel";
import AuthBrandHeader from "@/components/auth/AuthBrandHeader";
import AuthTabs from "@/components/auth/AuthTabs";
import AuthFormPanel from "@/components/auth/AuthFormPanel";
import RegisterForm from "@/components/auth/RegisterForm";

export default async function RegisterPage() {
  const t = await getTranslations("auth.brand");

  return (
    <main className="flex min-h-screen w-full bg-white">
      <AuthBrandPanel
        imageSrc="/images/auth-ella-bridge.jpg"
        imageAlt={t("registerAlt")}
        title={t("registerTitle")}
        description={t("registerDescription")}
      />

      <AuthFormPanel>
        <div className="space-y-8">
          <AuthBrandHeader />

          <AuthTabs />

          <RegisterForm />
        </div>
      </AuthFormPanel>
    </main>
  );
}
