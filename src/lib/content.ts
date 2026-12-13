import { siteConfig } from "@/lib/site-config";

export type NavItem = {
  label: string;
  href: string;
  items?: { label: string; href: string }[];
};

export const mainNav: NavItem[] = [
  {
    label: "Calculator",
    href: "/calculator",
    items: [
      { label: "Check my savings", href: "/calculator" },
      { label: "Property tax reduction", href: "/property-tax-reduction" },
    ],
  },
  {
    label: "Appeal services",
    href: "/services/residential",
    items: [
      { label: "Residential", href: "/services/residential" },
      { label: "Commercial", href: "/services/commercial" },
      { label: "Business personal property", href: "/services/bpp" },
      { label: "Cost segregation", href: "/services/cost-segregation" },
    ],
  },
  {
    label: "Resources",
    href: "/states",
    items: [
      { label: "Coverage by state", href: "/states" },
      { label: "Areas we serve", href: "/areas" },
      { label: "Appeal guide", href: "/guide" },
      { label: "How it works", href: "/how-it-works" },
      { label: "Blog", href: "/blog" },
      { label: "FAQs", href: "/faqs" },
      { label: "Video FAQs", href: "/video-faqs" },
    ],
  },
  {
    label: "About",
    href: "/about",
    items: [
      { label: "Pricing", href: "/pricing" },
      { label: "Consultants", href: "/team" },
      { label: "Testimonials", href: "/testimonials" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

export const howItWorks = [
  {
    step: "1",
    title: "Search for your property",
    body: "Enter the address on your assessment notice. HRTaxAppeal.com lines it up with nearby homes and a county-style tax rate.",
  },
  {
    step: "2",
    title: "Enroll if the savings are real",
    body: "Review the estimate, then enroll online. There is no card on file and no fee unless your taxes actually go down.",
  },
  {
    step: "3",
    title: "Sign your documents",
    body: "Authorize the appeal for the year you choose. Your portal keeps the status, the agreement, and next year's reminder.",
  },
];

export const programPoints = [
  "No fee unless your tax bill is reduced",
  "Enrollment online in a few minutes, with no credit card",
  "A yearly value review so a deadline is not missed because life got busy",
  "A client portal for status, documents, and evidence",
  "Help spotting homestead and other exemptions that belong on your notice",
];

export const processSteps = [
  "Enroll online",
  "Appeal filed",
  "Evidence prepared",
  "Negotiation with the assessor",
  "Board hearing if needed",
  "Further appeal only when it is worth it",
];

export const faqs = [
  {
    q: "What is a property tax appeal?",
    a: "It is a formal request asking the assessor to lower the value used to calculate your taxes. HRTaxAppeal.com compares your notice with similar properties and, if you enroll, prepares that request for you.",
  },
  {
    q: "Can a commercial property be appealed?",
    a: "Yes. Offices, retail, industrial, and multifamily parcels can be reviewed. Business personal property — equipment and furnishings taxed separately from the building — is a different filing.",
  },
  {
    q: "Is there a risk in appealing?",
    a: "The fee is contingent: if the tax bill does not go down, you do not pay HRTaxAppeal.com. Appeal rules vary by county, and a hearing can sometimes look at the whole value, so we only recommend filing when the comparable evidence supports it.",
  },
  {
    q: "What if the appeal is denied?",
    a: "You can stop there. When the record still supports a reduction, the next step may be a board hearing or a further appeal. HRTaxAppeal.com explains that choice before more work starts. You are not billed for a year with no reduction.",
  },
  {
    q: "When is the Georgia deadline?",
    a: "Georgia's working rule in HRTaxAppeal.com is 45 days from the date printed on the annual assessment notice. Always confirm the date on your own notice. Other states are listed as unverified until their rules are checked.",
  },
  {
    q: "Do I have to re-enroll every year?",
    a: `The ${siteConfig.programName} reviews active properties each year. You can opt out of the next cycle from the client portal.`,
  },
];

export const posts = [
  {
    slug: "how-to-read-an-assessment-notice",
    title: "How to read an assessment notice without getting lost",
    category: "Notices",
    date: "March 4, 2026",
    paragraphs: [
      "The number that drives your bill is rarely labeled in plain language. On a Georgia notice, look for the appraised or fair market value and the assessed value beside it. Georgia generally assesses real property at 40 percent of fair market value, then applies the local millage.",
      "Write down the notice date, the parcel or account number, and any exemption already applied. Those three details decide whether an appeal is even open, and they are what the calculator and enrollment form ask for first.",
      "If the market value is far above what similar homes nearby were appraised for, that gap is the start of a fairness case. Photos of needed repairs support it. A single online estimate does not.",
    ],
  },
  {
    slug: "what-a-comparable-actually-proves",
    title: "What a comparable property actually proves",
    category: "Evidence",
    date: "February 18, 2026",
    paragraphs: [
      "A comparable is a property the assessor should treat like yours: similar size, age, and use, close enough that a buyer would see them as substitutes. The useful figure is value per square foot, not the raw sale or appraisal alone.",
      "HRTaxAppeal.com's calculator takes the middle of those per-foot figures, multiplies by your living area, and compares the result with the value on your notice. If your notice is higher, the difference is the over-assessment we talk about. It is an estimate, not a ruling.",
      "You can add or remove comparables on the results page when you know a house is not really similar. The savings figure updates from the set you keep.",
    ],
  },
  {
    slug: "contingency-fees-without-surprises",
    title: "How a contingency fee stays boring on purpose",
    category: "Pricing",
    date: "January 9, 2026",
    paragraphs: [
      `HRTaxAppeal.com's fee is ${siteConfig.feePercent} percent of the tax dollars actually saved. Enrollment is free. A year with no reduction produces no invoice.`,
      "Savings means the difference in taxes, not the difference in market value. A large value cut on paper can still be a modest tax change after the assessment ratio and exemptions.",
      "The calculator shows both a before-fee estimate and an after-fee figure so the percentage is visible before you enroll.",
    ],
  },
];

export const testimonials = [
  {
    quote:
      "Sample note from a Gwinnett homeowner: the estimate matched the notice, enrollment took one sitting, and the portal showed the appeal as filed. Replace this with a real client once you have permission.",
    who: "Sample homeowner, Gwinnett County",
    kind: "Residential",
  },
  {
    quote:
      "Sample note from a small office owner: they wanted the commercial review separated from the house. The fee only showed up after the bill dropped. Replace this with a verified comment.",
    who: "Sample owner, Fulton County",
    kind: "Commercial",
  },
  {
    quote:
      "Sample note: the useful part was the deadline reminder and a place to upload repair photos, not another PDF in email. Marked as a sample until real testimonials are added.",
    who: "Sample client, Cobb County",
    kind: "Residential",
  },
];

export const services = [
  {
    slug: "residential",
    title: "Residential property tax appeals",
    lede: "Houses, townhomes, and condos reviewed against nearby homes on the assessor's roll.",
    points: [
      "Fairness comparison using living area, age, and noticed value",
      "Homestead and other exemptions checked against the notice",
      "Hearing support when the informal review does not resolve it",
    ],
  },
  {
    slug: "commercial",
    title: "Commercial property tax appeals",
    lede: "Income-producing property needs a different evidence file than a house. We treat it that way.",
    points: [
      "Rent, vacancy, and expense context alongside assessed value",
      "Separate enrollment from any residence you also own",
      "Georgia filings now; other states join the waitlist until rules are verified",
    ],
  },
  {
    slug: "bpp",
    title: "Business personal property",
    lede: "Furniture, fixtures, and equipment can be taxed apart from the building. That rendition deserves its own review.",
    points: [
      "Look for assets that were disposed, idled, or depreciated past the listed value",
      "Keep the real-estate appeal and the BPP filing from getting mixed together",
      "A consultant follows the county's rendition calendar",
    ],
  },
  {
    slug: "cost-segregation",
    title: "Cost segregation preview",
    lede: "A first-year depreciation sketch for property you recently placed in service. It is a preview, not a study.",
    points: [
      "Uses purchase price and property type to sketch accelerated depreciation",
      "Clearly labeled as an illustration, not an engineering-based study",
      "Request a preliminary analysis and a person follows up",
    ],
  },
];

export const teamRoles = [
  {
    title: "Residential appeals",
    body: "Reads notices, builds comparable sets, and prepares residential filings for Georgia counties in the active market.",
  },
  {
    title: "Commercial valuation",
    body: "Handles offices, retail, and multifamily with income and assessment evidence kept separate from homestead files.",
  },
  {
    title: "Client care",
    body: "Enrollment questions, evidence uploads, and deadline reminders. Named biographies will be added when consultants are appointed.",
  },
];

export const gaCounties = [
  "Gwinnett",
  "Fulton",
  "DeKalb",
  "Cobb",
  "Clayton",
  "Cherokee",
  "Forsyth",
  "Henry",
  "Hall",
  "Chatham",
];

export const states: { code: string; name: string; active: boolean }[] = [
  { code: "AL", name: "Alabama", active: false },
  { code: "AK", name: "Alaska", active: false },
  { code: "AZ", name: "Arizona", active: false },
  { code: "AR", name: "Arkansas", active: false },
  { code: "CA", name: "California", active: false },
  { code: "CO", name: "Colorado", active: false },
  { code: "CT", name: "Connecticut", active: false },
  { code: "DE", name: "Delaware", active: false },
  { code: "DC", name: "District of Columbia", active: false },
  { code: "FL", name: "Florida", active: false },
  { code: "GA", name: "Georgia", active: true },
  { code: "HI", name: "Hawaii", active: false },
  { code: "ID", name: "Idaho", active: false },
  { code: "IL", name: "Illinois", active: false },
  { code: "IN", name: "Indiana", active: false },
  { code: "IA", name: "Iowa", active: false },
  { code: "KS", name: "Kansas", active: false },
  { code: "KY", name: "Kentucky", active: false },
  { code: "LA", name: "Louisiana", active: false },
  { code: "ME", name: "Maine", active: false },
  { code: "MD", name: "Maryland", active: false },
  { code: "MA", name: "Massachusetts", active: false },
  { code: "MI", name: "Michigan", active: false },
  { code: "MN", name: "Minnesota", active: false },
  { code: "MS", name: "Mississippi", active: false },
  { code: "MO", name: "Missouri", active: false },
  { code: "MT", name: "Montana", active: false },
  { code: "NE", name: "Nebraska", active: false },
  { code: "NV", name: "Nevada", active: false },
  { code: "NH", name: "New Hampshire", active: false },
  { code: "NJ", name: "New Jersey", active: false },
  { code: "NM", name: "New Mexico", active: false },
  { code: "NY", name: "New York", active: false },
  { code: "NC", name: "North Carolina", active: false },
  { code: "ND", name: "North Dakota", active: false },
  { code: "OH", name: "Ohio", active: false },
  { code: "OK", name: "Oklahoma", active: false },
  { code: "OR", name: "Oregon", active: false },
  { code: "PA", name: "Pennsylvania", active: false },
  { code: "RI", name: "Rhode Island", active: false },
  { code: "SC", name: "South Carolina", active: false },
  { code: "SD", name: "South Dakota", active: false },
  { code: "TN", name: "Tennessee", active: false },
  { code: "TX", name: "Texas", active: false },
  { code: "UT", name: "Utah", active: false },
  { code: "VT", name: "Vermont", active: false },
  { code: "VA", name: "Virginia", active: false },
  { code: "WA", name: "Washington", active: false },
  { code: "WV", name: "West Virginia", active: false },
  { code: "WI", name: "Wisconsin", active: false },
  { code: "WY", name: "Wyoming", active: false },
];

export const videoFaqs = [
  {
    title: "What the calculator is comparing",
    transcript:
      "The calculator puts your noticed market value next to a value built from nearby properties. It then applies a typical assessment ratio and tax rate to estimate the tax difference. It does not file anything, and it does not include every exemption.",
  },
  {
    title: "What happens after you enroll",
    transcript:
      "You sign an authorization for the appeal year. HRTaxAppeal.com opens a file, asks for photos or a closing statement if they would help, and updates the status in your portal from new, to filed, to hearing or closed.",
  },
  {
    title: "How the fee is calculated",
    transcript: `The fee is ${siteConfig.feePercent} percent of tax savings that actually show up. If the assessor does not lower the bill, the fee is zero for that year. The results page shows an after-fee figure before you commit.`,
  },
];

export const guideChecklist = [
  "Find the notice date and the appeal deadline",
  "Copy the parcel or account number",
  "Note market value, assessed value, and exemptions",
  "List three to five similar properties",
  "Photograph deferred maintenance or damage",
  "Gather a closing statement or appraisal if you have one",
  "Decide whether the gap is large enough to file",
];

export const savingsExamples = [
  {
    kind: "Residential",
    place: "Illustrative Gwinnett house",
    detail: "Noticed value $486,000 against comps near $430,000. Estimated tax difference about $640 a year before the contingency fee.",
  },
  {
    kind: "Commercial",
    place: "Illustrative small office",
    detail: "Assessed value running ahead of similar occupied space. Estimated tax difference about $2,400 a year before the contingency fee.",
  },
];
