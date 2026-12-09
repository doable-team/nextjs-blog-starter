// Visibility Next.js Blog (@visibility-so/next-blog). Server only: never import this from a client component.
// Reads are cached by Next.js with tags; Visibility's refresh call updates them when an article changes.
import { createVisibilityBlog } from "@visibility-so/next-blog";

export const blog = createVisibilityBlog({ blogPath: "/blog" });
export const BLOG_PATH = "/blog";

export const listPosts = (page = 1) => blog.listPosts({ page });
export const getPost = (slug: string) => blog.getPost(slug);
export const listTags = () => blog.listTags();
export const getTag = (slug: string, page = 1) => blog.getTag(slug, { page });
export const getSitemap = () => blog.sitemap();
