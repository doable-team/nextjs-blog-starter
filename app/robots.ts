import type { MetadataRoute } from "next";
import { blog } from "../lib/visibility-blog";

// The address comes from SITE_URL (on Vercel, before it is set: the project's own address).
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: [blog.url("/blog/sitemap.xml")] };
}
