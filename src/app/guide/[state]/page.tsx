import { notFound } from "next/navigation";
import { Suspense } from "react";
import { states } from "@/lib/content";
import { GuideTools } from "@/components/guide-tools";
import { SiteShell } from "@/components/site-shell";

export function generateStaticParams() {
  return states.map((state) => ({ state: state.code.toLowerCase() }));
}

export async function generateMetadata({ params }: { params: Promise<{ state: string }> }) {
  const { state } = await params;
  return { title: `${state.toUpperCase()} appeal guide` };
}

export default function Page({ params }: { params: Promise<{ state: string }> }) {
  return (
    <SiteShell>
      <Suspense fallback={<p className="px-4 py-10 text-sm text-muted">Loading guide…</p>}>
        <GuideBody params={params} />
      </Suspense>
    </SiteShell>
  );
}

async function GuideBody({ params }: { params: Promise<{ state: string }> }) {
  const { state } = await params;
  const match = states.find((item) => item.code.toLowerCase() === state.toLowerCase());
  if (!match) notFound();
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-10">
      <h1 className="font-heading text-4xl font-semibold text-primary">{match.name} appeal guide</h1>
      <p className="mt-3 max-w-2xl text-sm text-muted">
        {match.active
          ? "Use the checklist and the 45-day deadline tool. The national guide explains how to read a notice and build comps."
          : "The checklist still helps you gather a file. The deadline tool stays off until this state's rule is verified."}
      </p>
      <div className="mt-8">
        <GuideTools stateCode={match.code} verified={match.active} />
      </div>
    </div>
  );
}
