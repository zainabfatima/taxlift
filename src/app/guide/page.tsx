import Link from "next/link";
import { states } from "@/lib/content";
import { GuideTools } from "@/components/guide-tools";
import { PageIntro, SiteShell } from "@/components/site-shell";

export const metadata = { title: "Appeal guide" };

export default function Page() {
  return (
    <SiteShell>
      <PageIntro
        eyebrow="Guide"
        title="How a property tax appeal is built"
        lede="Read the notice, compare similar properties, photograph what a buyer would discount, and file before the date on the notice. Georgia is the worked example."
      />
      <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-10 text-sm leading-relaxed text-muted sm:px-6">
        <p>Property tax is a local charge on real estate. The bill is some version of value times an assessment ratio times a tax rate, minus exemptions. The appeal attacks the value, not the rate the city adopted.</p>
        <p>A fairness case says similar properties are noticed lower than yours. A market case says recent sales or income do not support the notice. Photos of leaks, settlement, or an unfinished room belong in the file when they explain a gap.</p>
        <p>Levels usually run from an informal meeting with the assessor, to a board hearing, to a further appeal. Stop when the remaining dollars are smaller than the effort.</p>
        <p>Mistakes: missing the notice date, comparing a house to a vacant lot, and treating an online estimate as if it were the tax roll.</p>
      </div>
      <div className="mx-auto w-full max-w-6xl px-4 pb-6 sm:px-6 lg:px-10">
        <GuideTools stateCode="GA" verified />
      </div>
      <div className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 lg:px-10">
        <h2 className="font-heading text-2xl font-semibold text-primary">State guides</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {states.map((state) => (
            <li key={state.code}>
              <Link href={`/guide/${state.code.toLowerCase()}`} className="inline-block rounded-full bg-white px-3 py-1 text-sm text-primary">
                {state.code}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </SiteShell>
  );
}
