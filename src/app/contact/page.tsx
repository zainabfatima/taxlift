import { LeadForm } from "@/components/lead-form";
import { PageIntro, SiteShell } from "@/components/site-shell";
import { siteConfig } from "@/lib/site-config";

export const metadata = { title: "Contact" };

export default function Page() {
  return (
    <SiteShell>
      <PageIntro eyebrow="Contact" title="Ask a question or request a call" lede="Use the form for a general note, or call the toll-free line. Enrollment itself does not require a conversation." />
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:px-10">
        <LeadForm type="contact" submitLabel="Send message" />
        <div className="rounded-2xl border border-border bg-white p-5 text-sm">
          <p className="font-heading text-xl font-semibold text-primary">Office</p>
          <p className="mt-3">{siteConfig.offices[0]?.addressLine}</p>
          <p>{siteConfig.offices[0]?.city}, {siteConfig.offices[0]?.state}</p>
          <p className="mt-3">Toll-free {siteConfig.contact.tollFreePhone}</p>
          <p>Local {siteConfig.contact.localPhone}</p>
          <p className="mt-3">{siteConfig.contact.email}</p>
        </div>
      </div>
    </SiteShell>
  );
}
