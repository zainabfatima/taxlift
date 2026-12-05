import Link from "next/link";
import { states } from "@/lib/content";
import { PageIntro, SiteShell } from "@/components/site-shell";

export const metadata = { title: "Coverage by state" };

export default function Page() {
  return (
    <SiteShell>
      <PageIntro eyebrow="Coverage" title="Georgia is the active market" lede="Other states are listed so you can see the map of the product. Their appeal rules are not presented as fact until they are verified." />
      <ul className="mx-auto grid w-full max-w-6xl gap-3 px-4 py-12 sm:grid-cols-2 sm:px-6 md:grid-cols-3 lg:px-10">
        {states.map((state) => (
          <li key={state.code}>
            <Link href={`/states/${state.code.toLowerCase()}`} className="flex items-center justify-between rounded-xl border border-border bg-white px-4 py-3 text-sm">
              <span className="font-semibold text-primary">{state.name}</span>
              <span className={state.active ? "text-success" : "text-muted"}>{state.active ? "Active" : "Waitlist"}</span>
            </Link>
          </li>
        ))}
      </ul>
    </SiteShell>
  );
}
