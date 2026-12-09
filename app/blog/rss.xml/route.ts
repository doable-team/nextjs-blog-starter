import { isData } from "@visibility-so/next-blog";
import { blog, BLOG_PATH, listPosts } from "../../../lib/visibility-blog";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

/** RSS 2.0, the 50 newest articles, absolute links from SITE_URL. */
export async function GET() {
  const r = await listPosts(1);
  // Sample articles (no key yet) are never in the feed.
  const posts = isData(r) && blog.mode !== "sample" ? r.data : [];
  const home = blog.url(BLOG_PATH);
  const items = posts.map((p) => {
    const link = blog.url(p.path);
    return `<item><title>${esc(p.title)}</title><link>${esc(link)}</link><guid isPermaLink="true">${esc(link)}</guid><pubDate>${new Date(p.published_at).toUTCString()}</pubDate>${p.excerpt ?? p.description ? `<description>${esc((p.excerpt ?? p.description)!)}</description>` : ""}${p.tags.map((t) => `<category>${esc(t.name)}</category>`).join("")}</item>`;
  }).join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${esc(new URL(home).host)} blog</title><link>${esc(home)}</link><description>Articles from ${esc(new URL(home).host)}</description><atom:link href="${esc(blog.url(`${BLOG_PATH}/rss.xml`))}" rel="self" type="application/rss+xml"/>${posts[0] ? `<lastBuildDate>${new Date(posts[0].updated_at).toUTCString()}</lastBuildDate>` : ""}${items}</channel></rss>`;
  return new Response(xml, { headers: { "content-type": "application/rss+xml; charset=utf-8" } });
}
