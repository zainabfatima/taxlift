import Link from "next/link";
import { PageIntro, SiteShell } from "@/components/site-shell";
import { siteConfig } from "@/lib/site-config";

export const metadata = { title: "About" };

export default function Page() {
  return (
    <SiteShell>
      <PageIntro
        eyebrow="About"
        title="A property-tax practice that starts with the notice"
        lede="HRTaxAppeal.com compares the value on your assessment with similar properties, then files when that comparison supports a lower bill."
      />
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-12 text-sm leading-relaxed text-muted sm:px-6 lg:grid-cols-2 lg:px-10">
        <div className="space-y-4">
          <p>
            The work is ordinary on purpose: read the notice, build a comparable set, enroll only when the gap is real, and keep the appeal moving through the assessor and, if needed, a hearing.
          </p>
          <p>
            Georgia is the active residential market. Other states are listed so you can join a waitlist, and those pages say the rules are not verified yet.
          </p>
          <p>
            {siteConfig.programName} reviews enrolled properties each year. You can opt out from the client portal.
          </p>
        </div>
        <div className="rounded-2xl bg-primary p-6 text-white">
          <p className="font-heading text-xl font-semibold">Talk to us</p>
          <p className="mt-3 text-white/80">{siteConfig.contact.tollFreePhone}</p>
          <p className="text-white/80">{siteConfig.contact.email}</p>
          <p className="mt-3 text-white/70">{siteConfig.offices[0]?.city}, {siteConfig.offices[0]?.state}</p>
          <Link href="/contact" className="mt-4 inline-block text-sm font-semibold text-accent">Contact page</Link>
        </div>
      </div>
    </SiteShell>
  );
}
