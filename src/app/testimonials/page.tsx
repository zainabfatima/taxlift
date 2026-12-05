import { testimonials } from "@/lib/content";
import { PageIntro, SiteShell } from "@/components/site-shell";

export const metadata = { title: "Testimonials" };

export default function Page() {
  return (
    <SiteShell>
      <PageIntro eyebrow="Clients" title="Sample notes until real ones are approved" lede="These are marked as samples so the page has a place to land. They are not quotes from named people." />
      <div className="mx-auto grid w-full max-w-6xl gap-4 px-4 py-12 sm:px-6 lg:px-10">
        {testimonials.map((item) => (
          <blockquote key={item.who} className="rounded-2xl border border-border bg-white p-6">
            <p className="text-lg leading-relaxed text-primary">“{item.quote}”</p>
            <footer className="mt-4 text-sm text-muted">{item.who} · {item.kind}</footer>
          </blockquote>
        ))}
      </div>
    </SiteShell>
  );
}
