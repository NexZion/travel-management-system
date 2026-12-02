import UserHeader from "@/components/layout/UserHeader";
import UserFooter from "@/components/layout/UserFooter";
import TripsListing from "@/components/trips/TripsListing";

export default function TripsPage() {
  return (
    <div className="min-h-screen bg-[#F0F8FF] text-slate-800">
      <UserHeader />
      <TripsListing />
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <UserFooter />
      </div>
    </div>
  );
}
