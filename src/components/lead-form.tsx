"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type LeadFormProps = {
  type: string;
  submitLabel?: string;
  mode?: "contact" | "waitlist" | "notify";
  extra?: Record<string, string | number | undefined>;
  success?: string;
};

export function LeadForm({
  type,
  submitLabel = "Send",
  mode = "contact",
  extra,
  success = "Received. A person will follow up if this request needs a reply.",
}: LeadFormProps) {
  const [state, setState] = useState<"idle" | "sending" | "ok" | "err">("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setState("sending");
    setError(null);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, ...extra, ...data }),
      });
      const payload = await res.json();
      if (!res.ok || !payload.ok) {
        setState("err");
        setError(payload.error ?? "Could not send that.");
        return;
      }
      setState("ok");
      form.reset();
    } catch {
      setState("err");
      setError("Network error. Try again.");
    }
  }

  if (state === "ok") {
    return <p className="rounded-xl border border-success/30 bg-white px-4 py-3 text-sm text-success">{success}</p>;
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-3">
      {mode === "contact" ? (
        <>
          <Input name="name" placeholder="Name" required />
          <Input name="email" type="email" placeholder="Email" required />
          <Input name="phone" placeholder="Phone" required={type === "callback"} />
          <textarea
            name="message"
            placeholder="How can we help?"
            className="min-h-28 rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
        </>
      ) : (
        <>
          <Input name="email" type="email" placeholder="Email" required />
          <Input name="state" placeholder="State code, such as GA" maxLength={2} defaultValue={extra?.state ? String(extra.state) : ""} />
        </>
      )}
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <Button type="submit" variant="cta" disabled={state === "sending"}>
        {state === "sending" ? "Sending…" : submitLabel}
      </Button>
    </form>
  );
}
