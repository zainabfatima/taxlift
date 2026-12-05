import { FaqList } from "@/components/faq-list";
import { PageIntro, SiteShell } from "@/components/site-shell";

export const metadata = { title: "FAQs" };

export default function Page() {
  return (
    <SiteShell>
      <PageIntro eyebrow="FAQs" title="Straight answers before you enroll" lede="Deadlines, fees, commercial property, and what happens if the assessor says no." />
      <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
        <FaqList />
      </div>
    </SiteShell>
  );
}
