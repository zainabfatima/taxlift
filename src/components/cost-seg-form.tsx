"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LeadForm } from "@/components/lead-form";

export function estimateCostSeg(price: number) {
  const accelerated = price * 0.22;
  const firstYear = Math.round(accelerated * 0.32);
  return { accelerated: Math.round(accelerated), firstYear };
}

export function CostSegForm({ initialType = "Office", initialPrice = "" }: { initialType?: string; initialPrice?: string }) {
  const [propertyType, setPropertyType] = useState(initialType || "Office");
  const [price, setPrice] = useState(initialPrice);
  const [year, setYear] = useState("2026");
  const [asked, setAsked] = useState(false);
  const amount = Number(price.replace(/[^0-9.]/g, "")) || 0;
  const estimate = useMemo(() => (amount > 0 ? estimateCostSeg(amount) : null), [amount]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <form
        className="grid gap-3 rounded-2xl border border-border bg-white p-5"
        onSubmit={(event) => {
          event.preventDefault();
          setAsked(true);
        }}
      >
        <label className="grid gap-1 text-sm text-muted">
          Property type
          <select className="h-10 rounded-lg border border-border bg-white px-3 text-foreground" value={propertyType} onChange={(event) => setPropertyType(event.target.value)}>
            <option>Office</option>
            <option>Retail</option>
            <option>Industrial</option>
            <option>Multifamily</option>
            <option>Short-term rental</option>
          </select>
        </label>
        <Input placeholder="Purchase price" value={price} onChange={(event) => setPrice(event.target.value)} required />
        <Input placeholder="Year placed in service" value={year} onChange={(event) => setYear(event.target.value)} />
        <Button type="submit" variant="cta">Estimate first-year benefit</Button>
        {estimate ? (
          <div className="rounded-xl bg-background p-4 text-sm">
            <p className="text-muted">Illustrative accelerated basis</p>
            <p className="font-heading text-2xl font-semibold text-primary">${estimate.accelerated.toLocaleString()}</p>
            <p className="mt-2 text-muted">Illustrative first-year tax benefit at a 32% rate</p>
            <p className="font-heading text-2xl font-semibold text-success">${estimate.firstYear.toLocaleString()}</p>
            <p className="mt-2 text-xs text-muted">Sketch only. A real study measures components. Not tax advice. Year {year}.</p>
          </div>
        ) : null}
      </form>
      <div className="rounded-2xl border border-border bg-white p-5">
        <h2 className="font-heading text-xl font-semibold text-primary">Get a free preliminary analysis</h2>
        <p className="mt-2 text-sm text-muted">We will reply within one business day once email delivery is connected. The request is saved either way.</p>
        {asked || estimate ? (
          <div className="mt-4">
            <LeadForm
              type="cost_seg"
              submitLabel="Request the analysis"
              extra={{
                propertyType,
                purchasePrice: amount,
                yearPlaced: Number(year) || undefined,
                estimatedBenefit: estimate?.firstYear,
              }}
              success="Request saved. We will send the preliminary look within one business day when email is live."
            />
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted">Run the estimate first, then request the analysis.</p>
        )}
      </div>
    </div>
  );
}
