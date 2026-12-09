import Link from "next/link";
import Image from "next/image";
import type { PostSummary } from "@visibility-so/next-blog";
import styles from "./blog.module.css";
import { BLOG_PATH } from "../../lib/visibility-blog";

const date = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/**
 * Shown while the blog has no real articles: sample articles (no VISIBILITY_BLOG_KEY yet), or a build that couldn't
 * read them from Visibility. Those pages are kept out of search engines (React puts the meta tag in <head>).
 * Pass `blog.notice()` after the page has read the blog.
 */
export function BlogNotice({ notice: n }: { notice: { text: string; href: string } | null }) {
  if (!n) return null;
  return (
    <>
      <meta name="robots" content="noindex, nofollow" />
      <p role="status" className={styles.notice}>{n.text} <a href={n.href}>How to connect</a></p>
    </>
  );
}

/** The article list (page 1, page n, a tag). */
export function PostListView({ posts, page, nextPage, base }: { posts: PostSummary[]; page: number; nextPage: number | null; base: string }) {
  return (
    <>
      <ul className={styles.list}>
        {posts.map((p) => (
          <li key={p.slug} className={styles.card}>
            {p.featured_image && (
              <Link href={p.path} tabIndex={-1} aria-hidden>
                <Image src={p.featured_image.url} alt={p.featured_image.alt} width={p.featured_image.width ?? 1200} height={p.featured_image.height ?? 630} className={styles.cover} />
              </Link>
            )}
            <h2 className={styles.cardTitle}><Link href={p.path}>{p.title}</Link></h2>
            <p className={styles.meta}><time dateTime={p.published_at}>{date(p.published_at)}</time> · {p.reading_minutes} min read</p>
            {(p.excerpt ?? p.description) && <p className={styles.excerpt}>{p.excerpt ?? p.description}</p>}
          </li>
        ))}
      </ul>
      <nav className={styles.pager} aria-label="Pages">
        {page > 1 && <Link href={page === 2 ? base : `${base}/page/${page - 1}`} rel="prev">← Newer</Link>}
        {nextPage && <Link href={`${base}/page/${nextPage}`} rel="next">Older →</Link>}
      </nav>
    </>
  );
}

export { BLOG_PATH };
