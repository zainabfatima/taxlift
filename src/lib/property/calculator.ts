import { siteConfig } from "@/lib/site-config";
import { MOCK_SUMMARY_SEED } from "@/lib/property/mock-data";
import type { CompRecord, PropertyRecord, SavingsEstimate } from "@/lib/property/types";

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

export function estimateSavings(
  property: PropertyRecord,
  comps: CompRecord[],
): SavingsEstimate {
  const raw = property.raw ?? {};
  const seededMarket =
    typeof raw.calculatorMarketValue === "number"
      ? raw.calculatorMarketValue
      : property.marketValue;
  const seededAssessed =
    typeof raw.calculatorAssessedValue === "number"
      ? raw.calculatorAssessedValue
      : property.assessedValue;
  const livingSqft =
    typeof raw.gbaFromSeed === "number" && raw.gbaFromSeed > 0
      ? raw.gbaFromSeed
      : property.building.livingSqft || 1;

  const compPsf = comps.map((c) => c.valuePerSqft).filter((v) => v > 0);
  const live = property.source === "rentcast";
  const indicatedPsf =
    compPsf.length > 0
      ? median(compPsf)
      : live
        ? seededMarket / livingSqft
        : MOCK_SUMMARY_SEED.estComparableValuePsf;

  const indicatedMarketValue = Math.round(indicatedPsf * livingSqft);
  const indicatedAssessedValue = Math.round(
    indicatedMarketValue * property.assessmentRatio,
  );

  const overAssessmentMarket = Math.max(0, seededMarket - indicatedMarketValue);
  const overAssessmentAssessed = Math.max(
    0,
    seededAssessed - indicatedAssessedValue,
  );

  const effectiveRate =
    property.taxRate > 0
      ? property.taxRate
      : live
        ? 0
        : MOCK_SUMMARY_SEED.stateTaxRatePercent / 100;

  // Prefer assessed-value tax math (GA taxes assessed value at ~40% of market).
  const estimatedAnnualTax = Math.round(seededAssessed * effectiveRate);
  const estimatedFairTax = Math.round(indicatedAssessedValue * effectiveRate);
  let estimatedTaxSavings = Math.max(0, estimatedAnnualTax - estimatedFairTax);

  // The seeded demo parcel keeps its published sample savings. Live records do not.
  if (!live && property.id === "mock-ga-gwinnett-r7082-237") {
    estimatedTaxSavings = Math.round(MOCK_SUMMARY_SEED.potentialTaxSavings);
  }

  const overPct =
    seededMarket > 0 ? (overAssessmentMarket / seededMarket) * 100 : 0;

  const feePercent = siteConfig.feePercent;
  const estimatedClientSavingsAfterFee = Math.round(
    estimatedTaxSavings * (1 - feePercent / 100),
  );

  const notes: string[] = [
    `Assessment ratio modeled at ${(property.assessmentRatio * 100).toFixed(0)}% (Georgia).`,
    `Comparable PSF median ≈ $${indicatedPsf.toFixed(2)}.`,
  ];

  if (overPct > 0) {
    notes.push(`Modeled over-assessment ≈ ${overPct.toFixed(1)}% of noticed market value.`);
  }

  if (live) {
    if (property.raw?.valueMethod === "sales") {
      notes.push(
        "Indicated value uses the median sale price per square foot of similar homes that sold before January 1 of the assessment year. The appeal targets that fair market value. Georgia then assesses 40% of it.",
      );
    } else {
      notes.push(
        "Fewer than three usable sales were found before the valuation date, so the indicated value falls back to nearby county assessments.",
      );
    }
    const basis = property.raw?.valueBasis;
    notes.push(
      basis === "market"
        ? "County figure treated as fair market value. Georgia assessed value is 40% of that."
        : "County figure treated as the taxable assessed value. Market value is that amount divided by Georgia's 40% ratio.",
    );
    if (property.taxRate <= 0) {
      notes.push("No property-tax amount was returned, so the savings estimate is $0.");
    }
    if (compPsf.length === 0) {
      notes.push("No nearby assessed comparables were returned.");
    }
    notes.push("County assessment records via RentCast. Caps and exemptions may change the bill. This is not an official assessor determination.");
  } else {
    notes.push("Mock/county-seeded estimate — not an official assessor determination.");
  }

  return {
    assessmentYear: property.assessmentYear,
    assessedValue: seededAssessed,
    marketValue: seededMarket,
    indicatedMarketValue,
    indicatedAssessedValue,
    overAssessmentMarket,
    overAssessmentAssessed,
    estimatedAnnualTax,
    estimatedFairTax,
    estimatedTaxSavings,
    feePercent,
    estimatedClientSavingsAfterFee,
    confidence: comps.length >= 3 ? "high" : comps.length > 0 ? "medium" : "low",
    notes,
  };
}
