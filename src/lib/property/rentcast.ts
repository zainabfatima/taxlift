import { PropertyLookupError } from "@/lib/property/errors";
import { normalizeAddress } from "@/lib/property/normalize";
import type {
  CompRecord,
  PropertyLookupResult,
  PropertyRecord,
  PropertyType,
  SaleRecord,
} from "@/lib/property/types";
import { estimateSavings } from "@/lib/property/calculator";

const GA_RATIO = 0.4;

type YearAmount = { year?: number; value?: number; land?: number; improvements?: number; total?: number };

type AvmComp = {
  id?: string;
  formattedAddress?: string;
  addressLine1?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  latitude?: number;
  longitude?: number;
  squareFootage?: number;
  bedrooms?: number;
  bathrooms?: number;
  yearBuilt?: number;
  price?: number;
  status?: string;
  distance?: number;
  listedDate?: string;
  removedDate?: string;
};

type AvmResponse = {
  comparables?: AvmComp[];
};

type RentcastProperty = {
  id?: string;
  formattedAddress?: string;
  addressLine1?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  county?: string;
  latitude?: number;
  longitude?: number;
  propertyType?: string;
  bedrooms?: number;
  bathrooms?: number;
  squareFootage?: number;
  lotSize?: number;
  yearBuilt?: number;
  assessorID?: string;
  legalDescription?: string;
  lastSaleDate?: string;
  lastSalePrice?: number;
  features?: {
    floorCount?: number;
    coolingType?: string;
    exteriorType?: string;
    garageType?: string;
    heatingType?: string;
    roofType?: string;
    architectureType?: string;
  };
  taxAssessments?: Record<string, YearAmount>;
  propertyTaxes?: Record<string, YearAmount>;
  history?: Record<string, { date?: string; price?: number }>;
  owner?: {
    names?: string[];
    mailingAddress?: { formattedAddress?: string };
  };
  ownerOccupied?: boolean;
};

function baseUrl() {
  return (process.env.RENTCAST_BASE_URL || "https://api.rentcast.io/v1").replace(/\/$/, "");
}

function latestEntry(bag: Record<string, YearAmount> | undefined) {
  if (!bag) return null;
  const years = Object.keys(bag)
    .map((key) => Number(key))
    .filter((year) => Number.isFinite(year))
    .sort((a, b) => b - a);
  if (years.length === 0) return null;
  const entry = bag[String(years[0])];
  if (!entry) return null;
  return { ...entry, year: entry.year ?? years[0] };
}

function milesBetween(lat1: number, lng1: number, lat2: number, lng2: number) {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 3958.8 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function mapPropertyType(value: string | undefined): PropertyType {
  switch (value) {
    case "Multi-Family":
    case "Apartment":
      return "multifamily";
    case "Single Family":
    case "Condo":
    case "Townhouse":
    case "Manufactured":
    case "Land":
      return "residential";
    default:
      return value ? "commercial" : "residential";
  }
}

/**
 * RentCast stores one county assessment figure. Georgia taxes 40% of fair market value.
 * A tax bill under 2% of that figure means the figure is market value; 2% or more means
 * it is already the taxable assessed value.
 */
function assessmentBasis(value: number, annualTax: number, sqft: number): "market" | "assessed" {
  if (value > 0 && annualTax > 0) {
    return annualTax / value >= 0.02 ? "assessed" : "market";
  }
  if (sqft > 0 && value / sqft >= 130) return "market";
  return "assessed";
}

function splitValues(recorded: number, basis: "market" | "assessed") {
  if (basis === "market") {
    return {
      market: Math.round(recorded),
      assessed: Math.round(recorded * GA_RATIO),
    };
  }
  return {
    assessed: Math.round(recorded),
    market: Math.round(recorded / GA_RATIO),
  };
}

async function rentcastGet<T>(path: string): Promise<T> {
  const key = process.env.RENTCAST_API_KEY?.trim();
  if (!key) {
    throw new PropertyLookupError("RentCast is not configured.", 500, "unavailable");
  }

  const res = await fetch(`${baseUrl()}${path}`, {
    headers: { Accept: "application/json", "X-Api-Key": key },
    cache: "no-store",
  });

  if (res.status === 404) {
    throw new PropertyLookupError("No property record found for that address.", 404, "not_found");
  }

  if (!res.ok) {
    let message = "Property data could not be loaded.";
    try {
      const body = (await res.json()) as { error?: string; message?: string };
      if (body.error === "billing/subscription-inactive") {
        message =
          "Live property records are unavailable because the RentCast subscription is not active. Activate it in the RentCast API dashboard, then search again.";
      } else if (body.message) {
        message = body.message;
      }
    } catch {
      // Keep the generic message when the error body is not JSON.
    }
    throw new PropertyLookupError(message, res.status === 403 ? 503 : 502, "unavailable");
  }

  return (await res.json()) as T;
}

function toProperty(record: RentcastProperty, basis: "market" | "assessed", annualTax: number): PropertyRecord {
  const assessment = latestEntry(record.taxAssessments);
  const recorded = assessment?.value ?? 0;
  const values = splitValues(recorded, basis);
  const landScale = basis === "assessed" ? 1 / GA_RATIO : 1;
  const baths = record.bathrooms ?? 0;
  const fullBaths = Math.floor(baths);
  const halfBaths = baths - fullBaths >= 0.5 ? 1 : 0;
  const street = record.addressLine1 || record.formattedAddress || "Unknown address";
  const sales: SaleRecord[] = Object.entries(record.history ?? {})
    .map(([key, sale]) => ({
      saleDate: (sale.date || key).slice(0, 10),
      salePrice: sale.price ?? 0,
      validationCode: "",
      bookPage: "",
      grantor: "",
      grantee: "",
    }))
    .filter((sale) => sale.salePrice > 0)
    .sort((a, b) => b.saleDate.localeCompare(a.saleDate));

  const assessed = values.assessed;
  const taxRate = assessed > 0 && annualTax > 0 ? annualTax / assessed : 0;

  return {
    id: `rentcast:${record.id || normalizeAddress(street)}`,
    parcelId: record.assessorID || "—",
    accountNumber: record.assessorID || "",
    normalizedAddress: normalizeAddress(record.formattedAddress || street),
    street,
    city: record.city || "",
    stateCode: "GA",
    zip: record.zipCode || "",
    county: record.county || "",
    propertyType: mapPropertyType(record.propertyType),
    propertyClass: record.propertyType || "Residential",
    legalDescription: record.legalDescription || "",
    acreage: record.lotSize ? Number((record.lotSize / 43560).toFixed(3)) : 0,
    taxDistrict: "",
    homesteadExemption: false,
    ownerName: record.owner?.names?.filter(Boolean).join(", ") || "",
    ownerMailingAddress: record.owner?.mailingAddress?.formattedAddress || "",
    lat: record.latitude ?? 0,
    lng: record.longitude ?? 0,
    marketValue: values.market,
    assessedValue: assessed,
    landValue: Math.round((assessment?.land ?? 0) * landScale),
    improvementValue: Math.round((assessment?.improvements ?? 0) * landScale),
    taxRate,
    assessmentRatio: GA_RATIO,
    assessmentYear: assessment?.year ?? new Date().getFullYear(),
    building: {
      occupancy: record.propertyType || "Residential",
      stories: record.features?.floorCount ?? 0,
      bedrooms: record.bedrooms ?? 0,
      fullBaths,
      halfBaths,
      totalBaths: baths,
      yearBuilt: record.yearBuilt ?? 0,
      livingSqft: record.squareFootage ?? 0,
      grossSqft: record.squareFootage ?? 0,
      basementSqft: 0,
      garage: record.features?.garageType || "",
      condition: "",
      grade: record.features?.architectureType || "",
      heating: record.features?.heatingType || "",
      ac: record.features?.coolingType || "",
      roofStructure: "",
      roofCover: record.features?.roofType || "",
      exteriorWalls: record.features?.exteriorType || "",
    },
    valuationHistory: assessment
      ? [
          {
            year: assessment.year ?? new Date().getFullYear(),
            changeReason: "County assessment",
            appraisedLand: Math.round((assessment.land ?? 0) * landScale),
            appraisedImprovement: Math.round((assessment.improvements ?? 0) * landScale),
            totalAppraised: values.market,
            assessedLand: Math.round((assessment.land ?? 0) * (basis === "market" ? GA_RATIO : 1)),
            assessedImprovement: Math.round((assessment.improvements ?? 0) * (basis === "market" ? GA_RATIO : 1)),
            totalAssessed: assessed,
          },
        ]
      : [],
    sales,
    source: "rentcast",
    raw: {
      rentcastId: record.id,
      valueBasis: basis,
      recordedAssessment: recorded,
      annualTax,
      ownerOccupied: record.ownerOccupied === true,
    },
  };
}

function toComp(record: RentcastProperty, subject: PropertyRecord, basis: "market" | "assessed"): CompRecord | null {
  const assessment = latestEntry(record.taxAssessments);
  const sqft = record.squareFootage ?? 0;
  const recorded = assessment?.value ?? 0;
  if (!record.id || sqft <= 0 || recorded <= 0) return null;
  if (record.latitude == null || record.longitude == null) return null;

  const values = splitValues(recorded, basis);
  const address = record.formattedAddress || [record.addressLine1, record.city, record.state, record.zipCode].filter(Boolean).join(", ");

  return {
    id: `rentcast:${record.id}`,
    address,
    marketValue: values.market,
    assessedValue: values.assessed,
    yearBuilt: record.yearBuilt ?? 0,
    buildingSqft: sqft,
    bedrooms: record.bedrooms ?? 0,
    baths: record.bathrooms ?? 0,
    valuePerSqft: Number((values.market / sqft).toFixed(2)),
    distanceMiles: Number(milesBetween(subject.lat, subject.lng, record.latitude, record.longitude).toFixed(2)),
    lat: record.latitude,
    lng: record.longitude,
  };
}

async function nearbyComps(subjectRecord: RentcastProperty, subject: PropertyRecord, basis: "market" | "assessed") {
  if (subject.lat === 0 && subject.lng === 0) return [];

  const collected: RentcastProperty[] = [];
  for (const radius of [1, 2]) {
    const params = new URLSearchParams({
      latitude: String(subject.lat),
      longitude: String(subject.lng),
      radius: String(radius),
      limit: "25",
    });
    if (subjectRecord.propertyType) params.set("propertyType", subjectRecord.propertyType);
    const batch = await rentcastGet<RentcastProperty[]>(`/properties?${params.toString()}`);
    collected.push(...(Array.isArray(batch) ? batch : []));
    const sized = uniqueComps(collected, subjectRecord, subject, basis, true);
    if (sized.length >= 4) return sized.slice(0, 8);
  }

  const sized = uniqueComps(collected, subjectRecord, subject, basis, true);
  if (sized.length >= 3) return sized.slice(0, 8);
  return uniqueComps(collected, subjectRecord, subject, basis, false).slice(0, 8);
}

function uniqueComps(
  records: RentcastProperty[],
  subjectRecord: RentcastProperty,
  subject: PropertyRecord,
  basis: "market" | "assessed",
  matchSize: boolean,
) {
  const subjectSqft = subject.building.livingSqft;
  const seen = new Set<string>();
  const comps: CompRecord[] = [];

  for (const record of records) {
    if (!record.id || record.id === subjectRecord.id || seen.has(record.id)) continue;
    const comp = toComp(record, subject, basis);
    if (!comp) continue;
    if (matchSize && subjectSqft > 0) {
      const ratio = comp.buildingSqft / subjectSqft;
      if (ratio < 0.75 || ratio > 1.25) continue;
    }
    seen.add(record.id);
    comps.push(comp);
  }

  return comps.sort((a, b) => a.distanceMiles - b.distanceMiles);
}

export async function lookupRentcastProperty(address: string): Promise<PropertyLookupResult> {
  const params = new URLSearchParams({ address });
  const matches = await rentcastGet<RentcastProperty[]>(`/properties?${params.toString()}`);
  const record = Array.isArray(matches) ? matches[0] : undefined;

  if (!record) {
    throw new PropertyLookupError("No property record found for that address.", 404, "not_found");
  }

  if (record.state && record.state !== "GA") {
    throw new PropertyLookupError(
      `Residential appeals are active in Georgia. This property is in ${record.state}.`,
      404,
      "unserved",
      record.state,
    );
  }

  const assessment = latestEntry(record.taxAssessments);
  const tax = latestEntry(record.propertyTaxes);
  const recorded = assessment?.value ?? 0;
  if (recorded <= 0) {
    throw new PropertyLookupError(
      "RentCast found this address, but the county assessment value is missing.",
      404,
      "not_found",
    );
  }

  const annualTax = tax?.total ?? 0;
  const basis = assessmentBasis(recorded, annualTax, record.squareFootage ?? 0);
  const property = toProperty(record, basis, annualTax);
  const sales = await saleComps(address, property);
  const valueMethod = sales.length >= 3 ? "sales" : "assessment";
  const comps = valueMethod === "sales" ? sales : await nearbyComps(record, property, basis);
  property.raw = { ...(property.raw ?? {}), valueMethod };

  return {
    property,
    comps,
    estimate: estimateSavings(property, comps),
    provider: "rentcast",
  };
}

function saleDateOf(comp: AvmComp) {
  const raw = comp.removedDate || comp.listedDate;
  if (!raw) return null;
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? null : date;
}

function isClosedSale(comp: AvmComp) {
  const status = (comp.status ?? "").toLowerCase();
  if (status.includes("active") || status.includes("pending")) return false;
  if (status.includes("sold") || status.includes("inactive") || status.includes("off")) return true;
  return Boolean(comp.removedDate || comp.price);
}

async function saleComps(address: string, subject: PropertyRecord): Promise<CompRecord[]> {
  const params = new URLSearchParams({
    address,
    compCount: "25",
    daysOld: "800",
    lookupSubjectAttributes: "true",
  });
  let avm: AvmResponse;
  try {
    avm = await rentcastGet<AvmResponse>(`/avm/value?${params.toString()}`);
  } catch {
    return [];
  }

  const year = subject.assessmentYear || new Date().getFullYear();
  const valuationDate = new Date(Date.UTC(year, 0, 1));
  const priorYear = new Date(Date.UTC(year - 1, 0, 1));
  const olderYear = new Date(Date.UTC(year - 2, 0, 1));
  const subjectSqft = subject.building.livingSqft;

  const candidates = (avm.comparables ?? [])
    .map((comp) => toSaleComp(comp, subject))
    .filter((comp): comp is CompRecord => comp !== null)
    .filter((comp) => {
      if (subjectSqft <= 0) return true;
      const ratio = comp.buildingSqft / subjectSqft;
      return ratio >= 0.75 && ratio <= 1.25;
    })
    .filter((comp) => {
      const built = subject.building.yearBuilt;
      if (!built || !comp.yearBuilt) return true;
      return Math.abs(comp.yearBuilt - built) <= 20;
    });

  const dated = candidates.filter((comp) => compSaleDate(comp) !== null);
  const beforeValuation = dated.filter((comp) => {
    const sold = compSaleDate(comp);
    return sold !== null && sold < valuationDate;
  });
  const priorCalendarYear = beforeValuation.filter((comp) => {
    const sold = compSaleDate(comp);
    return sold !== null && sold >= priorYear;
  });
  const twoYearWindow = beforeValuation.filter((comp) => {
    const sold = compSaleDate(comp);
    return sold !== null && sold >= olderYear;
  });

  const pool =
    priorCalendarYear.length >= 3
      ? priorCalendarYear
      : twoYearWindow.length >= 3
        ? twoYearWindow
        : beforeValuation.length >= 3
          ? beforeValuation
          : candidates;

  return pool
    .sort((a, b) => a.distanceMiles - b.distanceMiles)
    .slice(0, 5);
}

function compSaleDate(comp: CompRecord & { soldOn?: string }) {
  if (!comp.soldOn) return null;
  const date = new Date(comp.soldOn);
  return Number.isNaN(date.getTime()) ? null : date;
}

function toSaleComp(comp: AvmComp, subject: PropertyRecord): (CompRecord & { soldOn?: string }) | null {
  const sqft = comp.squareFootage ?? 0;
  const price = comp.price ?? 0;
  if (sqft <= 0 || price <= 0 || !isClosedSale(comp)) return null;
  const sold = saleDateOf(comp);
  const lat = comp.latitude ?? 0;
  const lng = comp.longitude ?? 0;
  const distance =
    typeof comp.distance === "number"
      ? comp.distance
      : lat && lng && subject.lat && subject.lng
        ? milesBetween(subject.lat, subject.lng, lat, lng)
        : 99;
  const address =
    comp.formattedAddress ||
    [comp.addressLine1, comp.city, comp.state, comp.zipCode].filter(Boolean).join(", ");

  return {
    id: `sale:${comp.id || address}`,
    address: address || "Comparable sale",
    marketValue: Math.round(price),
    assessedValue: Math.round(price * GA_RATIO),
    yearBuilt: comp.yearBuilt ?? 0,
    buildingSqft: sqft,
    bedrooms: comp.bedrooms ?? 0,
    baths: comp.bathrooms ?? 0,
    valuePerSqft: Number((price / sqft).toFixed(2)),
    distanceMiles: Number(distance.toFixed(2)),
    lat,
    lng,
    soldOn: sold ? sold.toISOString() : undefined,
  };
}
