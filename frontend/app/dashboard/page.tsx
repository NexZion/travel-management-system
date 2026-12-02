import UserHeader from "@/components/layout/UserHeader";
import UserFooter from "@/components/layout/UserFooter";
import WelcomeStats from "@/components/dashboard/WelcomeStats";
import FeaturedTrip from "@/components/dashboard/FeaturedTrip";
import TravelBudget from "@/components/dashboard/TravelBudget";
import RecommendedPlaces from "@/components/dashboard/RecommendedPlaces";
import TravelCompanion from "@/components/dashboard/TravelCompanion";

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-bg text-slate-800">
      <UserHeader />

      {/* Main Content Area */}
      <main className="container-x py-8 space-y-8">
        <WelcomeStats />

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <FeaturedTrip />
          </div>
          <div className="lg:col-span-1">
            <TravelBudget />
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <RecommendedPlaces />
          </div>
          <div className="lg:col-span-1">
            <TravelCompanion />
          </div>
        </section>

        <UserFooter />
      </main>
    </div>
  );
}
