import Link from "next/link";
import { PageIntro, SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site-config";

export const metadata = { title: "Property tax reduction" };

export default function Page() {
  return (
    <SiteShell>
      <PageIntro
        eyebrow="Reduction"
        title="Lower the value that drives the bill"
        lede="HRTaxAppeal.com looks for an over-assessment, files the appeal, and charges only if the tax bill drops."
      />
      <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-12 text-sm leading-relaxed text-muted sm:px-6">
        <p>Start with the address. The calculator shows a market-value panel and an assessed-value panel, plus the comparables behind them. If the savings are above zero, enrollment takes the same address forward.</p>
        <p>The {siteConfig.programName} keeps the property in the next cycle so you do not have to remember the county's mailing window. Opt out any year from the portal.</p>
        <p>Commercial, residential, and business personal property are separate services because the evidence is different. Cost segregation is a depreciation preview, not an appeal.</p>
        <Link href="/calculator"><Button variant="cta">Open the calculator</Button></Link>
      </div>
    </SiteShell>
  );
}
