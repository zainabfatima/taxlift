export type LocalAccount = {
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
};

export type LocalEnrollment = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  businessName: string;
  address: string;
  unit: string;
  city: string;
  state: string;
  zip: string;
  county: string;
  propertyType: string;
  appealYear: number;
  overAssessment: number;
  savings: number;
  offerCode: string;
  status: string;
  signedName: string;
  signedAt: string;
  stored: "supabase" | "local";
};

const ACCOUNT_KEY = "hrtaxappeal.account";
const ENROLL_KEY = "hrtaxappeal.enrollments";

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function readAccount(): LocalAccount | null {
  return readJson<LocalAccount | null>(ACCOUNT_KEY, null);
}

export function saveAccount(account: LocalAccount) {
  window.localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account));
}

export function clearAccount() {
  window.localStorage.removeItem(ACCOUNT_KEY);
}

export function readEnrollments(): LocalEnrollment[] {
  return readJson<LocalEnrollment[]>(ENROLL_KEY, []);
}

export function saveEnrollment(entry: LocalEnrollment) {
  const all = readEnrollments().filter((item) => item.id !== entry.id);
  all.unshift(entry);
  window.localStorage.setItem(ENROLL_KEY, JSON.stringify(all));
}

export function updateEnrollment(id: string, patch: Partial<LocalEnrollment>) {
  const all = readEnrollments().map((item) => (item.id === id ? { ...item, ...patch } : item));
  window.localStorage.setItem(ENROLL_KEY, JSON.stringify(all));
}
