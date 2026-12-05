import Link from "next/link";
import { posts } from "@/lib/content";
import { PageIntro, SiteShell } from "@/components/site-shell";

export const metadata = { title: "Blog" };

export default function Page() {
  return (
    <SiteShell>
      <PageIntro eyebrow="Journal" title="Notes on notices, comps, and fees" lede="Short explanations of how an appeal file is built. Not legal advice." />
      <div className="mx-auto grid w-full max-w-6xl gap-4 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-10">
        {posts.map((post) => (
          <Link key={post.slug} href={`/blog/${post.slug}`} className="rounded-2xl border border-border bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-accent">{post.category}</p>
            <h2 className="mt-2 font-heading text-xl font-semibold text-primary">{post.title}</h2>
            <p className="mt-2 text-xs text-muted">{post.date}</p>
          </Link>
        ))}
      </div>
    </SiteShell>
  );
}
