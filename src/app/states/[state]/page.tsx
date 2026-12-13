import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { gaCounties, states } from "@/lib/content";
import { GuideTools } from "@/components/guide-tools";
import { LeadForm } from "@/components/lead-form";
import { SiteShell } from "@/components/site-shell";

export function generateStaticParams() {
  return states.map((state) => ({ state: state.code.toLowerCase() }));
}

export async function generateMetadata({ params }: { params: Promise<{ state: string }> }) {
  const { state } = await params;
  const match = states.find((item) => item.code.toLowerCase() === state.toLowerCase());
  return { title: match ? `${match.name} property tax` : "State" };
}

export default function Page({ params }: { params: Promise<{ state: string }> }) {
  return (
    <SiteShell>
      <Suspense fallback={<p className="px-4 py-10 text-sm text-muted">Loading state…</p>}>
        <StateBody params={params} />
      </Suspense>
    </SiteShell>
  );
}

async function StateBody({ params }: { params: Promise<{ state: string }> }) {
  const { state } = await params;
  const match = states.find((item) => item.code.toLowerCase() === state.toLowerCase());
  if (!match) notFound();
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-10">
      <p className="text-sm font-semibold uppercase tracking-wide text-accent">{match.code}</p>
      <h1 className="mt-2 font-heading text-4xl font-semibold text-primary">{match.name}</h1>
      {match.active ? (
        <>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
            Georgia working rules used by HRTaxAppeal.com: real property is generally assessed at 40% of fair market value, the valuation date is January 1, and the appeal window is 45 days from the date on the annual assessment notice. Confirm that date on your notice. A three-year value freeze can apply after certain appeals.
          </p>
          <h2 className="mt-8 font-heading text-2xl font-semibold text-primary">Counties in the demo set</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {gaCounties.map((county) => (
              <li key={county} className="rounded-full bg-white px-3 py-1 text-sm text-primary">{county}</li>
            ))}
          </ul>
          <div className="mt-8">
            <GuideTools stateCode={match.code} verified />
          </div>
          <Link href="/calculator" className="mt-6 inline-block text-sm font-semibold text-primary">Check a Georgia address</Link>
        </>
      ) : (
        <>
          <p className="mt-4 max-w-2xl rounded-xl border border-border bg-white px-4 py-3 text-sm text-muted">
            Rules being verified — confirm deadlines and forms with your county. HRTaxAppeal.com will not show unverified rates as if they were settled.
          </p>
          <div className="mt-6 max-w-md">
            <LeadForm type="waitlist" mode="waitlist" extra={{ state: match.code }} submitLabel="Join the waitlist" />
          </div>
        </>
      )}
    </div>
  );
}
