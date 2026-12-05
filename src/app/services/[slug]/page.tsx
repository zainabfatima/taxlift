import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { services } from "@/lib/content";
import { CostSegForm } from "@/components/cost-seg-form";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = services.find((item) => item.slug === slug);
  return { title: service?.title ?? "Service" };
}

export default function Page({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ type?: string; price?: string }>;
}) {
  return (
    <SiteShell>
      <Suspense fallback={<p className="px-4 py-10 text-sm text-muted">Loading service…</p>}>
        <ServiceBody params={params} searchParams={searchParams} />
      </Suspense>
    </SiteShell>
  );
}

async function ServiceBody({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ type?: string; price?: string }>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const service = services.find((item) => item.slug === slug);
  if (!service) notFound();
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-10">
      <p className="text-sm font-semibold uppercase tracking-wide text-accent">Appeal services</p>
      <h1 className="mt-2 font-heading text-4xl font-semibold text-primary">{service.title}</h1>
      <p className="mt-4 max-w-2xl text-base text-muted">{service.lede}</p>
      <ul className="mt-6 max-w-2xl space-y-2 text-sm">
        {service.points.map((point) => (
          <li key={point} className="rounded-xl bg-white px-4 py-3">{point}</li>
        ))}
      </ul>
      {service.slug === "cost-segregation" ? (
        <div className="mt-8">
          <CostSegForm initialType={query.type} initialPrice={query.price} />
        </div>
      ) : (
        <Link href="/calculator" className="mt-8 inline-block">
          <Button variant="cta">Check an address</Button>
        </Link>
      )}
    </div>
  );
}
