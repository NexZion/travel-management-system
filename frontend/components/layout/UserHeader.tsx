"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, LogOut, User as UserIcon } from "lucide-react";

interface StoredUser {
  full_name?: string;
  avatar?: string | null;
}

export default function UserHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<StoredUser | null>(null);

  useEffect(() => {
    function syncUser() {
      try {
        const raw = localStorage.getItem("user");
        setUser(raw ? JSON.parse(raw) : null);
      } catch {
        setUser(null);
      }
    }
    syncUser();
    window.addEventListener("xplore-user-updated", syncUser);
    return () => window.removeEventListener("xplore-user-updated", syncUser);
  }, []);

  function handleLogout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
    router.replace("/login");
  }

  const navLinks = [
    { label: "Dashboard", href: "/app" },
    { label: "Trips", href: "/trips" },
    { label: "Places", href: "/places" },
    { label: "Vendors", href: "/vendors" },
    { label: "Profile", href: "/app/profile" },
  ];

  const displayName = user?.full_name || "Traveler";

  return (
    <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-sky-100 shadow-xs">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/app" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500 flex items-center justify-center text-white font-bold text-xl shadow-sm">
              X
            </div>
            <span className="text-2xl font-bold tracking-tight text-slate-800">
              Xplore
            </span>
          </Link>

          {/* Dynamic Navigation Links */}
          <nav className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => {
              const isActive =
                pathname === link.href ||
                (link.href === "/app" && pathname === "/dashboard");

              return (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`text-sm transition-colors relative pb-1 ${
                    isActive
                      ? "text-sky-600 font-bold border-b-2 border-sky-500"
                      : "text-slate-600 hover:text-sky-600 font-semibold"
                  }`}
                >
                  <span
                    className={
                      isActive
                        ? "font-bold text-sky-600"
                        : "font-semibold text-slate-600 hover:text-sky-600"
                    }
                  >
                    {link.label}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* User Profile & Actions */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Notification Bell */}
            <button
              type="button"
              aria-label="Notifications"
              className="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition cursor-pointer"
            >
              <Bell className="w-4 h-4 stroke-[2]" />
            </button>

            {/* Profile Avatar & Name -> links to /app/profile */}
            <Link
              href="/app/profile"
              className="flex items-center gap-3 pl-1 rounded-xl hover:bg-sky-50/70 pr-2 py-1 transition"
            >
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={displayName}
                  className="w-10 h-10 rounded-full object-cover border border-sky-200"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-sky-100 border border-sky-200 flex items-center justify-center text-sky-600">
                  <UserIcon className="w-5 h-5" />
                </div>
              )}
              <div className="hidden sm:block text-left">
                <p className="text-sm font-bold text-slate-800 leading-tight">
                  {displayName}
                </p>
                <p className="text-xs font-medium text-slate-400">Explorer</p>
              </div>
            </Link>

            {/* Logout Button */}
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 stroke-[2] text-slate-600" />
              <span className="text-xs font-bold text-slate-600">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
