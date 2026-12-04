export type PropertyType = "residential" | "commercial" | "multifamily" | "bpp";

export type DataSource = "mock" | "rentcast" | "county_import" | "manual";

export type AssessmentHistoryRow = {
  year: number;
  changeReason: string;
  appraisedLand: number;
  appraisedImprovement: number;
  totalAppraised: number;
  assessedLand: number;
  assessedImprovement: number;
  totalAssessed: number;
};

export type BuildingDetails = {
  occupancy: string;
  stories: number;
  bedrooms: number;
  fullBaths: number;
  halfBaths: number;
  totalBaths: number;
  yearBuilt: number;
  livingSqft: number;
  grossSqft: number;
  basementSqft: number;
  garage: string;
  condition: string;
  grade: string;
  heating: string;
  ac: string;
  roofStructure: string;
  roofCover: string;
  exteriorWalls: string;
};

export type SaleRecord = {
  saleDate: string;
  salePrice: number;
  validationCode: string;
  bookPage: string;
  grantor: string;
  grantee: string;
};

export type PropertyRecord = {
  id: string;
  parcelId: string;
  accountNumber: string;
  normalizedAddress: string;
  street: string;
  city: string;
  stateCode: "GA";
  zip: string;
  county: string;
  propertyType: PropertyType;
  propertyClass: string;
  legalDescription: string;
  acreage: number;
  taxDistrict: string;
  homesteadExemption: boolean;
  ownerName: string;
  ownerMailingAddress: string;
  lat: number;
  lng: number;
  marketValue: number;
  assessedValue: number;
  landValue: number;
  improvementValue: number;
  taxRate: number;
  assessmentRatio: number;
  assessmentYear: number;
  building: BuildingDetails;
  valuationHistory: AssessmentHistoryRow[];
  sales: SaleRecord[];
  source: DataSource;
  portalUrl?: string;
  raw?: Record<string, unknown>;
};

export type CompRecord = {
  id: string;
  address: string;
  marketValue: number;
  assessedValue: number;
  yearBuilt: number;
  buildingSqft: number;
  bedrooms: number;
  baths: number;
  valuePerSqft: number;
  distanceMiles: number;
  lat: number;
  lng: number;
};

export type SavingsEstimate = {
  assessmentYear: number;
  assessedValue: number;
  marketValue: number;
  indicatedMarketValue: number;
  indicatedAssessedValue: number;
  overAssessmentMarket: number;
  overAssessmentAssessed: number;
  estimatedAnnualTax: number;
  estimatedFairTax: number;
  estimatedTaxSavings: number;
  feePercent: number;
  estimatedClientSavingsAfterFee: number;
  confidence: "high" | "medium" | "low";
  notes: string[];
};

export type PropertyLookupResult = {
  property: PropertyRecord;
  comps: CompRecord[];
  estimate: SavingsEstimate;
  provider: DataSource;
};
