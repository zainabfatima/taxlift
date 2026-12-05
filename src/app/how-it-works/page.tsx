import Link from "next/link";
import { howItWorks, processSteps } from "@/lib/content";
import { PageIntro, SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";

export const metadata = { title: "How it works" };

export default function Page() {
  return (
    <SiteShell>
      <PageIntro eyebrow="Process" title="Three steps, then we carry the file" lede="Search the property, enroll if the numbers support an appeal, and sign. The yearly review continues until you opt out." />
      <div className="mx-auto grid w-full max-w-6xl gap-4 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-10">
        {howItWorks.map((item) => (
          <article key={item.step} className="rounded-2xl border border-border bg-white p-5">
            <p className="font-heading text-3xl font-bold text-accent">{item.step}</p>
            <h2 className="mt-2 font-heading text-xl font-semibold text-primary">{item.title}</h2>
            <p className="mt-2 text-sm text-muted">{item.body}</p>
          </article>
        ))}
      </div>
      <ol className="mx-auto w-full max-w-3xl space-y-3 px-4 pb-12 sm:px-6">
        {processSteps.map((step, index) => (
          <li key={step} className="flex gap-3 rounded-xl bg-white px-4 py-3 text-sm">
            <span className="font-semibold text-accent">{index + 1}</span>
            {step}
          </li>
        ))}
      </ol>
      <div className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 lg:px-10">
        <Link href="/enrollment"><Button variant="cta">Start enrollment</Button></Link>
      </div>
    </SiteShell>
  );
}
