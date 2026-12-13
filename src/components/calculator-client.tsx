"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LeadForm } from "@/components/lead-form";
import { PropertyMap } from "@/components/property-map";
import { siteConfig } from "@/lib/site-config";
import type { PropertyLookupResult } from "@/lib/property/types";

type CompRow = {
  id: string;
  address: string;
  market: number;
  sqft: number;
  psf: number;
  year: number;
  assessed: number;
  ratio: number;
  subject: boolean;
  lat: number;
  lng: number;
};

type View = {
  provider: string;
  street: string;
  city: string;
  stateCode: string;
  zip: string;
  county: string;
  parcelId: string;
  sqft: number;
  beds: number;
  baths: number;
  yearBuilt: number;
  market: number;
  assessed: number;
  overMarket: number;
  overAssessed: number;
  taxSavings: number;
  afterFee: number;
  feePercent: number;
  notes: string[];
  rate: number;
  ratio: number;
  year: number;
  lat: number;
  lng: number;
  valueMethod: "sales" | "assessment";
  comps: CompRow[];
};

type Suggestion = { label: string; placeId: string };

const STATE_CODES = new Set([
  "AL","AK","AZ","AR","CA","CO","CT","DE","DC","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY",
]);

function money(n: number) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
}

function median(values: number[]) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

const STREET_DIRECTIONALS = new Set(["N", "S", "E", "W", "NE", "NW", "SE", "SW"]);

function detectState(address: string) {
  const upper = address.toUpperCase();
  const beforeZip = upper.match(/\b([A-Z]{2})\s+\d{5}(?:-\d{4})?\b/);
  if (beforeZip && STATE_CODES.has(beforeZip[1])) return beforeZip[1];

  const parts = upper.split(/[^A-Z]+/).filter((part) => STATE_CODES.has(part));
  const withoutDirectionals = parts.filter((part) => !STREET_DIRECTIONALS.has(part));
  const candidates = withoutDirectionals.length > 0 ? withoutDirectionals : parts;
  return candidates[candidates.length - 1] ?? null;
}

function formatPropertyAddress(view: Pick<View, "street" | "city" | "stateCode" | "zip">) {
  const cityState = [view.city, view.stateCode].filter(Boolean).join(", ");
  const locality = [cityState, view.zip].filter(Boolean).join(" ");
  return [view.street, locality].filter(Boolean).join(", ");
}

function toView(data: PropertyLookupResult): View {
  const property = data.property;
  const estimate = data.estimate;
  const rate = estimate.assessedValue > 0 ? estimate.estimatedAnnualTax / estimate.assessedValue : property.taxRate;
  return {
    provider: data.provider,
    street: property.street,
    city: property.city,
    stateCode: property.stateCode,
    zip: property.zip,
    county: property.county,
    parcelId: property.parcelId,
    sqft: property.building.livingSqft,
    beds: property.building.bedrooms,
    baths: property.building.totalBaths,
    yearBuilt: property.building.yearBuilt,
    market: estimate.marketValue,
    assessed: estimate.assessedValue,
    overMarket: estimate.overAssessmentMarket,
    overAssessed: estimate.overAssessmentAssessed,
    taxSavings: estimate.estimatedTaxSavings,
    afterFee: estimate.estimatedClientSavingsAfterFee,
    feePercent: estimate.feePercent,
    notes: estimate.notes,
    rate,
    ratio: property.assessmentRatio,
    year: estimate.assessmentYear,
    lat: property.lat,
    lng: property.lng,
    valueMethod: property.raw?.valueMethod === "sales" ? "sales" : "assessment",
    comps: [
      {
        id: "subject",
        address: `${property.street}, ${property.city}`,
        market: estimate.marketValue,
        sqft: property.building.livingSqft,
        psf: property.building.livingSqft ? estimate.marketValue / property.building.livingSqft : 0,
        year: property.building.yearBuilt,
        assessed: estimate.assessedValue,
        ratio: estimate.marketValue ? estimate.assessedValue / estimate.marketValue : property.assessmentRatio,
        subject: true,
        lat: property.lat,
        lng: property.lng,
      },
      ...data.comps.map((comp) => ({
        id: comp.id,
        address: comp.address,
        market: comp.marketValue,
        sqft: comp.buildingSqft,
        psf: comp.valuePerSqft,
        year: comp.yearBuilt,
        assessed: comp.assessedValue,
        ratio: comp.marketValue ? comp.assessedValue / comp.marketValue : 0,
        subject: false,
        lat: comp.lat,
        lng: comp.lng,
      })),
    ],
  };
}

export function CalculatorClient({
  initialAddress = "",
  initialPlaceId = "",
}: {
  initialAddress?: string;
  initialPlaceId?: string;
}) {
  const [address, setAddress] = useState(initialAddress);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [view, setView] = useState<View | null>(null);
  const [comps, setComps] = useState<CompRow[]>([]);
  const [customized, setCustomized] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [unserved, setUnserved] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [showEmail, setShowEmail] = useState(false);
  const [sortKey, setSortKey] = useState<keyof CompRow>("psf");
  const [sortAsc, setSortAsc] = useState(true);
  const [manual, setManual] = useState({
    parcelId: "",
    county: "",
    market: "",
    assessed: "",
    sqft: "",
    yearBuilt: "",
    taxRate: "1.1",
  });

  async function runLookup(nextAddress: string, placeId = "") {
    const query = nextAddress.trim();
    setSuggestions([]);
    setUnserved(null);
    setNotFound(false);
    setError(null);
    if (!query && !placeId) {
      setView(null);
      setError("Enter a property address to continue.");
      return;
    }
    setPending(true);
    try {
      const params = new URLSearchParams();
      if (query) params.set("address", query);
      if (placeId) params.set("placeId", placeId);
      const res = await fetch(`/api/property/lookup?${params.toString()}`);
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setView(null);
        if (data.code === "unserved") {
          setUnserved(typeof data.state === "string" ? data.state : detectState(query));
          return;
        }
        if (data.code === "unavailable") {
          setError(data.error ?? "Live property data is unavailable.");
          return;
        }
        const state = detectState(query);
        if (state && state !== "GA") {
          setUnserved(state);
          return;
        }
        setNotFound(true);
        setError(data.error ?? "No property found.");
        return;
      }
      const next = toView(data as PropertyLookupResult);
      setView(next);
      setComps(next.comps);
      setCustomized(false);
    } catch {
      setView(null);
      setError("Network error while looking up the property.");
    } finally {
      setPending(false);
    }
  }

  useEffect(() => {
    if (initialAddress.trim() || initialPlaceId.trim()) {
      void runLookup(initialAddress, initialPlaceId);
    }
    // Initial address comes from the URL on first render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialAddress, initialPlaceId]);

  useEffect(() => {
    const q = address.trim();
    if (q.length < 3) {
      setSuggestions([]);
      return;
    }
    const handle = window.setTimeout(async () => {
      const res = await fetch(`/api/property/suggest?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      const next = Array.isArray(data.suggestions) ? data.suggestions : [];
      setSuggestions(
        next
          .map((item: Suggestion | string) =>
            typeof item === "string" ? { label: item, placeId: "" } : item,
          )
          .filter((item: Suggestion) => item?.label),
      );
    }, 180);
    return () => window.clearTimeout(handle);
  }, [address]);

  const activeComps = comps.filter((comp) => !comp.subject);
  const math = useMemo(() => {
    if (!view) return null;
    if (!customized) {
      const marketSavings = Math.max(0, Math.round(view.overMarket * view.ratio * view.rate));
      return {
        overMarket: view.overMarket,
        overAssessed: view.overAssessed,
        marketSavings,
        assessedSavings: view.taxSavings,
        afterFee: view.afterFee,
      };
    }
    if (activeComps.length === 0) {
      return { overMarket: 0, overAssessed: 0, marketSavings: 0, assessedSavings: 0, afterFee: 0 };
    }
    const psf = median(activeComps.map((comp) => comp.psf).filter((value) => value > 0));
    const indicatedMarket = Math.round(psf * (view.sqft || 1));
    const indicatedAssessed = Math.round(indicatedMarket * view.ratio);
    const overMarket = Math.max(0, view.market - indicatedMarket);
    const overAssessed = Math.max(0, view.assessed - indicatedAssessed);
    const assessedSavings = Math.max(0, Math.round(overAssessed * view.rate));
    const marketSavings = Math.max(0, Math.round(overMarket * view.ratio * view.rate));
    return {
      overMarket,
      overAssessed,
      marketSavings,
      assessedSavings,
      afterFee: Math.round(assessedSavings * (1 - view.feePercent / 100)),
    };
  }, [activeComps, customized, view]);

  const sorted = [...comps].sort((a, b) => {
    if (a.subject) return -1;
    if (b.subject) return 1;
    const left = a[sortKey];
    const right = b[sortKey];
    if (typeof left === "number" && typeof right === "number") {
      return sortAsc ? left - right : right - left;
    }
    return String(left).localeCompare(String(right)) * (sortAsc ? 1 : -1);
  });

  function sortBy(key: keyof CompRow) {
    if (sortKey === key) setSortAsc((value) => !value);
    else {
      setSortKey(key);
      setSortAsc(true);
    }
  }

  function applyManual(event: React.FormEvent) {
    event.preventDefault();
    const market = Number(manual.market);
    const assessed = Number(manual.assessed);
    const sqft = Number(manual.sqft) || 1;
    const rate = Number(manual.taxRate) / 100 || 0.011;
    const psf = 168;
    const indicatedMarket = Math.round(psf * sqft);
    const indicatedAssessed = Math.round(indicatedMarket * 0.4);
    const overMarket = Math.max(0, market - indicatedMarket);
    const overAssessed = Math.max(0, assessed - indicatedAssessed);
    const taxSavings = Math.max(0, Math.round((assessed - indicatedAssessed) * rate));
    const next: View = {
      provider: "manual",
      street: address || "Manual property",
      city: "",
      stateCode: detectState(address) ?? "GA",
      zip: "",
      county: manual.county || "Unknown",
      parcelId: manual.parcelId || "Manual",
      sqft,
      beds: 0,
      baths: 0,
      yearBuilt: Number(manual.yearBuilt) || 0,
      market,
      assessed,
      overMarket,
      overAssessed,
      taxSavings,
      afterFee: Math.round(taxSavings * (1 - siteConfig.feePercent / 100)),
      feePercent: siteConfig.feePercent,
      notes: [
        "Entered by you. Compared with an illustrative $168 per square foot.",
        "Caps and exemptions are not fully included. This is not an official determination.",
      ],
      rate,
      ratio: 0.4,
      year: siteConfig.appealYears.current,
      lat: 0,
      lng: 0,
      valueMethod: "assessment",
      comps: [
        {
          id: "subject",
          address: address || "Your property",
          market,
          sqft,
          psf: market / sqft,
          year: Number(manual.yearBuilt) || 0,
          assessed,
          ratio: market ? assessed / market : 0.4,
          subject: true,
          lat: 0,
          lng: 0,
        },
      ],
    };
    setView(next);
    setComps(next.comps);
    setCustomized(false);
    setNotFound(false);
    setError(null);
  }

  const fullAddress = view ? formatPropertyAddress(view) : "";
  const enrollHref = view
    ? `/enrollment?address=${encodeURIComponent(fullAddress)}&over=${math?.overMarket ?? 0}&savings=${math?.assessedSavings ?? 0}&county=${encodeURIComponent(view.county)}&city=${encodeURIComponent(view.city)}&state=${view.stateCode}&zip=${view.zip}`
    : "/enrollment";

  return (
    <div>
      <form
        className="surface-panel relative flex flex-col gap-3 rounded-2xl border border-white/70 p-3 shadow-[0_18px_50px_rgba(15,42,68,0.08)] sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          void runLookup(address);
        }}
      >
        <Input
          value={address}
          onChange={(event) => setAddress(event.target.value)}
          placeholder="Street number and the start of the street name"
          className="h-12 flex-1 border-0 bg-transparent shadow-none focus-visible:ring-0"
          aria-label="Property address"
          autoComplete="off"
        />
        <Button type="submit" variant="cta" className="h-12 px-6" disabled={pending}>
          {pending ? "Analyzing…" : "Check now"}
        </Button>
        {suggestions.filter((item) => item.label.toLowerCase() !== address.trim().toLowerCase()).length > 0 ? (
          <ul className="absolute left-3 right-3 top-[calc(100%-0.4rem)] z-20 overflow-hidden rounded-xl border border-border bg-white shadow-lg sm:right-40">
            {suggestions
              .filter((item) => item.label.toLowerCase() !== address.trim().toLowerCase())
              .map((suggestion) => (
              <li key={suggestion.placeId || suggestion.label}>
                <button
                  type="button"
                  className="block w-full px-4 py-2 text-left text-sm hover:bg-background"
                  onClick={() => {
                    setAddress(suggestion.label);
                    setSuggestions([]);
                    void runLookup(suggestion.label, suggestion.placeId);
                  }}
                >
                  {suggestion.label}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </form>

      {error && !notFound ? <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p> : null}

      {unserved ? (
        <section className="mt-8 rounded-2xl border border-border bg-white p-6">
          <h2 className="font-heading text-2xl font-semibold text-primary">Join the {unserved} waitlist</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Residential appeals are active in Georgia. Rules for {unserved} are still being verified, so this address cannot be enrolled yet.
          </p>
          <div className="mt-4 max-w-md">
            <LeadForm type="waitlist" mode="waitlist" extra={{ state: unserved }} submitLabel="Join waitlist" success="You are on the waitlist. We will write when that state is verified." />
          </div>
        </section>
      ) : null}

      {notFound ? (
        <section className="mt-8 rounded-2xl border border-border bg-white p-6">
          <h2 className="font-heading text-2xl font-semibold text-primary">No property found</h2>
          <p className="mt-2 text-sm text-muted">Try a fuller Georgia address, go back home, or enter the notice figures yourself.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/"><Button variant="outline">Back to home</Button></Link>
          </div>
          <form onSubmit={applyManual} className="mt-6 grid gap-3 sm:grid-cols-2">
            <Input placeholder="Parcel ID" value={manual.parcelId} onChange={(event) => setManual({ ...manual, parcelId: event.target.value })} />
            <Input placeholder="County" value={manual.county} onChange={(event) => setManual({ ...manual, county: event.target.value })} />
            <Input placeholder="Market value" inputMode="decimal" required value={manual.market} onChange={(event) => setManual({ ...manual, market: event.target.value })} />
            <Input placeholder="Assessed value" inputMode="decimal" required value={manual.assessed} onChange={(event) => setManual({ ...manual, assessed: event.target.value })} />
            <Input placeholder="Living area (sq ft)" inputMode="decimal" required value={manual.sqft} onChange={(event) => setManual({ ...manual, sqft: event.target.value })} />
            <Input placeholder="Year built" inputMode="numeric" value={manual.yearBuilt} onChange={(event) => setManual({ ...manual, yearBuilt: event.target.value })} />
            <Input placeholder="Tax rate percent" value={manual.taxRate} onChange={(event) => setManual({ ...manual, taxRate: event.target.value })} />
            <Button type="submit" variant="cta">Use these details</Button>
          </form>
        </section>
      ) : null}

      {view && math ? (
        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="grid gap-6">
            <PropertyMap
              pins={[
                { lat: view.lat, lng: view.lng, label: fullAddress || "Your property", subject: true },
                ...comps.filter((comp) => !comp.subject).map((comp) => ({
                  lat: comp.lat,
                  lng: comp.lng,
                  label: comp.address,
                })),
              ]}
            />
            {math.assessedSavings <= 0 ? (
              <section className="rounded-2xl border border-border bg-white p-6">
                <h2 className="font-heading text-2xl font-semibold text-primary">Your value looks fair this year</h2>
                <p className="mt-2 text-sm text-muted">The comparables do not show a tax reduction worth filing. Leave an email and we will look again next cycle.</p>
                <div className="mt-4 max-w-md">
                  <LeadForm type="notify" mode="notify" extra={{ state: view.stateCode, address: fullAddress }} submitLabel="Notify me next year" />
                </div>
              </section>
            ) : null}

            <SavingsPanel
              title="Potential tax savings"
              basis={
                view.valueMethod === "sales"
                  ? "Fair market value is the median sale price per square foot of similar homes that sold before January 1 of this tax year."
                  : "Based on the noticed market value, adjusted toward nearby county assessments."
              }
              over={math.overMarket}
              savings={math.marketSavings}
              afterFee={Math.round(math.marketSavings * (1 - view.feePercent / 100))}
              feePercent={view.feePercent}
            />
            <CompTable
              rows={sorted}
              year={view.year}
              onSort={sortBy}
              onRemove={(id) => {
                setComps((current) => current.filter((comp) => comp.id !== id));
                setCustomized(true);
              }}
            />
            <AddComp
              onAdd={(row) => {
                setComps((current) => [...current, row]);
                setCustomized(true);
              }}
            />

            <SavingsPanel
              title="Potential tax savings"
              basis={
                view.valueMethod === "sales"
                  ? "Georgia taxes 40% of that sales-based market value. Savings are the difference in tax on the assessed amount."
                  : "Based on the noticed assessed value, adjusted toward the same county assessments."
              }
              over={math.overAssessed}
              savings={math.assessedSavings}
              afterFee={math.afterFee}
              feePercent={view.feePercent}
            />

            <div className="no-print flex flex-wrap gap-3">
              {math.assessedSavings > 0 ? (
                <Link href={enrollHref}><Button variant="cta">Enroll</Button></Link>
              ) : null}
              <Button type="button" variant="outline" onClick={() => window.print()}>Print</Button>
              <Button type="button" variant="outline" onClick={() => setShowEmail((value) => !value)}>Email me this report</Button>
            </div>
            {showEmail ? (
              <div className="no-print max-w-md">
                <LeadForm
                  type="report"
                  mode="notify"
                  extra={{ address: fullAddress, state: view.stateCode }}
                  submitLabel="Send the report"
                  success="Request saved. A confirmation is on its way to your email."
                />
              </div>
            ) : null}

            <ul className="space-y-1 text-xs text-muted">
              {view.notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
              <li>Uses a typical state or county tax rate. Caps and exemptions are not fully included. This is an estimate, not legal or tax advice.</li>
              {view.provider === "mock" ? <li>Illustrative county-style data until the live property feed is connected.</li> : null}
              {customized ? <li>Savings updated from the comparables you edited.</li> : null}
            </ul>
          </div>

          <aside className="no-print rounded-2xl bg-primary p-5 text-white">
            <p className="font-heading text-lg font-semibold">{siteConfig.programName}</p>
            <ul className="mt-4 space-y-3 text-sm text-white/80">
              <li>No fee unless your taxes go down.</li>
              <li>Free enrollment. No card required.</li>
              <li>{view.county} County, {view.stateCode}</li>
              <li>Parcel {view.parcelId}</li>
              <li>{view.sqft.toLocaleString()} sq ft · {view.beds || "—"} bd / {view.baths || "—"} ba</li>
            </ul>
            <a href={`tel:${siteConfig.contact.tollFreePhone}`} className="mt-5 inline-block text-sm font-semibold text-accent">
              {siteConfig.contact.tollFreePhone}
            </a>
            <p className="mt-4 text-xs uppercase tracking-wide text-white/50">Confidence {view ? "from the comp set" : ""}</p>
          </aside>
        </div>
      ) : null}
    </div>
  );
}

function SavingsPanel({
  title,
  basis,
  over,
  savings,
  afterFee,
  feePercent,
}: {
  title: string;
  basis: string;
  over: number;
  savings: number;
  afterFee: number;
  feePercent: number;
}) {
  return (
    <section className="rounded-2xl border border-border bg-white p-5 sm:p-6">
      <h2 className="font-heading text-2xl font-semibold text-primary">{title}</h2>
      <p className="mt-1 text-sm text-muted">Based on comparable properties, your property:</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-muted">May be over-assessed by</p>
          <p className="mt-1 font-heading text-2xl font-semibold text-primary">{money(over)}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-muted">Potential annual tax savings</p>
          <p className="mt-1 font-heading text-2xl font-semibold text-success">{money(savings)}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-muted">After {feePercent}% fee</p>
          <p className="mt-1 font-heading text-2xl font-semibold text-primary">{money(afterFee)}</p>
        </div>
      </div>
      <p className="mt-4 text-xs text-muted">{basis}</p>
    </section>
  );
}

function CompTable({
  rows,
  year,
  onSort,
  onRemove,
}: {
  rows: CompRow[];
  year: number;
  onSort: (key: keyof CompRow) => void;
  onRemove: (id: string) => void;
}) {
  const headers: { key: keyof CompRow; label: string }[] = [
    { key: "address", label: "Address" },
    { key: "market", label: "Market value" },
    { key: "year", label: "Year built" },
    { key: "sqft", label: "Building size" },
    { key: "psf", label: "Value / sq ft" },
    { key: "ratio", label: "Ratio" },
  ];
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-white">
      <div className="flex items-center justify-between px-5 py-4">
        <h3 className="font-heading text-lg font-semibold text-primary">Comparable properties</h3>
        <p className="text-xs text-muted">Assessment year {year}</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-y border-border text-muted">
            <tr>
              {headers.map((header) => (
                <th key={header.key} className="px-3 py-2 font-medium">
                  <button type="button" className="hover:text-primary" onClick={() => onSort(header.key)}>
                    {header.label}
                  </button>
                </th>
              ))}
              <th className="no-print px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className={row.subject ? "bg-emerald-50/70" : "border-t border-border/70"}>
                <td className="px-3 py-3 font-medium text-primary">{row.address}{row.subject ? " (yours)" : ""}</td>
                <td className="px-3 py-3">{money(row.market)}</td>
                <td className="px-3 py-3">{row.year || "—"}</td>
                <td className="px-3 py-3">{row.sqft.toLocaleString()}</td>
                <td className="px-3 py-3">${row.psf.toFixed(0)}</td>
                <td className="px-3 py-3">{(row.ratio * 100).toFixed(0)}%</td>
                <td className="no-print px-3 py-3 text-right">
                  {row.subject ? null : (
                    <button type="button" className="text-xs font-semibold text-primary/70 hover:text-primary" onClick={() => onRemove(row.id)}>
                      Remove
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function AddComp({ onAdd }: { onAdd: (row: CompRow) => void }) {
  const [open, setOpen] = useState(false);
  const [address, setAddress] = useState("");
  const [market, setMarket] = useState("");
  const [sqft, setSqft] = useState("");
  const [year, setYear] = useState("");

  if (!open) {
    return (
      <button type="button" className="no-print text-sm font-semibold text-primary underline-offset-2 hover:underline" onClick={() => setOpen(true)}>
        Add a comparable
      </button>
    );
  }

  return (
    <form
      className="no-print grid gap-3 rounded-2xl border border-dashed border-border bg-white p-4 sm:grid-cols-4"
      onSubmit={(event) => {
        event.preventDefault();
        const marketValue = Number(market);
        const size = Number(sqft) || 1;
        onAdd({
          id: `custom-${Date.now()}`,
          address: address || "Added comparable",
          market: marketValue,
          sqft: size,
          psf: marketValue / size,
          year: Number(year) || 0,
          assessed: Math.round(marketValue * 0.4),
          ratio: 0.4,
          subject: false,
          lat: 0,
          lng: 0,
        });
        setAddress("");
        setMarket("");
        setSqft("");
        setYear("");
        setOpen(false);
      }}
    >
      <Input placeholder="Address" value={address} onChange={(event) => setAddress(event.target.value)} required />
      <Input placeholder="Market value" inputMode="decimal" value={market} onChange={(event) => setMarket(event.target.value)} required />
      <Input placeholder="Sq ft" inputMode="decimal" value={sqft} onChange={(event) => setSqft(event.target.value)} required />
      <Input placeholder="Year built" inputMode="numeric" value={year} onChange={(event) => setYear(event.target.value)} />
      <Button type="submit" variant="outline" className="sm:col-span-4">Add to the set</Button>
    </form>
  );
}
