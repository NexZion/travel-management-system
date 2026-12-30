import AuthGuard from "@/components/auth/AuthGuard";
import UserFooter from "@/components/layout/UserFooter";
import UserHeader from "@/components/layout/UserHeader";
import VendorVerificationAdmin from "@/components/vendors/VendorVerificationAdmin";

export default function VendorVerificationPage() {
  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#F0F8FF] text-slate-800">
        <UserHeader />
        <main className="mx-auto max-w-[1440px] space-y-8 px-4 py-8 sm:px-6 lg:px-8">
          <VendorVerificationAdmin />
          <UserFooter />
        </main>
      </div>
    </AuthGuard>
  );
}
