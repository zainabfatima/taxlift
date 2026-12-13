import { PageIntro, SiteShell } from "@/components/site-shell";
import { siteConfig } from "@/lib/site-config";

export const metadata = { title: "Terms" };

export default function Page() {
  return (
    <SiteShell>
      <PageIntro eyebrow="Legal draft" title="Terms of use" lede="Review this draft with an attorney before treating it as a final agreement." />
      <article className="mx-auto w-full max-w-3xl space-y-4 px-4 py-12 text-sm leading-relaxed text-muted sm:px-6">
        <p>The calculator is an estimate. It uses comparable properties and a typical tax rate. It is not a guarantee, an appraisal, or legal advice.</p>
        <p>If you enroll, you authorize {siteConfig.companyName} to prepare and file a property tax appeal for the property and year you selected, and to communicate with the assessor about that appeal.</p>
        <p>The fee is {siteConfig.feePercent}% of tax savings actually achieved for that year. If the tax bill is not reduced, no fee is due for that year. Enrollment itself is free.</p>
        <p>You can opt out of the next appeal cycle from the client portal. Work already underway for the current year continues unless you and HRTaxAppeal.com agree to stop it.</p>
        <p>By checking the consent box you agree that we may call, text, and leave voicemails about your appeal.</p>
      </article>
    </SiteShell>
  );
}
