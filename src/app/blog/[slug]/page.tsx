import Link from "next/link";
import { notFound } from "next/navigation";
import { posts } from "@/lib/content";
import { SiteShell } from "@/components/site-shell";

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = posts.find((item) => item.slug === slug);
  return { title: post?.title ?? "Article" };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = posts.find((item) => item.slug === slug);
  if (!post) notFound();
  return (
    <SiteShell>
      <article className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-accent">{post.category} · {post.date}</p>
        <h1 className="mt-3 font-heading text-4xl font-semibold text-primary">{post.title}</h1>
        {post.paragraphs.map((paragraph) => (
          <p key={paragraph.slice(0, 40)} className="mt-4 text-base leading-relaxed text-muted">{paragraph}</p>
        ))}
        <Link href="/blog" className="mt-8 inline-block text-sm font-semibold text-primary">All articles</Link>
      </article>
    </SiteShell>
  );
}
