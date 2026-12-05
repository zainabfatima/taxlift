import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-start px-4 py-20">
        <p className="text-sm font-semibold uppercase tracking-wide text-accent">404</p>
        <h1 className="mt-3 font-heading text-4xl font-semibold text-primary">That page is not on the site.</h1>
        <p className="mt-3 text-muted">The address may have changed. Start from the calculator or the homepage.</p>
        <div className="mt-6 flex gap-3">
          <Link href="/"><Button variant="outline">Back to home</Button></Link>
          <Link href="/calculator"><Button variant="cta">Check savings</Button></Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
