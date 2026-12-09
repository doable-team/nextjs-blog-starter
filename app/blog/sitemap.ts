import type { MetadataRoute } from "next";
import { isData } from "@visibility-so/next-blog";
import { blog, BLOG_PATH, getSitemap } from "../../lib/visibility-blog";

/** Served at <blog path>/sitemap.xml. Add it to app/robots.ts next to your main sitemap. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const r = await getSitemap();
  // Sample articles (no key yet) and a build that couldn't read the blog: nothing for search engines.
  if (blog.notice()) return [];
  if (!isData(r)) return [{ url: blog.url(BLOG_PATH) }];
  return [
    { url: blog.url(BLOG_PATH), lastModified: r.data[0]?.updated_at },
    ...r.data.map((p) => ({ url: blog.url(p.path), lastModified: p.updated_at, ...(p.images.length ? { images: p.images } : {}) })),
  ];
}
