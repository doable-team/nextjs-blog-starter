import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { isGone, isNotFound, isRedirect, jsonLd, type Post } from "@visibility-so/next-blog";
import { cookies, draftMode } from "next/headers";
import styles from "../blog.module.css";
import { BlogNotice } from "../list";
import { blog, BLOG_PATH, getPost } from "../../../lib/visibility-blog";

// Each article renders on its first visit, then stays cached. (Never dynamicParams = false: that 404s articles published after the build.)
export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

/** The article, or a real 404 / 308. Called at the top level of the page (never inside <Suspense>). */
async function load(slug: string): Promise<Post> {
  // Visibility's preview (draft mode + its cookie): the unapproved article, never cached, only at its own address.
  if ((await draftMode()).isEnabled) {
    const token = (await cookies()).get("__visibility_preview")?.value;
    const preview = token ? await blog.getPreview(token) : null;
    if (preview && preview.slug === slug) return preview;
  }
  const r = await getPost(slug);
  if (isRedirect(r)) permanentRedirect(r.redirect);
  if (isNotFound(r) || isGone(r)) notFound();
  return r;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await load(slug);
  // The canonical always comes from SITE_URL, never from the request's host.
  const url = blog.url(`${BLOG_PATH}/${post.slug}`);
  const image = post.seo.og_image ?? post.featured_image?.url ?? null;
  return {
    title: post.seo.title,
    description: post.seo.description ?? undefined,
    alternates: { canonical: url },
    openGraph: {
      type: "article", url, title: post.seo.title, description: post.seo.description ?? undefined,
      publishedTime: post.published_at, modifiedTime: post.updated_at,
      authors: post.author ? [post.author.name] : undefined, tags: post.tags.map((t) => t.name),
      images: image ? [{ url: image, alt: post.featured_image?.alt }] : undefined,
    },
    twitter: { card: "summary_large_image", title: post.seo.title, description: post.seo.description ?? undefined, images: image ? [image] : undefined },
    robots: post.seo.noindex ? { index: false, follow: false } : undefined,
  };
}

const date = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export default async function Article({ params }: Props) {
  const { slug } = await params;
  const post = await load(slug);
  const url = blog.url(`${BLOG_PATH}/${post.slug}`);
  const ld = { ...post.json_ld, url, mainEntityOfPage: { "@type": "WebPage", "@id": url } };
  return (
    <main>
      {(post as Post & { preview?: boolean }).preview && (
        <p role="status" className={styles.preview}>Preview: not published yet. <a href="/api/visibility/preview/exit">Exit preview</a></p>
      )}
      <BlogNotice notice={blog.notice()} />
      <article className={styles.article}>
        <h1>{post.title}</h1>
        <p className={styles.meta}>
          <time dateTime={post.published_at}>{date(post.published_at)}</time>
          {post.author && <> · {post.author.name}</>} · {post.reading_minutes} min read
        </p>
        {post.featured_image && (
          <Image src={post.featured_image.url} alt={post.featured_image.alt} width={post.featured_image.width ?? 1200} height={post.featured_image.height ?? 630} className={styles.cover} priority />
        )}
        {/* body_html is cleaned by Visibility before it is stored. */}
        <div className={styles.body} dangerouslySetInnerHTML={{ __html: post.body_html }} />
        {post.tags.length > 0 && (
          <ul className={styles.tags}>
            {post.tags.map((t) => <li key={t.slug}><Link href={`${BLOG_PATH}/tag/${t.slug}`}>{t.name}</Link></li>)}
          </ul>
        )}
      </article>
      {post.related && post.related.length > 0 && (
        <aside className={styles.related} aria-labelledby="related-heading">
          <h2 id="related-heading">Related articles</h2>
          <ul>
            {post.related.map((r) => (
              <li key={r.slug}>
                <Link href={`${BLOG_PATH}/${r.slug}`}>{r.title}</Link>
                {r.excerpt && <p>{r.excerpt}</p>}
              </li>
            ))}
          </ul>
        </aside>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />
    </main>
  );
}
