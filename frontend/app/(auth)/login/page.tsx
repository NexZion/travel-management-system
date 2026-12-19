
import Link from "next/link";
import AuthTabs from "@/components/auth/AuthTabs";
import AuthFormPanel from "@/components/auth/AuthFormPanel";
import LoginBrandPanel from "@/components/auth/LoginBrandPanel";
import LoginForm from "@/components/auth/LoginForm";
import XploreBrand from "@/components/ui/XploreBrand";

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1440px] overflow-hidden bg-bg lg:rounded-[24px]">
      <LoginBrandPanel />

      <AuthFormPanel layout="login">
        <div className="w-full">
          <Link href="/" aria-label="Xplore home" className="inline-flex">
            <XploreBrand size="large" />
          </Link>

          <div className="mt-[118px] space-y-10">
            <AuthTabs variant="underline" />
            <LoginForm />
          </div>
        </div>
      </AuthFormPanel>
    </main>
  );
}
