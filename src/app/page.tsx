import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, PhoneCall } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/site-header";
import { siteConfig } from "@/lib/site-config";

export default function Home() {
  return (
    <main className="flex min-h-full flex-col">
      <section className="relative min-h-[100svh] overflow-hidden text-white">
        <Image
          src="/images/taxlift-hero-home.jpg"
          alt="Quiet suburban home at golden hour"
          fill
          priority
          className="object-cover animate-soft-zoom"
          sizes="100vw"
        />
        <div className="grain-overlay absolute inset-0" />

        <div className="relative z-10 flex min-h-[100svh] flex-col">
          <SiteHeader tone="dark" />

          <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-end px-4 pb-16 pt-10 sm:px-6 lg:px-10 lg:pb-20">
            <p className="animate-fade-up font-heading text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
              {siteConfig.companyName}
            </p>
            <h1 className="animate-fade-up-delay mt-4 max-w-2xl font-heading text-2xl font-medium leading-tight text-white/95 sm:text-3xl lg:text-4xl">
              {siteConfig.tagline}
            </h1>
            <p className="animate-fade-up-delay-2 mt-4 max-w-xl text-base text-white/75 sm:text-lg">
              See if your home may be over-assessed, then enroll only if the savings are real.
            </p>
            <div className="animate-fade-up-delay-2 mt-8 flex flex-wrap items-center gap-3">
              <Link href="/calculator">
                <Button variant="cta" size="lg" className="h-12 px-7 text-base">
                  Check my savings
                </Button>
              </Link>
              <a href={`tel:${siteConfig.contact.tollFreePhone}`}>
                <Button
                  variant="outline"
                  size="lg"
                  className="h-12 border-white/35 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
                >
                  <PhoneCall className="mr-2 h-4 w-4" />
                  {siteConfig.contact.tollFreePhone}
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden px-4 py-16 sm:px-6 lg:px-10">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="font-heading text-sm font-semibold uppercase tracking-[0.18em] text-accent">
              Why homeowners stay
            </p>
            <h2 className="mt-3 font-heading text-3xl font-semibold tracking-tight text-primary sm:text-4xl">
              Appeal pressure without the paperwork panic.
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
              TaxLift reviews your noticed value against nearby homes, estimates the lift in savings,
              and keeps your appeal path simple year after year.
            </p>
            <ul className="mt-8 space-y-4 text-sm text-foreground">
              {[
                "No fee unless your taxes are lowered",
                "Georgia-first coverage with county-style estimates",
                "Clear comps so you can see the fairness case",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative">
            <div className="animate-float-soft absolute -left-4 -top-4 h-24 w-24 rounded-full bg-accent/20 blur-2xl" />
            <div className="relative overflow-hidden rounded-[1.5rem] border border-border shadow-[0_20px_60px_rgba(15,42,68,0.12)]">
              <Image
                src="/images/taxlift-neighborhood.jpg"
                alt="Leafy suburban neighborhood street"
                width={1200}
                height={800}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary/85 to-transparent p-5 text-white">
                <p className="font-heading text-lg font-semibold">Average client savings</p>
                <p className="mt-1 text-3xl font-bold">${siteConfig.stats.avgSavings.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-primary px-4 py-14 text-primary-foreground sm:px-6 lg:px-10">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-heading text-2xl font-semibold sm:text-3xl">
              Start with your address.
            </h2>
            <p className="mt-2 max-w-xl text-white/70">
              Instant mock estimate now. Live county and market data plugs in as accounts unlock.
            </p>
          </div>
          <Link href="/calculator">
            <Button variant="cta" size="lg" className="h-12 px-7">
              Open calculator
            </Button>
          </Link>
        </div>
      </section>
    </main>
  );
}
