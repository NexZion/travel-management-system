import AuthGuard from "@/components/auth/AuthGuard";
import UserHeader from "@/components/layout/UserHeader";
import UserFooter from "@/components/layout/UserFooter";
import TripForm from "@/components/trips/TripForm";

export default function NewTripPage() {
  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#F0F8FF] text-slate-800">
        <UserHeader />
        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          <TripForm mode="create" />
          <UserFooter />
        </main>
      </div>
    </AuthGuard>
  );
}
