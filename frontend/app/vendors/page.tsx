import UserHeader from "@/components/layout/UserHeader";
import UserFooter from "@/components/layout/UserFooter";
import VendorsHero from "@/components/vendors/VendorsHero";
import VendorsDirectory from "@/components/vendors/VendorsDirectory";

export default function VendorsPage() {
  return (
    <div className="min-h-screen bg-bg text-slate-800">
      <UserHeader />

      <main className="container-x py-8 space-y-10">
        <VendorsHero />
        <VendorsDirectory />
        <UserFooter />
      </main>
    </div>
  );
}
