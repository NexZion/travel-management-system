
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type AuthTabsProps = {
  variant?: "pill" | "underline";
};

export default function AuthTabs({ variant = "pill" }: AuthTabsProps) {
  const pathname = usePathname();
  const isLogin = pathname === "/login";

  if (variant === "underline") {
    return (
      <nav aria-label="Authentication" className="inline-flex items-center gap-6">
        <Link
          href="/login"
          aria-current={isLogin ? "page" : undefined}
          className={[
            "inline-flex min-h-9 items-center border-b-2 pb-1 text-sm transition-colors",
            isLogin
              ? "border-sky-500 font-semibold text-slate-900"
              : "border-transparent font-medium text-slate-400 hover:text-slate-700",
          ].join(" ")}
        >
          Sign In
        </Link>
        <Link
          href="/register"
          aria-current={!isLogin ? "page" : undefined}
          className={[
            "inline-flex min-h-9 items-center border-b-2 pb-1 text-sm transition-colors",
            !isLogin
              ? "border-sky-500 font-semibold text-slate-900"
              : "border-transparent font-medium text-slate-400 hover:text-slate-700",
          ].join(" ")}
        >
          Sign Up
        </Link>
      </nav>
    );
  }

  return (
    <div className="grid w-full grid-cols-2 rounded-xl bg-slate-100 p-1">
      <Link
        href="/login"
        aria-current={isLogin ? "page" : undefined}
        className={[
          "flex min-h-10 items-center justify-center rounded-lg",
          "text-sm font-semibold transition-colors",
          isLogin
            ? "bg-white text-slate-900 shadow-sm"
            : "text-slate-500 hover:text-slate-800",
        ].join(" ")}
      >
        Sign In
      </Link>

      <Link
        href="/register"
        aria-current={!isLogin ? "page" : undefined}
        className={[
          "flex min-h-10 items-center justify-center rounded-lg",
          "text-sm font-semibold transition-colors",
          !isLogin
            ? "bg-white text-slate-900 shadow-sm"
            : "text-slate-500 hover:text-slate-800",
        ].join(" ")}
      >
        Sign Up
      </Link>
    </div>
  );
}
