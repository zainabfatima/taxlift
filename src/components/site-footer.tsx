import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
import { Button } from "@/components/ui/button";

const columns = [
  {
    title: "Start",
    links: [
      { label: "Calculator", href: "/calculator" },
      { label: "Enroll", href: "/enrollment" },
      { label: "Pricing", href: "/pricing" },
      { label: "Client portal", href: "/portal" },
    ],
  },
  {
    title: "Services",
    links: [
      { label: "Residential", href: "/services/residential" },
      { label: "Commercial", href: "/services/commercial" },
      { label: "Business personal property", href: "/services/bpp" },
      { label: "Cost segregation", href: "/services/cost-segregation" },
    ],
  },
  {
    title: "Learn",
    links: [
      { label: "How it works", href: "/how-it-works" },
      { label: "Appeal guide", href: "/guide" },
      { label: "Coverage", href: "/states" },
      { label: "FAQs", href: "/faqs" },
      { label: "Blog", href: "/blog" },
    ],
  },
];

export function SiteFooter() {
  return (
    <>
      <footer className="no-print mt-auto border-t border-border bg-primary text-white">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.2fr_2fr] lg:px-10">
          <div>
            <p className="font-heading text-2xl font-bold">{siteConfig.companyName}</p>
            <p className="mt-3 max-w-sm text-sm text-white/75">{siteConfig.tagline}</p>
            <div className="mt-5 space-y-1 text-sm text-white/85">
              <p>
                Toll-free:{" "}
                <a className="underline-offset-2 hover:underline" href={`tel:${siteConfig.contact.tollFreePhone}`}>
                  {siteConfig.contact.tollFreePhone}
                </a>
              </p>
              <p>
                Atlanta:{" "}
                <a className="underline-offset-2 hover:underline" href={`tel:${siteConfig.contact.localPhone}`}>
                  {siteConfig.contact.localPhone}
                </a>
              </p>
              <p>
                Email:{" "}
                <a className="underline-offset-2 hover:underline" href={`mailto:${siteConfig.contact.email}`}>
                  {siteConfig.contact.email}
                </a>
              </p>
              <p className="pt-2 text-white/70">
                {siteConfig.offices[0]?.city}, {siteConfig.offices[0]?.state} — {siteConfig.offices[0]?.addressLine}
              </p>
            </div>
            <div className="mt-4 flex gap-4 text-sm text-white/75">
              <a href={siteConfig.socialLinks.linkedin}>LinkedIn</a>
              <a href={siteConfig.socialLinks.facebook}>Facebook</a>
              <a href={siteConfig.socialLinks.youtube}>YouTube</a>
            </div>
          </div>
          <div className="grid gap-8 sm:grid-cols-3">
            {columns.map((column) => (
              <div key={column.title}>
                <p className="text-sm font-semibold uppercase tracking-wide text-white/60">{column.title}</p>
                <ul className="mt-3 space-y-2 text-sm">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="text-white/85 hover:text-white">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-4 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
            <p>© {siteConfig.appealYears.current} {siteConfig.companyName}. All rights reserved.</p>
            <div className="flex gap-4">
              <Link href="/privacy">Privacy</Link>
              <Link href="/terms">Terms</Link>
              <Link href="/disclaimer">Disclaimer</Link>
              <Link href="/states">Browse by state</Link>
            </div>
          </div>
        </div>
      </footer>

      <div className="no-print fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-border bg-white p-3 shadow-[0_-8px_24px_rgba(15,42,68,0.06)] sm:hidden">
        <Link href="/calculator" className="flex-1">
          <Button variant="cta" className="w-full">
            Check my savings
          </Button>
        </Link>
        <a
          href={`tel:${siteConfig.contact.tollFreePhone}`}
          className="inline-flex h-10 items-center rounded-lg border border-border px-3 text-sm font-semibold text-primary"
        >
          Call
        </a>
      </div>
    </>
  );
}
