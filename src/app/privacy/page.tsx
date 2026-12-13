import { PageIntro, SiteShell } from "@/components/site-shell";

export const metadata = { title: "Privacy" };

export default function Page() {
  return (
    <SiteShell>
      <PageIntro eyebrow="Legal draft" title="Privacy" lede="Review this draft with an attorney before treating it as a final policy." />
      <article className="mx-auto w-full max-w-3xl space-y-4 px-4 py-12 text-sm leading-relaxed text-muted sm:px-6">
        <p>HRTaxAppeal.com collects the address you search, and, if you enroll or write to us, your name, email, phone, and property details. That information is used to estimate savings, file an appeal you authorized, and show status in the portal.</p>
        <p>We do not sell contact lists. Service providers who host the site, the database, or email may process the same data to deliver those services.</p>
        <p>Enrollment records may be stored in the project database when it accepts the write. Otherwise they stay in this browser so the portal still works.</p>
        <p>To ask for a copy or a correction, use the contact page.</p>
      </article>
    </SiteShell>
  );
}
