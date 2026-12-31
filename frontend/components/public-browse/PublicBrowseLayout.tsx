import Link from "next/link";

export default function PublicBrowseLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-screen bg-[#F0F8FF] text-slate-800">
      <header className="border-b border-sky-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="text-xl font-extrabold tracking-tight text-slate-900"
          >
            Xplore
          </Link>
          <nav
            aria-label="Public navigation"
            className="flex items-center gap-4 text-sm font-semibold sm:gap-6"
          >
            <Link href="/trips" className="text-sky-700 hover:text-sky-900">
              Trips
            </Link>
            <Link
              href="/services"
              className="text-slate-600 hover:text-sky-700"
            >
              Services
            </Link>
            <Link
              href="/login"
              className="rounded-lg bg-sky-600 px-3 py-2 text-white hover:bg-sky-700"
            >
              Sign in
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {children}
      </main>
      <footer className="border-t border-sky-100 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 text-xs text-slate-500 sm:px-6 lg:px-8">
          © 2026 Xplore · Made for your kind of journey.
        </div>
      </footer>
    </div>
  );
}
