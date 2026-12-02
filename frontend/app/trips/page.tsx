import UserHeader from "@/components/layout/UserHeader";
import UserFooter from "@/components/layout/UserFooter";
import TripsListing from "@/components/trips/TripsListing";

export default function TripsPage() {
  return (
    <div className="min-h-screen bg-bg text-slate-800">
      <UserHeader />
      <TripsListing />
      <div className="container-x">
        <UserFooter />
      </div>
    </div>
  );
}
