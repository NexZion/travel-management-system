import Link from "next/link";
import { FaFacebookF, FaLinkedinIn, FaInstagram, FaYoutube } from "react-icons/fa";
import XploreBrand from "@/components/ui/XploreBrand";

const cols = [
  { title: "Quick links", links: ["Home", "Discover", "Experiences", "Vendors"] },
  { title: "Company", links: ["About", "Contact", "Become a Vendor"] },
];

export default function Footer({ variant = "default" }: { variant?: "default" | "landing" }) {
  const isLanding = variant === "landing";

  return (
    <footer id="contact" className={`border-t border-line bg-white ${isLanding ? "lg:rounded-b-[24px]" : ""}`}>
      <div className={`container-x grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1.6fr] ${isLanding ? "py-12 lg:pt-16 lg:pb-10" : "py-12"}`}>
        <div>
          <p>
            <XploreBrand />
          </p>
          <p className="mt-3 max-w-xs text-sm text-muted">Intelligent Sri Lankan travel planning for travelers who want more discovery, less friction, and better experiences.</p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h3 className="text-sm font-semibold">{c.title}</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              {c.links.map((l) => <li key={l}><Link href="#" className="hover:text-ink">{l}</Link></li>)}
            </ul>
          </div>
        ))}
        <div>
          <h3 className="text-sm font-semibold">Newsletter</h3>
          <p className="mt-3 text-sm text-muted">Get destination ideas, new experiences, and travel tips delivered to your inbox.</p>
          <form className="mt-3 flex gap-2">
            <input type="email" aria-label="Email address" placeholder="Email address" className="field" />
            <button className="h-10 shrink-0 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-dark">Subscribe</button>
          </form>
        </div>
      </div>
      <div className={`container-x flex items-center justify-between border-t border-line py-5 text-xs text-muted ${isLanding ? "lg:mt-10" : ""}`}>
        <p>© {new Date().getFullYear()} Xplore</p>
        <div className="flex gap-4">
          {[FaFacebookF, FaLinkedinIn, FaYoutube, FaInstagram].map((I, i) => <I key={i} size={16} aria-hidden />)}
        </div>
      </div>
    </footer>
  );
}
