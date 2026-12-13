export const siteConfig = {
  companyName: "HRTaxAppeal.com",
  tagline: "Georgia property tax appeals. You pay only if the bill goes down.",
  programName: "HRTaxAppeal.com Annual Appeal Program",
  contact: {
    tollFreePhone: "1-800-555-0145",
    localPhone: "1-404-555-0188",
    email: "support@hrtaxappeal.com",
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
