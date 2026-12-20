"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import Button from "@/components/ui/Button";
import XploreBrand from "@/components/ui/XploreBrand";
import { NAV_LINKS } from "@/lib/constants";

type HeaderProps = {
  variant?: "default" | "landing";
};

export default function Header({ variant = "default" }: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const isLanding = variant === "landing";

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen]);

  return (
    <header className={`sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur ${isLanding ? "lg:rounded-t-[24px]" : ""}`}>
      <div className={`container-x ${isLanding ? "lg:py-6" : ""}`}>
        <div className={`flex h-16 items-center justify-between ${isLanding ? "lg:h-[54px]" : ""}`}>
          <Link href="/" aria-label="Xplore home">
            <XploreBrand />
          </Link>
          <nav aria-label="Main" className="hidden gap-6 text-xs font-medium text-muted md:flex">
            {NAV_LINKS.map((l) => <Link key={l.label} href={l.href} className="hover:text-ink">{l.label}</Link>)}
          </nav>
          <div className="hidden gap-2 md:flex">
            <Button href="/login" variant="outline">Sign In</Button>
            <Button href="/register">Get Started</Button>
          </div>
          <button
            ref={menuButtonRef}
            type="button"
            aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsMobileMenuOpen((isOpen) => !isOpen)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink transition-colors hover:bg-sky-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 md:hidden"
          >
            {isMobileMenuOpen ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
          </button>
        </div>
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className={`${isMobileMenuOpen ? "block" : "hidden"} border-t border-line py-3 md:hidden`}
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="rounded-lg px-3 py-3 text-sm font-medium text-muted transition-colors hover:bg-sky-50 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-line pt-3">
              <Button
                href="/login"
                variant="outline"
                fullWidth
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Sign In
              </Button>
              <Button
                href="/register"
                fullWidth
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Get Started
              </Button>
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}
