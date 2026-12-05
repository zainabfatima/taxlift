"use client";

import { useState } from "react";
import { videoFaqs } from "@/lib/content";

export function VideoFaqList() {
  const [open, setOpen] = useState(0);
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-4 px-4 py-12 sm:px-6 lg:px-10">
      {videoFaqs.map((item, index) => (
        <article key={item.title} className="rounded-2xl border border-border bg-white p-5">
          <button type="button" className="flex w-full items-center justify-between gap-4 text-left" onClick={() => setOpen(index)}>
            <span className="font-heading text-xl font-semibold text-primary">{item.title}</span>
            <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">Play</span>
          </button>
          {open === index ? <p className="mt-4 text-sm leading-relaxed text-muted">{item.transcript}</p> : null}
        </article>
      ))}
    </div>
  );
}
