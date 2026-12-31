import AuthBrandPanel from "@/components/auth/AuthBrandPanel";
import AuthBrandHeader from "@/components/auth/AuthBrandHeader";
import AuthTabs from "@/components/auth/AuthTabs";
import AuthFormPanel from "@/components/auth/AuthFormPanel";
import RegisterForm from "@/components/auth/RegisterForm";

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen w-full bg-white">
      <AuthBrandPanel
        imageSrc="https://images.unsplash.com/photo-1586861635167-e5223aadc9fe?auto=format&fit=crop&w=1200&q=85"
        imageAlt="Sunny beach and ocean along a tropical Sri Lankan coast"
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
