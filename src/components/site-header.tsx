import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
import { Button } from "@/components/ui/button";

type SiteHeaderProps = {
  tone?: "light" | "dark";
};

export function SiteHeader({ tone = "light" }: SiteHeaderProps) {
  const light = tone === "light";

  return (
    <header
      className={`relative z-20 flex items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-10 ${
        light ? "text-primary" : "text-white"
      }`}
    >
      <Link href="/" className="font-heading text-xl font-bold tracking-tight sm:text-2xl">
        {siteConfig.companyName}
      </Link>
      <nav className="flex items-center gap-2 sm:gap-3">
        <Link
          href="/calculator"
          className={`hidden text-sm font-medium sm:inline ${
            light ? "text-primary/70 hover:text-primary" : "text-white/80 hover:text-white"
          }`}
        >
          Estimate
        </Link>
        <Link href="/calculator">
          <Button variant="cta" size="sm">
            Check savings
          </Button>
        </Link>
      </nav>
    </header>
  );
}
