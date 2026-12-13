import { PageIntro, SiteShell } from "@/components/site-shell";

export const metadata = { title: "Disclaimer" };

export default function Page() {
  return (
    <SiteShell>
      <PageIntro eyebrow="Legal draft" title="Disclaimer" lede="Review this draft with an attorney before publishing it as a final notice." />
      <article className="mx-auto w-full max-w-3xl space-y-4 px-4 py-12 text-sm leading-relaxed text-muted sm:px-6">
        <p>Savings figures are estimates. They can change when exemptions, caps, millage, or the assessor's record differ from the data used here.</p>
        <p>Outside Georgia, HRTaxAppeal.com does not state appeal deadlines or tax rates as verified. Confirm those with your county.</p>
        <p>Nothing on this site creates an attorney-client relationship. HRTaxAppeal.com is a property-tax appeal service, and the signed authorization is what starts representation for a specific property and year.</p>
      </article>
    </SiteShell>
  );
}
