"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { gaCounties } from "@/lib/content";
import { saveAccount, saveEnrollment } from "@/lib/local-account";
import { siteConfig } from "@/lib/site-config";

type Props = {
  initialAddress?: string;
  initialOver?: string;
  initialSavings?: string;
  initialCounty?: string;
  initialCity?: string;
  initialState?: string;
  initialZip?: string;
};

const steps = ["Search for your property", "Enroll for savings", "Sign documents"];

export function EnrollmentWizard({
  initialAddress = "",
  initialOver = "",
  initialSavings = "",
  initialCounty = "",
  initialCity = "",
  initialState = "GA",
  initialZip = "",
}: Props) {
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);
  const [step, setStep] = useState(initialAddress ? 1 : 0);
  const [dirty, setDirty] = useState(false);
  const [address, setAddress] = useState(initialAddress);
  const [suggestions, setSuggestions] = useState<{ label: string; placeId: string }[]>([]);
  const [over, setOver] = useState(initialOver);
  const [savings, setSavings] = useState(initialSavings);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [another, setAnother] = useState(false);
  const [doneId, setDoneId] = useState<string | null>(null);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    businessName: "",
    unit: "",
    city: initialCity,
    state: initialState || "GA",
    zip: initialZip,
    county: initialCounty,
    propertyType: "residential",
    appealYear: String(siteConfig.appealYears.current),
    offerCode: "",
    consent: false,
    authorization: false,
    signedName: "",
  });

  useEffect(() => {
    const q = address.trim();
    if (step !== 0 || q.length < 3) return;
    const handle = window.setTimeout(async () => {
      const res = await fetch(`/api/property/suggest?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      const next = Array.isArray(data.suggestions) ? data.suggestions : [];
      setSuggestions(
        next
          .map((item: { label?: string; placeId?: string } | string) =>
            typeof item === "string" ? { label: item, placeId: "" } : { label: item.label ?? "", placeId: item.placeId ?? "" },
          )
          .filter((item: { label: string }) => item.label),
      );
    }, 180);
    return () => window.clearTimeout(handle);
  }, [address, step]);

  function setField<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setDirty(true);
    setForm((current) => ({ ...current, [key]: value }));
  }

  function goBack() {
    if (dirty && step > 0 && !window.confirm("Discard unsaved changes on this step?")) return;
    setStep((current) => Math.max(0, current - 1));
  }

  async function searchProperty(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      const res = await fetch(`/api/property/lookup?address=${encodeURIComponent(address)}`);
      const data = await res.json();
      if (res.ok && data.ok) {
        setOver(String(data.estimate?.overAssessmentMarket ?? ""));
        setSavings(String(data.estimate?.estimatedTaxSavings ?? ""));
        const ownerName = typeof data.property.ownerName === "string" ? data.property.ownerName.trim() : "";
        const ownerParts = ownerName.split(/\s+/).filter(Boolean);
        setForm((current) => ({
          ...current,
          firstName: current.firstName || ownerParts[0] || "",
          lastName: current.lastName || ownerParts.slice(1).join(" "),
          city: data.property.city,
          state: data.property.stateCode,
          zip: data.property.zip,
          county: data.property.county,
        }));
        setAddress(`${data.property.street}, ${data.property.city}, ${data.property.stateCode} ${data.property.zip}`);
      }
      setStep(1);
    } catch {
      setError("Lookup failed. You can still enter the address on the next step.");
    } finally {
      setPending(false);
    }
  }

  function startSignature(event: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    drawing.current = true;
    ctx.strokeStyle = "#0F2A44";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(event.clientX - rect.left, event.clientY - rect.top);
  }

  function moveSignature(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.lineTo(event.clientX - rect.left, event.clientY - rect.top);
    ctx.stroke();
  }

  async function finish(event: React.FormEvent) {
    event.preventDefault();
    if (!form.consent || !form.authorization) {
      setError("Consent and authorization are required.");
      return;
    }
    if (!form.signedName.trim()) {
      setError("Type your name to sign.");
      return;
    }
    setPending(true);
    setError(null);
    const signature = canvasRef.current?.toDataURL("image/png") ?? `typed:${form.signedName}`;
    const payload = {
      ...form,
      address,
      overAssessment: Number(over) || 0,
      savings: Number(savings) || 0,
      signature,
      signedName: form.signedName,
    };
    try {
      const res = await fetch("/api/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          address,
          savings: Number(savings) || 0,
          signature,
          appealYear: Number(form.appealYear),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Enrollment could not be saved.");
        setPending(false);
        return;
      }
      saveAccount({
        email: form.email.trim(),
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim(),
      });
      saveEnrollment({
        id: data.id,
        email: form.email.trim(),
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim(),
        businessName: form.businessName,
        address,
        unit: form.unit,
        city: form.city,
        state: form.state,
        zip: form.zip,
        county: form.county,
        propertyType: form.propertyType,
        appealYear: Number(form.appealYear),
        overAssessment: payload.overAssessment,
        savings: payload.savings,
        offerCode: form.offerCode,
        status: "Appeal filed",
        signedName: form.signedName,
        signedAt: new Date().toISOString(),
        stored: data.stored === "supabase" ? "supabase" : "local",
      });
      setDoneId(data.id);
      setAnother(true);
      setDirty(false);
    } catch {
      setError("Network error while enrolling.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <ol className="grid gap-3 sm:grid-cols-3">
        {steps.map((label, index) => (
          <li key={label} className={`rounded-2xl border px-4 py-3 ${index === step ? "border-accent bg-white" : "border-border bg-white/60"}`}>
            <p className="text-xs font-semibold uppercase tracking-wide text-accent">Step {index + 1}</p>
            <p className="mt-1 font-heading font-semibold text-primary">{label}</p>
          </li>
        ))}
      </ol>

      {error ? <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p> : null}

      {step === 0 ? (
        <form onSubmit={searchProperty} className="relative mt-8 rounded-2xl border border-border bg-white p-5">
          <h2 className="font-heading text-2xl font-semibold text-primary">Search for your property</h2>
          <p className="mt-2 text-sm text-muted">Start with the address on the assessment notice.</p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Input value={address} onChange={(event) => setAddress(event.target.value)} placeholder="Enter your property address" className="h-12" required />
            <Button type="submit" variant="cta" className="h-12" disabled={pending}>{pending ? "Searching…" : "Search"}</Button>
          </div>
          {suggestions.length > 0 ? (
            <ul className="mt-2 overflow-hidden rounded-xl border border-border">
              {suggestions.map((item) => (
                <li key={item.placeId || item.label}>
                  <button type="button" className="block w-full px-3 py-2 text-left text-sm hover:bg-background" onClick={() => { setAddress(item.label); setSuggestions([]); }}>
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </form>
      ) : null}

      {step === 1 ? (
        <form
          className="mt-8 grid gap-4 rounded-2xl border border-border bg-white p-5 sm:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!form.consent || !form.authorization) {
              setError("Check consent and authorization to continue.");
              return;
            }
            setError(null);
            setStep(2);
          }}
        >
          <div className="sm:col-span-2">
            <h2 className="font-heading text-2xl font-semibold text-primary">Enroll for property tax savings</h2>
            <p className="mt-2 text-sm text-muted">Free enrollment. No credit card. No fee unless your taxes are reduced.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Stat label="May be over-assessed by" value={over ? `$${Number(over).toLocaleString()}` : "—"} />
              <Stat label="Potential tax savings" value={savings ? `$${Number(savings).toLocaleString()}` : "—"} />
            </div>
          </div>
          <Input placeholder="First name" required value={form.firstName} onChange={(event) => setField("firstName", event.target.value)} />
          <Input placeholder="Last name" required value={form.lastName} onChange={(event) => setField("lastName", event.target.value)} />
          <Input type="email" placeholder="Email" required value={form.email} onChange={(event) => setField("email", event.target.value)} />
          <Input placeholder="Phone" required value={form.phone} onChange={(event) => setField("phone", event.target.value)} />
          <Input placeholder="Business name (optional)" value={form.businessName} onChange={(event) => setField("businessName", event.target.value)} />
          <Input placeholder="Offer or referral code (optional)" value={form.offerCode} onChange={(event) => setField("offerCode", event.target.value)} />
          <Input className="sm:col-span-2" placeholder="Street address" required value={address} onChange={(event) => { setDirty(true); setAddress(event.target.value); }} />
          <Input placeholder="Unit" value={form.unit} onChange={(event) => setField("unit", event.target.value)} />
          <Input placeholder="City" required value={form.city} onChange={(event) => setField("city", event.target.value)} />
          <Input placeholder="State" maxLength={2} required value={form.state} onChange={(event) => setField("state", event.target.value.toUpperCase())} />
          <Input placeholder="ZIP" required value={form.zip} onChange={(event) => setField("zip", event.target.value)} />
          <label className="grid gap-1 text-sm text-muted">
            County
            <select className="h-10 rounded-lg border border-border bg-white px-3 text-sm text-foreground" value={form.county} onChange={(event) => setField("county", event.target.value)} required>
              <option value="">Select a county</option>
              {gaCounties.map((county) => (
                <option key={county}>{county}</option>
              ))}
              {form.county && !gaCounties.includes(form.county) ? <option>{form.county}</option> : null}
            </select>
          </label>
          <label className="grid gap-1 text-sm text-muted">
            Property type
            <select className="h-10 rounded-lg border border-border bg-white px-3 text-sm text-foreground" value={form.propertyType} onChange={(event) => setField("propertyType", event.target.value)}>
              <option value="residential">Residential</option>
              <option value="commercial">Commercial</option>
              <option value="multifamily">Multifamily</option>
              <option value="bpp">Business personal property</option>
            </select>
          </label>
          <label className="grid gap-1 text-sm text-muted">
            Appeal year
            <select className="h-10 rounded-lg border border-border bg-white px-3 text-sm text-foreground" value={form.appealYear} onChange={(event) => setField("appealYear", event.target.value)}>
              <option value={siteConfig.appealYears.current}>{siteConfig.appealYears.current}</option>
              <option value={siteConfig.appealYears.next}>{siteConfig.appealYears.next}</option>
            </select>
          </label>
          <label className="flex items-start gap-2 text-sm text-foreground sm:col-span-2">
            <input type="checkbox" className="mt-1" checked={form.consent} onChange={(event) => setField("consent", event.target.checked)} />
            <span>
              I agree that HRTaxAppeal.com may call, text, and leave voicemails about this appeal. See the <Link href="/terms" className="underline">Terms</Link> and <Link href="/privacy" className="underline">Privacy</Link> pages.
            </span>
          </label>
          <label className="flex items-start gap-2 text-sm text-foreground sm:col-span-2">
            <input type="checkbox" className="mt-1" checked={form.authorization} onChange={(event) => setField("authorization", event.target.checked)} />
            <span>By continuing, I authorize HRTaxAppeal.com to file an appeal for this property and I agree to the program terms, including the {siteConfig.feePercent}% contingency fee.</span>
          </label>
          <div className="flex gap-3 sm:col-span-2">
            <Button type="button" variant="outline" onClick={goBack}>Back</Button>
            <Button type="submit" variant="cta">Continue to signing</Button>
          </div>
        </form>
      ) : null}

      {step === 2 && !another ? (
        <form onSubmit={finish} className="mt-8 rounded-2xl border border-border bg-white p-5">
          <h2 className="font-heading text-2xl font-semibold text-primary">Sign the authorization</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            You authorize HRTaxAppeal.com to prepare and file a property tax appeal for {address || "the property above"} for {form.appealYear}, and to speak with the assessor about that appeal. The fee is {siteConfig.feePercent}% of tax savings actually achieved. If taxes are not reduced, no fee is due for that year. This on-screen signature is stored with the time of signing. A confirmation email goes to the address you entered.
          </p>
          <canvas
            ref={canvasRef}
            width={640}
            height={160}
            className="mt-4 w-full max-w-xl touch-none rounded-xl border border-dashed border-border bg-background"
            onPointerDown={startSignature}
            onPointerMove={moveSignature}
            onPointerUp={() => { drawing.current = false; }}
            onPointerLeave={() => { drawing.current = false; }}
          />
          <p className="mt-2 text-xs text-muted">Draw a signature, and type your legal name below.</p>
          <div className="mt-4 grid gap-3 sm:max-w-md">
            <Input placeholder="Type your full name" required value={form.signedName} onChange={(event) => setField("signedName", event.target.value)} />
          </div>
          <div className="mt-4 flex gap-3">
            <Button type="button" variant="outline" onClick={goBack}>Back</Button>
            <Button type="submit" variant="cta" disabled={pending}>{pending ? "Saving…" : "Sign and enroll"}</Button>
          </div>
        </form>
      ) : null}

      {another ? (
        <div className="mt-8 rounded-2xl border border-border bg-white p-6">
          <h2 className="font-heading text-2xl font-semibold text-primary">You are enrolled</h2>
          <p className="mt-2 text-sm text-muted">Reference {doneId}. What happens next: the file is opened, evidence is requested if it would help, and status shows in your portal.</p>
          <p className="mt-4 font-medium text-primary">Would you like to add another property?</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setAnother(false);
                setDoneId(null);
                setAddress("");
                setOver("");
                setSavings("");
                setStep(0);
              }}
            >
              Add another
            </Button>
            <Button type="button" variant="cta" onClick={() => router.push("/portal")}>Continue to portal</Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-background px-4 py-3">
      <p className="text-xs uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 font-heading text-xl font-semibold text-primary">{value}</p>
    </div>
  );
}
