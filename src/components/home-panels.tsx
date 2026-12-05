"use client";

import { useState } from "react";
import { savingsExamples, testimonials } from "@/lib/content";

export function HomeExamples() {
  const [kind, setKind] = useState(savingsExamples[0].kind);
  const current = savingsExamples.find((item) => item.kind === kind) ?? savingsExamples[0];
  return (
    <div>
      <div className="flex gap-2">
        {savingsExamples.map((item) => (
          <button
            key={item.kind}
            type="button"
            onClick={() => setKind(item.kind)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
              kind === item.kind ? "bg-primary text-white" : "bg-white text-primary"
            }`}
          >
            {item.kind}
          </button>
        ))}
      </div>
      <div className="mt-4 rounded-2xl border border-border bg-white p-5">
        <p className="text-sm font-semibold text-accent">{current.place}</p>
        <p className="mt-2 text-base leading-relaxed text-foreground">{current.detail}</p>
        <p className="mt-3 text-xs text-muted">Illustrative only. Not a promise of savings on any particular parcel.</p>
      </div>
    </div>
  );
}

export function TestimonialRotator() {
  const [index, setIndex] = useState(0);
  const item = testimonials[index];
  return (
    <div className="rounded-2xl border border-border bg-white p-6">
      <p className="text-lg leading-relaxed text-primary">“{item.quote}”</p>
      <p className="mt-4 text-sm font-semibold text-primary">{item.who}</p>
      <p className="text-xs uppercase tracking-wide text-muted">{item.kind} · sample</p>
      <div className="mt-4 flex gap-2">
        {testimonials.map((entry, entryIndex) => (
          <button
            key={entry.who}
            type="button"
            aria-label={`Show testimonial ${entryIndex + 1}`}
            onClick={() => setIndex(entryIndex)}
            className={`h-2.5 w-2.5 rounded-full ${entryIndex === index ? "bg-accent" : "bg-border"}`}
          />
        ))}
      </div>
    </div>
  );
}
