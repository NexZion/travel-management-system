import AuthGuard from "@/components/auth/AuthGuard";
import VendorShell from "@/components/vendors/VendorShell";

export default function VendorLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AuthGuard>
      <VendorShell>{children}</VendorShell>
    </AuthGuard>
  );
}
