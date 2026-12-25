"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const navigation = [
  { label: "Overview", href: "/vendor" },
  { label: "Registration", href: "/vendor/register" },
  { label: "Verification", href: "/vendor/verification" },
  { label: "Listings", href: "/vendor/listings" },
];

export default function VendorShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[#F0F8FF] text-slate-800">
      <header className="sticky top-0 z-40 border-b border-sky-100 bg-white/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex min-h-20 max-w-[1440px] items-center justify-between gap-5 px-4 sm:px-6 lg:px-8">
          <Link href="/vendor" className="flex shrink-0 items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-sky-600 text-xl font-extrabold text-white">
              X
            </span>
            <span>
              <span className="block text-lg font-extrabold leading-tight text-slate-900">
                Xplore
              </span>
              <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-sky-700">
                Partner workspace
              </span>
            </span>
          </Link>

          <nav
            aria-label="Vendor navigation"
            className="flex min-w-0 items-center gap-1 overflow-x-auto"
          >
            {navigation.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/vendor" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`shrink-0 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                    active
                      ? "bg-sky-50 text-sky-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-sky-700"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <Link
            href="/dashboard"
            className="hidden shrink-0 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 sm:inline-flex"
          >
            Traveler view
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-[1440px] space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
