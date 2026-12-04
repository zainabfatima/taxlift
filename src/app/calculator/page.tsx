"use client";

import { useEffect, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { Home, Ruler, BedDouble, Landmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import type { PropertyLookupResult } from "@/lib/property/types";
import { siteConfig } from "@/lib/site-config";

function money(n: number) {
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

const DEFAULT_ADDRESS = "2094 Sugar Springs Dr, Lawrenceville, GA 30043";

export default function CalculatorPage() {
  const [address, setAddress] = useState(DEFAULT_ADDRESS);
  const [result, setResult] = useState<PropertyLookupResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function runLookup(nextAddress: string) {
    const query = nextAddress.trim();
    if (!query) {
      setResult(null);
      setError("Enter a property address to continue.");
      return;
    }

    setError(null);
    startTransition(async () => {
      try {
        const res = await fetch(
          `/api/property/lookup?address=${encodeURIComponent(query)}`,
        );
        const data = await res.json();
        if (!res.ok || !data.ok) {
          setResult(null);
          setError(data.error ?? "Lookup failed.");
          return;
        }
        setResult(data);
      } catch {
        setResult(null);
        setError("Network error while looking up property.");
      }
    });
  }

  useEffect(() => {
    runLookup(DEFAULT_ADDRESS);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    runLookup(address);
  }

  const overPct =
    result && result.estimate.marketValue > 0
      ? (
          (result.estimate.overAssessmentMarket / result.estimate.marketValue) *
          100
        ).toFixed(1)
      : null;

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#eef3f7_0%,#f7f9fb_42%,#ffffff_100%)]">
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0">
          <Image
            src="/images/taxlift-neighborhood.jpg"
            alt=""
            fill
            priority
            className="object-cover opacity-35 animate-soft-zoom"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(243,246,249,0.55),rgba(243,246,249,0.92)_55%,#f3f6f9)]" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-10 pt-5 sm:px-6 lg:px-10">
          <div className="flex items-center justify-between gap-4">
            <Link href="/" className="font-heading text-xl font-bold tracking-tight text-primary">
              {siteConfig.companyName}
            </Link>
            <Link href="/" className="text-sm text-primary/55 hover:text-primary">
              ← Home
            </Link>
          </div>

          <div className="mt-10 max-w-3xl animate-fade-up">
            <p className="font-heading text-sm font-semibold uppercase tracking-[0.18em] text-accent">
              Instant estimate
            </p>
            <h1 className="mt-3 font-heading text-4xl font-semibold tracking-tight text-primary sm:text-5xl">
              See the lift on your property taxes.
            </h1>
            <p className="mt-4 max-w-2xl text-base text-muted sm:text-lg">
              Enter a Georgia address for a county-style fairness read with comps and savings.
            </p>
          </div>

          <form
            onSubmit={onSubmit}
            className="surface-panel animate-fade-up-delay mt-8 flex flex-col gap-3 rounded-2xl border border-white/70 p-3 shadow-[0_18px_50px_rgba(15,42,68,0.08)] sm:flex-row sm:items-center"
          >
            <Input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter a Georgia property address"
              className="h-12 flex-1 border-0 bg-transparent shadow-none focus-visible:ring-0"
            />
            <Button type="submit" disabled={pending} variant="cta" className="h-12 px-6">
              {pending ? "Analyzing…" : "Check estimate"}
            </Button>
          </form>

          {error ? (
            <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          ) : null}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-10">
        {result ? (
          <div className="grid gap-6 animate-fade-up">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-border bg-white p-5 shadow-sm">
                <p className="text-sm text-muted">Noticed market value</p>
                <p className="mt-2 font-heading text-3xl font-semibold text-primary">
                  {money(result.estimate.marketValue)}
                </p>
              </div>
              <div className="rounded-2xl border border-border bg-white p-5 shadow-sm">
                <p className="text-sm text-muted">May be over-assessed</p>
                <p className="mt-2 font-heading text-3xl font-semibold text-primary">
                  {overPct ? `${overPct}%` : "—"}
                </p>
              </div>
              <div className="rounded-2xl border border-success/25 bg-[linear-gradient(180deg,#f3fbf7,#ffffff)] p-5 shadow-sm">
                <p className="text-sm text-muted">Potential tax savings</p>
                <p className="mt-2 font-heading text-3xl font-semibold text-success">
                  {money(result.estimate.estimatedTaxSavings)}
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
              <div className="grid lg:grid-cols-[1.1fr_0.9fr]">
                <div className="relative min-h-56">
                  <Image
                    src="/images/taxlift-hero-home.jpg"
                    alt={`${result.property.street} neighborhood context`}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 55vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/70 via-primary/10 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <Badge className="bg-white/20 text-white">{result.provider}</Badge>
                    <h2 className="mt-3 font-heading text-2xl font-semibold">
                      {result.property.street}
                    </h2>
                    <p className="text-sm text-white/80">
                      {result.property.city}, {result.property.stateCode} {result.property.zip}
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 p-6 sm:grid-cols-2">
                  <div className="flex gap-3">
                    <Home className="mt-0.5 h-5 w-5 text-accent" />
                    <div>
                      <p className="text-xs uppercase tracking-wide text-muted">Parcel</p>
                      <p className="font-medium text-primary">{result.property.parcelId}</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Landmark className="mt-0.5 h-5 w-5 text-accent" />
                    <div>
                      <p className="text-xs uppercase tracking-wide text-muted">County</p>
                      <p className="font-medium text-primary">{result.property.county}</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Ruler className="mt-0.5 h-5 w-5 text-accent" />
                    <div>
                      <p className="text-xs uppercase tracking-wide text-muted">Living area</p>
                      <p className="font-medium text-primary">
                        {result.property.building.livingSqft.toLocaleString()} sqft
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <BedDouble className="mt-0.5 h-5 w-5 text-accent" />
                    <div>
                      <p className="text-xs uppercase tracking-wide text-muted">Beds / baths</p>
                      <p className="font-medium text-primary">
                        {result.property.building.bedrooms} / {result.property.building.totalBaths}
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted">Assessed value</p>
                    <p className="mt-1 text-lg font-semibold text-primary">
                      {money(result.estimate.assessedValue)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted">Indicated value</p>
                    <p className="mt-1 text-lg font-semibold text-primary">
                      {money(result.estimate.indicatedMarketValue)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted">
                      After {result.estimate.feePercent}% fee
                    </p>
                    <p className="mt-1 text-lg font-semibold text-success">
                      {money(result.estimate.estimatedClientSavingsAfterFee)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted">Confidence</p>
                    <p className="mt-1 text-lg font-semibold capitalize text-primary">
                      {result.estimate.confidence}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h3 className="font-heading text-xl font-semibold text-primary">
                    Nearby comparables
                  </h3>
                  <p className="text-sm text-muted">
                    {result.comps.length} comps used for the fairness estimate
                  </p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead className="border-b border-border text-muted">
                    <tr>
                      <th className="py-2 font-medium">Address</th>
                      <th className="py-2 font-medium">Market</th>
                      <th className="py-2 font-medium">Sqft</th>
                      <th className="py-2 font-medium">$/sqft</th>
                      <th className="py-2 font-medium">Year</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.comps.map((comp) => (
                      <tr key={comp.id} className="border-b border-border/60 last:border-0">
                        <td className="py-3 pr-3 font-medium text-primary">{comp.address}</td>
                        <td className="py-3 pr-3">{money(comp.marketValue)}</td>
                        <td className="py-3 pr-3">{comp.buildingSqft.toLocaleString()}</td>
                        <td className="py-3 pr-3">${comp.valuePerSqft.toFixed(0)}</td>
                        <td className="py-3">{comp.yearBuilt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : null}
      </section>
    </main>
  );
}
