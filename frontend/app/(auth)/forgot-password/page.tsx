import Link from "next/link";
import AuthBrandHeader from "@/components/auth/AuthBrandHeader";
import AuthBrandPanel from "@/components/auth/AuthBrandPanel";
import AuthFormPanel from "@/components/auth/AuthFormPanel";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";

export default function ForgotPasswordPage() {
  return (
    <main className="flex min-h-screen w-full bg-white">
      <AuthBrandPanel
        title="Every journey can find its way back."
        description="Request a password reset to get back to planning memorable journeys with Xplore."
      />

      <AuthFormPanel>
        <div className="space-y-7">
          <AuthBrandHeader
            title="Forgot your password?"
            subtitle="Enter your email address to continue with a demo reset request."
          />

          <ForgotPasswordForm />

          <div className="flex flex-wrap justify-center gap-x-2 gap-y-1 text-sm">
            <Link
              href="/login"
              className="font-medium text-sky-600 hover:text-sky-700"
            >
              Back to sign in
            </Link>
            <span className="text-slate-400" aria-hidden="true">
              ·
            </span>
            <Link
              href="/register"
              className="font-medium text-sky-600 hover:text-sky-700"
            >
              Create an account
            </Link>
          </div>
        </div>
      </AuthFormPanel>
    </main>
  );
}
