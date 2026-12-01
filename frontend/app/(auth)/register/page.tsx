import AuthBrandHeader from "@/components/auth/AuthBrandHeader";
import AuthBrandPanel from "@/components/auth/AuthBrandPanel";
import AuthFormPanel from "@/components/auth/AuthFormPanel";
import AuthTabs from "@/components/auth/AuthTabs";
import RegisterForm from "@/components/auth/RegisterForm";

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen w-full bg-white">
      <AuthBrandPanel
        title="Make room for more adventures."
        description="Create your Xplore profile and start shaping memorable journeys across Sri Lanka."
      />

      <AuthFormPanel>
        <div className="space-y-7">
          <AuthBrandHeader
            title="Create your account"
            subtitle="Join Xplore and start planning your next journey."
          />

          <AuthTabs />

          <RegisterForm />

          <p className="text-center text-xs leading-5 text-slate-400">
            Creating an account is a demo only; registration is not connected.
          </p>
        </div>
      </AuthFormPanel>
    </main>
  );
}
