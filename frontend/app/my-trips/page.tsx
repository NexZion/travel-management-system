import AuthGuard from "@/components/auth/AuthGuard";
import UserHeader from "@/components/layout/UserHeader";
import UserFooter from "@/components/layout/UserFooter";
import TripsFilterBar from "@/components/trips/TripsFilterBar";
import PlannedTripCard from "@/components/trips/PlannedTripCard";
import CompletedTrips from "@/components/trips/CompletedTrips";

export default function MyTripsPage() {
  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#F0F8FF] text-slate-800">
        <UserHeader />
        <main className="mx-auto max-w-[1440px] space-y-8 px-4 py-8 sm:px-6 lg:px-8">
          <TripsFilterBar />
          <PlannedTripCard />
          <CompletedTrips />
          <UserFooter />
        </main>
      </div>
    </AuthGuard>
  );
}
