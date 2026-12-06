import AuthBrandPanel from "@/components/auth/AuthBrandPanel";
import AuthBrandHeader from "@/components/auth/AuthBrandHeader";
import AuthTabs from "@/components/auth/AuthTabs";
import AuthFormPanel from "@/components/auth/AuthFormPanel";
import RegisterForm from "@/components/auth/RegisterForm";

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen w-full bg-white">
      <AuthBrandPanel
        imageSrc="/images/auth-ella-bridge.jpg"
        imageAlt="Nine Arch Bridge in Ella, Sri Lanka surrounded by lush green forest"
        title="Plan Smarter. Explore Deeper."
        description="Join Xplore to craft personalized Sri Lankan itineraries, discover hidden gems, and travel effortlessly."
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
