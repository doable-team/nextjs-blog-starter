import type { Metadata } from "next";
import { isData } from "@visibility-so/next-blog";
import styles from "./blog.module.css";
import { blog, BLOG_PATH, listPosts } from "../../lib/visibility-blog";
import { BlogNotice, PostListView } from "./list";

export const metadata: Metadata = {
  title: "Blog",
  alternates: { canonical: blog.url(BLOG_PATH) },
};

export default async function BlogIndex() {
  const r = await listPosts(1);
  // An API error throws (the last good page stays); there is no "not found" for the list.
  const posts = isData(r) ? r : { data: [], next_page: null };
  return (
    <main>
      <BlogNotice notice={blog.notice()} />
      <h1 className={styles.title}>Blog</h1>
      {posts.data.length === 0 ? <p>No articles yet.</p> : <PostListView posts={posts.data} page={1} nextPage={posts.next_page} base={BLOG_PATH} />}
    </main>
  );
}
