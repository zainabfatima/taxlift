"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  clearAccount,
  readAccount,
  readEnrollments,
  saveAccount,
  updateEnrollment,
  type LocalAccount,
  type LocalEnrollment,
} from "@/lib/local-account";
import { createClient } from "@/lib/supabase/client";

const pipeline = ["New", "Evidence requested", "Appeal filed", "Under review", "Hearing scheduled", "Settled", "Closed"];

export function PortalApp() {
  const [account, setAccount] = useState<LocalAccount | null>(null);
  const [rows, setRows] = useState<LocalEnrollment[]>([]);
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState("");
  const [note, setNote] = useState<string | null>(null);

  function refresh() {
    const current = readAccount();
    setAccount(current);
    const all = readEnrollments();
    setRows(current ? all.filter((row) => row.email.toLowerCase() === current.email.toLowerCase()) : []);
    setReady(true);
  }

  useEffect(() => {
    refresh();
  }, []);

  async function login(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed.includes("@")) return;
    const existing = readEnrollments().find((row) => row.email.toLowerCase() === trimmed.toLowerCase());
    saveAccount({
      email: trimmed,
      firstName: existing?.firstName ?? "",
      lastName: existing?.lastName ?? "",
      phone: existing?.phone ?? "",
    });
    try {
      const supabase = createClient();
      await supabase.auth.signInWithOtp({ email: trimmed });
      setNote("If email delivery is configured, a sign-in link is on its way. This browser is signed in for your enrollments now.");
    } catch {
      setNote("Signed in on this browser. Email delivery is not active yet.");
    }
    setEmail("");
    refresh();
  }

  if (!ready) return <p className="px-4 py-10 text-sm text-muted">Loading your portal…</p>;

  if (!account) {
    return (
      <div className="mx-auto w-full max-w-lg px-4 py-12">
        <h1 className="font-heading text-4xl font-semibold text-primary">Client login</h1>
        <p className="mt-3 text-sm text-muted">Use the email from enrollment. Appeals saved in this browser appear immediately.</p>
        <form onSubmit={login} className="mt-6 grid gap-3">
          <Input type="email" required placeholder="Email" value={email} onChange={(event) => setEmail(event.target.value)} />
          <Button type="submit" variant="cta">Email me a link</Button>
        </form>
        {note ? <p className="mt-3 text-sm text-muted">{note}</p> : null}
        <p className="mt-6 text-sm">
          New here? <Link href="/enrollment" className="font-semibold text-primary underline">Enroll a property</Link>
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted">Signed in as {account.email}</p>
          <h1 className="font-heading text-4xl font-semibold text-primary">Your appeals</h1>
        </div>
        <div className="flex gap-2">
          <Link href="/enrollment"><Button variant="cta" size="sm">Add a property</Button></Link>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              clearAccount();
              refresh();
            }}
          >
            Log out
          </Button>
        </div>
      </div>
      {note ? <p className="mt-4 text-sm text-muted">{note}</p> : null}

      <form
        className="mt-6 grid gap-3 rounded-2xl border border-border bg-white p-4 sm:grid-cols-4"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          saveAccount({
            email: account.email,
            firstName: String(data.get("firstName") || ""),
            lastName: String(data.get("lastName") || ""),
            phone: String(data.get("phone") || ""),
          });
          refresh();
        }}
      >
        <Input name="firstName" placeholder="First name" defaultValue={account.firstName} />
        <Input name="lastName" placeholder="Last name" defaultValue={account.lastName} />
        <Input name="phone" placeholder="Phone" defaultValue={account.phone} />
        <Button type="submit" variant="outline">Save profile</Button>
      </form>

      {rows.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-border bg-white p-6 text-sm text-muted">
          No appeals on this browser yet. <Link href="/calculator" className="font-semibold text-primary underline">Check an address</Link> and enroll.
        </p>
      ) : (
        <div className="mt-8 grid gap-4">
          {rows.map((row) => (
            <article key={row.id} className="rounded-2xl border border-border bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-heading text-xl font-semibold text-primary">{row.address}</h2>
                  <p className="text-sm text-muted">{row.county} · {row.propertyType} · {row.appealYear}</p>
                </div>
                <p className="text-sm font-semibold text-success">
                  Estimated savings {row.savings ? `$${row.savings.toLocaleString()}` : "—"}
                </p>
              </div>
              <ol className="mt-4 flex flex-wrap gap-2">
                {pipeline.map((stage) => (
                  <li
                    key={stage}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      stage === row.status ? "bg-accent text-accent-foreground" : "bg-background text-muted"
                    }`}
                  >
                    {stage}
                  </li>
                ))}
              </ol>
              <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-muted">Over-assessment</dt>
                  <dd>${row.overAssessment.toLocaleString()}</dd>
                </div>
                <div>
                  <dt className="text-muted">Signed</dt>
                  <dd>{row.signedName || "—"} · {row.signedAt ? new Date(row.signedAt).toLocaleDateString() : "—"}</dd>
                </div>
                <div>
                  <dt className="text-muted">Record</dt>
                  <dd>{row.stored === "supabase" ? "Saved to the database" : "Saved on this browser"}</dd>
                </div>
              </dl>
              <div className="mt-4 text-sm text-muted">
                <p className="font-semibold text-primary">Documents</p>
                <p>Service agreement signed on screen{row.signedName ? ` by ${row.signedName}` : ""}.</p>
                <p className="mt-2 font-semibold text-primary">Evidence</p>
                <p>Upload photos of damage, repair estimates, a closing statement, or an appraisal when asked. File upload to storage is not connected yet — reply from the contact page and we will attach them to the file.</p>
                <p className="mt-2">Message: your {row.appealYear} appeal is in status “{row.status}”.</p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    updateEnrollment(row.id, { status: "Opted out of next year" });
                    refresh();
                  }}
                >
                  Opt out of next year
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
