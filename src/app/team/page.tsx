import { teamRoles } from "@/lib/content";
import { PageIntro, SiteShell } from "@/components/site-shell";

export const metadata = { title: "Consultants" };

export default function Page() {
  return (
    <SiteShell>
      <PageIntro eyebrow="Team" title="Who handles the file" lede="Roles are listed without invented biographies. Named consultants will be published when they are appointed." />
      <div className="mx-auto grid w-full max-w-6xl gap-4 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-10">
        {teamRoles.map((role) => (
          <article key={role.title} className="rounded-2xl border border-border bg-white p-5">
            <h2 className="font-heading text-xl font-semibold text-primary">{role.title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">{role.body}</p>
          </article>
        ))}
      </div>
    </SiteShell>
  );
}
