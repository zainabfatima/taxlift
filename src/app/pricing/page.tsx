import Link from "next/link";
import { PageIntro, SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site-config";

export const metadata = { title: "Pricing" };

export default function Page() {
  return (
    <SiteShell>
      <PageIntro
        eyebrow="Fees"
        title="You pay only if your taxes go down"
        lede={`Enrollment is free. There is no card, no retainer, and no invoice in a year with no reduction. The fee is ${siteConfig.feePercent}% of the tax dollars actually saved.`}
      />
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-12 sm:px-6 lg:grid-cols-3 lg:px-10">
        {[
          ["Enrollment", "$0", "Search, review the estimate, and sign online."],
          ["No reduction", "$0", "If the bill does not drop, you owe nothing for that year."],
          ["Reduction", `${siteConfig.feePercent}%`, "Of the tax savings, not of the change in market value."],
        ].map(([title, figure, body]) => (
          <article key={title} className="rounded-2xl border border-border bg-white p-5">
            <h2 className="font-heading text-xl font-semibold text-primary">{title}</h2>
            <p className="mt-2 font-heading text-4xl font-bold text-success">{figure}</p>
            <p className="mt-3 text-sm text-muted">{body}</p>
          </article>
        ))}
      </div>
      <div className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 lg:px-10">
        <p className="max-w-2xl text-sm leading-relaxed text-muted">
          A lower noticed value is not the same as a lower bill. The calculator applies an assessment ratio and a typical tax rate, then shows the after-fee amount before you enroll. Exemptions and caps can change the result.
        </p>
        <Link href="/calculator" className="mt-6 inline-block">
          <Button variant="cta">See an estimate first</Button>
        </Link>
      </div>
    </SiteShell>
  );
}
