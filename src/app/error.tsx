"use client";

import { Button } from "@/components/ui/button";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-[50vh] w-full max-w-xl flex-col justify-center px-4">
      <h1 className="font-heading text-3xl font-semibold text-primary">Something broke on this page.</h1>
      <p className="mt-3 text-sm text-muted">Try again. If it keeps happening, use the contact page and mention what you clicked.</p>
      <Button type="button" className="mt-6 w-fit" onClick={() => reset()}>
        Try again
      </Button>
    </main>
  );
}
