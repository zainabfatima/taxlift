"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const tabs = [
  { id: "residential", label: "Residential" },
  { id: "commercial", label: "Commercial" },
  { id: "bpp", label: "Business property" },
  { id: "cost", label: "Cost segregation" },
] as const;

export function HeroSearch() {
  const router = useRouter();
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("residential");
  const [address, setAddress] = useState("");
  const [price, setPrice] = useState("");
  const [propertyType, setPropertyType] = useState("Office");

  function onSearch(event: React.FormEvent) {
    event.preventDefault();
    const query = address.trim();
    if (!query) return;
    const params = new URLSearchParams({ address: query, type: tab });
    router.push(`/calculator/results?${params.toString()}`);
  }

  function onCost(event: React.FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams({
      type: propertyType,
      price: price.replace(/[^0-9.]/g, ""),
    });
    router.push(`/services/cost-segregation?${params.toString()}`);
  }

  return (
    <div className="mt-8 max-w-2xl">
      <div className="flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-full px-3 py-1.5 text-sm font-semibold ${
              tab === item.id ? "bg-accent text-accent-foreground" : "bg-white/15 text-white hover:bg-white/25"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "cost" ? (
        <form onSubmit={onCost} className="surface-panel mt-4 grid gap-3 rounded-2xl p-3 sm:grid-cols-[1fr_1fr_auto]">
          <select
            value={propertyType}
            onChange={(event) => setPropertyType(event.target.value)}
            className="h-12 rounded-lg border border-border bg-white px-3 text-sm"
          >
            <option>Office</option>
            <option>Retail</option>
            <option>Industrial</option>
            <option>Multifamily</option>
            <option>Short-term rental</option>
          </select>
          <Input
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            inputMode="decimal"
            placeholder="Purchase price"
            className="h-12"
            required
          />
          <Button type="submit" variant="cta" className="h-12">
            Preview benefit
          </Button>
        </form>
      ) : (
        <form onSubmit={onSearch} className="surface-panel mt-4 flex flex-col gap-3 rounded-2xl p-3 sm:flex-row">
          <Input
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            placeholder="Enter a property address"
            className="h-12 border-0 bg-transparent shadow-none focus-visible:ring-0"
            aria-label="Property address"
          />
          <Button type="submit" variant="cta" className="h-12 px-6">
            Check now
          </Button>
        </form>
      )}
    </div>
  );
}
