import Image from "next/image";
import Link from "next/link";
import { Briefcase, CalendarClock, CheckCircle2, ClipboardList } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { HeroSearch } from "@/components/hero-search";
import { FaqList } from "@/components/faq-list";
import { LeadForm } from "@/components/lead-form";
import { HomeExamples, TestimonialRotator } from "@/components/home-panels";
import { Button } from "@/components/ui/button";
import { howItWorks, posts, processSteps, programPoints } from "@/lib/content";
import { siteConfig } from "@/lib/site-config";

export default function Home() {
  return (
    <main className="flex min-h-full flex-col">
      <SiteHeader />
      <section className="relative min-h-[78svh] overflow-hidden text-white">
        <Image
          src="/images/taxlift-hero-home.jpg"
          alt="Quiet suburban home at golden hour"
          fill
          priority
          className="object-cover animate-soft-zoom"
          sizes="100vw"
        />
        <div className="grain-overlay absolute inset-0" />
        <div className="relative z-10 mx-auto flex min-h-[78svh] w-full max-w-6xl flex-col justify-end px-4 pb-16 pt-12 sm:px-6 lg:px-10">
          <p className="font-heading text-sm font-semibold uppercase tracking-[0.18em] text-white/70">Property tax appeals</p>
          <h1 className="mt-3 max-w-3xl font-heading text-4xl font-semibold leading-tight sm:text-6xl">
            Are you paying more property tax than the house next door?
          </h1>
          <p className="mt-4 max-w-xl text-base text-white/80 sm:text-lg">
            Check the fairness of the value on your notice. When the savings are real, we file the appeal inside the week you already have.
          </p>
          <HeroSearch />
        </div>
      </section>

      <section className="bg-primary px-4 py-4 text-sm text-white sm:px-6 lg:px-10">
        <p className="mx-auto w-full max-w-6xl">
          Residential appeals are open in Georgia. Other states can join the waitlist while their rules are verified.{" "}
          <Link href="/areas" className="font-semibold text-accent">
            See areas we serve.
          </Link>
        </p>
      </section>

      <section className="px-4 py-16 sm:px-6 lg:px-10">
        <div className="mx-auto grid w-full max-w-6xl overflow-hidden rounded-[1.75rem] bg-primary text-white shadow-xl lg:grid-cols-[1.15fr_0.85fr]">
          <div className="p-8 sm:p-12">
            <p className="font-heading text-sm font-semibold uppercase tracking-[0.18em] text-accent">Built for a full calendar</p>
            <h2 className="mt-3 font-heading text-3xl font-semibold leading-tight sm:text-5xl">The county will not wait for a free afternoon.</h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80">
              Work, school pickup, and the rest of the week already own your hours. An appeal still needs a deadline, a form, and recent sales. HRTaxAppeal.com carries that work around the schedule you already have. You enroll once. We watch the window and file.
            </p>
            <Link href="/calculator" className="mt-8 inline-block">
              <Button variant="cta" size="lg">See if the savings are real</Button>
            </Link>
          </div>
          <ul className="grid content-center gap-4 bg-white/5 p-8 sm:p-10">
            {[
              { icon: CalendarClock, title: "We watch the filing window", body: "The notice date starts a short clock. That clock stays on our desk, even in a packed week." },
              { icon: ClipboardList, title: "The paperwork stays with us", body: "Recent sales, the county form, and the hearing record stay on our side of the desk." },
              { icon: Briefcase, title: "You stay where you need to be", body: "A few minutes to enroll. After that, status lives in your portal. No office visit to get started." },
            ].map((item) => (
              <li key={item.title} className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary">
                  <item.icon className="h-5 w-5" />
                </span>
                <span>
                  <span className="block font-heading text-base font-semibold">{item.title}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-white/75">{item.body}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="px-4 pb-16 sm:px-6 lg:px-10">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="font-heading text-sm font-semibold uppercase tracking-[0.18em] text-accent">Why homeowners stay</p>
            <h2 className="mt-3 font-heading text-3xl font-semibold text-primary sm:text-4xl">Yes, HRTaxAppeal.com can carry the appeal.</h2>
            <ul className="mt-6 space-y-3">
              {programPoints.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="relative overflow-hidden rounded-[1.5rem] border border-border">
            <Image src="/images/taxlift-neighborhood.jpg" alt="Leafy suburban street" width={1200} height={800} className="h-full w-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary/85 to-transparent p-5 text-white">
              <p className="text-sm">Average illustrated client savings</p>
              <p className="font-heading text-3xl font-bold">${siteConfig.stats.avgSavings.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white px-4 py-16 sm:px-6 lg:px-10">
        <div className="mx-auto w-full max-w-6xl">
          <h2 className="font-heading text-3xl font-semibold text-primary">How it works</h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {howItWorks.map((item) => (
              <li key={item.step} className="rounded-2xl border border-border p-5">
                <p className="font-heading text-3xl font-bold text-accent">{item.step}</p>
                <h3 className="mt-2 font-heading text-xl font-semibold text-primary">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6 lg:px-10">
        <div className="mx-auto grid w-full max-w-6xl gap-10 lg:grid-cols-2">
          <div>
            <h2 className="font-heading text-3xl font-semibold text-primary">{siteConfig.programName}</h2>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Each year we review the noticed value, file when the evidence supports it, prepare the record, and talk with the assessor. A board hearing comes next if the informal review stalls. Further appeals happen only when they are worth the cost. You pay nothing in a year with no reduction.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Enrollment is free. There is no upfront fee and no flat annual charge. The only fee is {siteConfig.feePercent}% of the tax dollars actually saved.
            </p>
          </div>
          <div>
            <h3 className="font-heading text-xl font-semibold text-primary">The path of a file</h3>
            <ol className="mt-4 space-y-3">
              {processSteps.map((step, index) => (
                <li key={step} className="flex gap-3 text-sm">
                  <span className="font-heading font-bold text-accent">{index + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="bg-primary px-4 py-12 text-white sm:px-6 lg:px-10">
        <dl className="mx-auto grid w-full max-w-6xl gap-6 sm:grid-cols-3">
          <div>
            <dt className="text-sm text-white/70">Appeals prepared</dt>
            <dd className="font-heading text-4xl font-bold">{siteConfig.stats.appealsFiled.toLocaleString()}</dd>
          </div>
          <div>
            <dt className="text-sm text-white/70">Average illustrated savings</dt>
            <dd className="font-heading text-4xl font-bold">${siteConfig.stats.avgSavings.toLocaleString()}</dd>
          </div>
          <div>
            <dt className="text-sm text-white/70">Clients who would return</dt>
            <dd className="font-heading text-4xl font-bold">{siteConfig.stats.clientSatisfaction}%</dd>
          </div>
        </dl>
        <p className="mx-auto mt-4 w-full max-w-6xl text-xs text-white/50">Placeholder figures until live results replace them.</p>
      </section>

      <section className="px-4 py-16 sm:px-6 lg:px-10">
        <div className="mx-auto grid w-full max-w-6xl gap-10 lg:grid-cols-2">
          <div>
            <h2 className="font-heading text-3xl font-semibold text-primary">Examples after an appeal</h2>
            <div className="mt-6">
              <HomeExamples />
            </div>
          </div>
          <div>
            <h2 className="font-heading text-3xl font-semibold text-primary">From clients</h2>
            <div className="mt-6">
              <TestimonialRotator />
            </div>
            <Link href="/testimonials" className="mt-4 inline-block text-sm font-semibold text-primary">
              Read more
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-white px-4 py-16 sm:px-6 lg:px-10">
        <div className="mx-auto flex w-full max-w-6xl items-end justify-between gap-4">
          <h2 className="font-heading text-3xl font-semibold text-primary">From the journal</h2>
          <Link href="/blog" className="text-sm font-semibold text-primary">View more</Link>
        </div>
        <div className="mx-auto mt-6 grid w-full max-w-6xl gap-4 md:grid-cols-3">
          {posts.map((post) => (
            <Link key={post.slug} href={`/blog/${post.slug}`} className="rounded-2xl border border-border bg-background p-5 hover:border-primary/30">
              <p className="text-xs font-semibold uppercase tracking-wide text-accent">{post.category}</p>
              <h3 className="mt-2 font-heading text-lg font-semibold text-primary">{post.title}</h3>
              <p className="mt-2 text-xs text-muted">{post.date}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6 lg:px-10">
        <div className="mx-auto w-full max-w-3xl">
          <h2 className="font-heading text-3xl font-semibold text-primary">Questions people ask first</h2>
          <div className="mt-6">
            <FaqList />
          </div>
        </div>
      </section>

      <section className="bg-white px-4 py-16 sm:px-6 lg:px-10">
        <div className="mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <h2 className="font-heading text-3xl font-semibold text-primary">Prefer we call you?</h2>
            <p className="mt-3 max-w-xl text-sm text-muted">Leave a name and number. We aim to call within three business days. Or start with the address and enroll yourself.</p>
            <Link href="/calculator" className="mt-5 inline-block">
              <Button variant="cta" size="lg">Check my savings</Button>
            </Link>
          </div>
          <LeadForm type="callback" submitLabel="Request a call" success="Call request saved. We will reach out within three business days." />
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
