export const siteConfig = {
  companyName: "TaxLift",
  tagline: "Lift the weight off your property taxes.",
  programName: "TaxLift Annual Appeal Program",
  contact: {
    tollFreePhone: "1-800-555-0145",
    localPhone: "1-404-555-0188",
    email: "support@taxlift.example",
  },
  feePercent: 35,
  servedStates: ["GA"],
  stats: {
    appealsFiled: 1250,
    avgSavings: 1840,
    clientSatisfaction: 97,
  },
  appealYears: {
    current: 2026,
    next: 2027,
  },
  offices: [
    {
      city: "Atlanta",
      state: "GA",
      addressLine: "Placeholder office address",
    },
  ],
  socialLinks: {
    linkedin: "#",
    facebook: "#",
    youtube: "#",
  },
} as const;
