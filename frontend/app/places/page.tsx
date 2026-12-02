import UserHeader from "@/components/layout/UserHeader";
import UserFooter from "@/components/layout/UserFooter";
import PlacesFilterBar from "@/components/places/PlacesFilterBar";
import PlacesGrid from "@/components/places/PlacesGrid";

export default function PlacesPage() {
  return (
    <div className="min-h-screen bg-bg text-slate-800">
      <UserHeader />

      <main className="container-x py-8 space-y-8">
        <PlacesFilterBar />
        <PlacesGrid />
        <UserFooter />
      </main>
    </div>
  );
}
