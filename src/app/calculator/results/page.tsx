import { Suspense } from "react";
import { CalculatorClient } from "@/components/calculator-client";
import { PageIntro, SiteShell } from "@/components/site-shell";

export const metadata = { title: "Calculator results" };

export default function Page({
  searchParams,
}: {
  searchParams: Promise<{ address?: string; placeId?: string }>;
}) {
  return (
    <SiteShell>
      <PageIntro
        eyebrow="Results"
        title="Property tax calculator"
        lede="Enter the property address you want analyzed. The two panels compare market value and assessed value with nearby properties."
      />
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-10">
        <Suspense fallback={<p className="text-sm text-muted">Loading results…</p>}>
          <Gate searchParams={searchParams} />
        </Suspense>
      </div>
    </SiteShell>
  );
}

async function Gate({ searchParams }: { searchParams: Promise<{ address?: string; placeId?: string }> }) {
  const params = await searchParams;
  const address = typeof params.address === "string" ? params.address : "";
  const placeId = typeof params.placeId === "string" ? params.placeId : "";
  return <CalculatorClient initialAddress={address} initialPlaceId={placeId} />;
}
