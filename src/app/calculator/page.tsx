import { Suspense } from "react";
import { CalculatorClient } from "@/components/calculator-client";
import { PageIntro, SiteShell } from "@/components/site-shell";

export const metadata = { title: "Property tax calculator" };

export default function Page({
  searchParams,
}: {
  searchParams: Promise<{ address?: string }>;
}) {
  return (
    <SiteShell>
      <PageIntro
        eyebrow="Instant estimate"
        title="Property tax calculator"
        lede="Enter the address you want analyzed. You can see the estimate before you share an email or phone number."
      />
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-10">
        <Suspense fallback={<p className="text-sm text-muted">Loading calculator…</p>}>
          <Gate searchParams={searchParams} fallbackAddress="2094 Sugar Springs Dr, Lawrenceville, GA 30043" />
        </Suspense>
      </div>
    </SiteShell>
  );
}

async function Gate({
  searchParams,
  fallbackAddress,
}: {
  searchParams: Promise<{ address?: string }>;
  fallbackAddress: string;
}) {
  const params = await searchParams;
  const address = typeof params.address === "string" && params.address ? params.address : fallbackAddress;
  return <CalculatorClient initialAddress={address} />;
}
