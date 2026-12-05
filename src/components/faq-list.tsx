"use client";

import { useState } from "react";
import { faqs } from "@/lib/content";

export function FaqList({ items = faqs }: { items?: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="divide-y divide-border rounded-2xl border border-border bg-white">
      {items.map((item, index) => {
        const expanded = open === index;
        return (
          <div key={item.q}>
            <button
              type="button"
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
              aria-expanded={expanded}
              onClick={() => setOpen(expanded ? null : index)}
            >
              <span className="font-heading text-base font-semibold text-primary sm:text-lg">{item.q}</span>
              <span className="text-accent">{expanded ? "−" : "+"}</span>
            </button>
            {expanded ? <p className="px-5 pb-5 text-sm leading-relaxed text-muted">{item.a}</p> : null}
          </div>
        );
      })}
    </div>
  );
}
