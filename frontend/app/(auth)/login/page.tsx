
import AuthBrandPanel from "@/components/auth/AuthBrandPanel";
import AuthBrandHeader from "@/components/auth/AuthBrandHeader";
import AuthTabs from "@/components/auth/AuthTabs";
import AuthFormPanel from "@/components/auth/AuthFormPanel";
import LoginForm from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen w-full bg-white">
      <AuthBrandPanel />

      <AuthFormPanel>
        <div className="space-y-8">
          <AuthBrandHeader />

          <AuthTabs />

          <LoginForm />
        </div>
      </AuthFormPanel>
    </main>
  );
}
