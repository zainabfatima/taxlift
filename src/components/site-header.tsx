"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, Phone, X } from "lucide-react";
import { mainNav } from "@/lib/content";
import { siteConfig } from "@/lib/site-config";
import { Button } from "@/components/ui/button";

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState<string | null>(null);

  useEffect(() => {
    setOpen(false);
    setSection(null);
  }, [pathname]);

  return (
    <div className="no-print sticky top-0 z-50">
      <div className="bg-primary text-white">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-2 text-xs sm:px-6 sm:text-sm lg:px-10">
          <div className="flex items-center gap-3 sm:gap-4">
            <Link href="/blog" className="hover:text-white/80">
              Blog
            </Link>
            <Link href="/faqs" className="hover:text-white/80">
              FAQs
            </Link>
            <Link href="/enrollment" className="font-semibold text-accent hover:text-white">
              Sign up
            </Link>
            <Link href="/portal" className="hover:text-white/80">
              Client login
            </Link>
          </div>
          <a href={`tel:${siteConfig.contact.tollFreePhone}`} className="inline-flex items-center gap-1.5 font-semibold">
            <Phone className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{siteConfig.contact.tollFreePhone}</span>
            <span className="sm:hidden">Call</span>
          </a>
        </div>
      </div>

      <header className="border-b border-border bg-white/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-10">
          <Link href="/" className="font-heading text-xl font-bold tracking-tight text-primary sm:text-2xl">
            {siteConfig.companyName}
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {mainNav.map((item) => (
              <div key={item.label} className="group relative">
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-primary/80 hover:bg-background hover:text-primary"
                >
                  {item.label}
                  <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                </Link>
                <div className="invisible absolute left-0 top-full z-50 hidden min-w-60 pt-2 group-hover:visible group-hover:block group-focus-within:visible group-focus-within:block">
                  <div className="rounded-xl border border-border bg-white p-2 shadow-lg">
                    {item.items?.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        className="block rounded-lg px-3 py-2 text-sm text-primary hover:bg-background"
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link href="/calculator" className="hidden sm:block">
              <Button variant="cta" size="sm">
                Check savings
              </Button>
            </Link>
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-primary lg:hidden"
              aria-expanded={open}
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {open ? (
          <div className="max-h-[70vh] overflow-y-auto border-t border-border bg-white px-4 py-3 lg:hidden">
            {mainNav.map((item) => (
              <div key={item.label} className="border-b border-border/70 py-2">
                <button
                  type="button"
                  className="flex w-full items-center justify-between py-2 text-left text-sm font-semibold text-primary"
                  onClick={() => setSection((current) => (current === item.label ? null : item.label))}
                >
                  {item.label}
                  <ChevronDown className={`h-4 w-4 transition ${section === item.label ? "rotate-180" : ""}`} />
                </button>
                {section === item.label ? (
                  <div className="grid pb-2">
                    {item.items?.map((child) => (
                      <Link key={child.href} href={child.href} className="rounded-lg px-2 py-2 text-sm text-primary/80">
                        {child.label}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
            <Link href="/enrollment" className="mt-3 block">
              <Button variant="cta" className="w-full">
                Sign up to appeal
              </Button>
            </Link>
          </div>
        ) : null}
      </header>
    </div>
  );
}
