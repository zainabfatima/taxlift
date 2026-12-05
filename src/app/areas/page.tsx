import Link from "next/link";
import { gaCounties } from "@/lib/content";
import { LeadForm } from "@/components/lead-form";
import { PageIntro, SiteShell } from "@/components/site-shell";

export const metadata = { title: "Areas we serve" };

export default function Page() {
  return (
    <SiteShell>
      <PageIntro eyebrow="Coverage" title="Where appeals are open" lede="Residential and commercial appeals run in Georgia. If your county is not listed, you can still check an address and we will say when the data is only illustrative." />
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:px-10">
        <div>
          <h2 className="font-heading text-2xl font-semibold text-primary">Georgia counties</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {gaCounties.map((county) => (
              <li key={county}>
                <Link href="/states/ga" className="inline-block rounded-full bg-white px-3 py-1 text-sm text-primary">{county}</Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted">Atlanta is the office on file. Appointments elsewhere in Georgia are arranged as files come in.</p>
        </div>
        <div>
          <h2 className="font-heading text-2xl font-semibold text-primary">Another state</h2>
          <p className="mt-2 text-sm text-muted">Join the waitlist. We will not quote a deadline until that state's rule is checked.</p>
          <div className="mt-4">
            <LeadForm type="waitlist" mode="waitlist" submitLabel="Join waitlist" />
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
