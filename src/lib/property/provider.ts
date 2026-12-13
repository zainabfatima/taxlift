import { estimateSavings } from "@/lib/property/calculator";
import { PropertyLookupError } from "@/lib/property/errors";
import {
  MOCK_CATALOG,
  MOCK_COMPS,
  MOCK_SUBJECT,
} from "@/lib/property/mock-data";
import { addressTokens, normalizeAddress } from "@/lib/property/normalize";
import { lookupRentcastProperty } from "@/lib/property/rentcast";
import type { CompRecord, PropertyLookupResult, PropertyRecord } from "@/lib/property/types";

function scoreProperty(query: string, property: PropertyRecord): number {
  const q = normalizeAddress(query);
  const target = property.normalizedAddress;
  if (q === target) return 100;
  if (target.includes(q) || q.includes(target)) return 90;

  const qTokens = addressTokens(query);
  const tTokens = new Set(addressTokens(target));
  const hits = qTokens.filter((t) => tTokens.has(t)).length;
  return hits * 12;
}

function compsFor(property: PropertyRecord): CompRecord[] {
  if (property.id === MOCK_SUBJECT.id) return MOCK_COMPS;

  // Synthetic comps near the subject size/value for demo parcels.
  const basePsf = property.marketValue / Math.max(property.building.livingSqft, 1);
  return [0.92, 0.88, 0.95, 1.05, 0.9].map((factor, index) => {
    const buildingSqft = Math.round(property.building.livingSqft * (0.9 + index * 0.03));
    const marketValue = Math.round(basePsf * factor * buildingSqft);
    return {
      id: `${property.id}-comp-${index + 1}`,
      address: `${100 + index} Nearby Sample Rd, ${property.city}, ${property.stateCode} ${property.zip}`,
      marketValue,
      assessedValue: Math.round(marketValue * property.assessmentRatio),
      yearBuilt: property.building.yearBuilt - (index % 3),
      buildingSqft,
      bedrooms: property.building.bedrooms,
      baths: property.building.totalBaths,
      valuePerSqft: Number((marketValue / buildingSqft).toFixed(2)),
      distanceMiles: Number((0.2 + index * 0.15).toFixed(2)),
      lat: property.lat + index * 0.001,
      lng: property.lng - index * 0.001,
    } satisfies CompRecord;
  });
}

export function lookupMockProperty(address: string): PropertyLookupResult | null {
  const cleaned = address.trim();
  if (cleaned.length < 5) return null;

  const ranked = MOCK_CATALOG.map((property) => ({
    property,
    score: scoreProperty(cleaned, property),
  })).sort((a, b) => b.score - a.score);

  const best = ranked[0];
  if (!best || best.score < 24) {
    // Soft fallback: still return the primary Gwinnett demo parcel for GA-looking queries.
    const tokens = addressTokens(cleaned);
    const looksGa =
      tokens.includes("ga") ||
      tokens.includes("lawrenceville") ||
      tokens.includes("gwinnett") ||
      tokens.includes("atlanta") ||
      tokens.includes("duluth");
    if (!looksGa) return null;

    const property = MOCK_SUBJECT;
    const comps = compsFor(property);
    return {
      property,
      comps,
      estimate: estimateSavings(property, comps),
      provider: "mock",
    };
  }

  const property = best.property;
  const comps = compsFor(property);
  return {
    property,
    comps,
    estimate: estimateSavings(property, comps),
    provider: "mock",
  };
}

export function suggestAddresses(keyword: string): string[] {
  const q = keyword.trim().toLowerCase();
  if (q.length < 2) return [];
  return MOCK_CATALOG.map(
    (property) =>
      `${property.street}, ${property.city}, ${property.stateCode} ${property.zip}`,
  )
    .filter((label) => label.toLowerCase().includes(q))
    .slice(0, 6);
}

export async function lookupProperty(address: string): Promise<PropertyLookupResult> {
  const key = process.env.RENTCAST_API_KEY?.trim();
  if (key) return lookupRentcastProperty(address);

  const mock = lookupMockProperty(address);
  if (mock) return mock;

  throw new PropertyLookupError(
    "No matching Georgia property found. Try a full street address.",
    404,
    "not_found",
  );
}
