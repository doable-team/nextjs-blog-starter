import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isData } from "@visibility-so/next-blog";
import styles from "../../blog.module.css";
import { blog, BLOG_PATH, listPosts } from "../../../../lib/visibility-blog";
import { BlogNotice, PostListView } from "../../list";

type Props = { params: Promise<{ page: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await params;
  return { title: `Blog · page ${page}`, alternates: { canonical: blog.url(`${BLOG_PATH}/page/${page}`) } };
}

export default async function BlogPage({ params }: Props) {
  const { page } = await params;
  const n = /^\d{1,4}$/.test(page) ? Number(page) : NaN;
  if (!Number.isInteger(n) || n < 2) notFound();
  const r = await listPosts(n);
  if (!isData(r) || r.data.length === 0) notFound();
  return (
    <main>
      <BlogNotice notice={blog.notice()} />
      <h1 className={styles.title}>Blog · page {n}</h1>
      <PostListView posts={r.data} page={n} nextPage={r.next_page} base={BLOG_PATH} />
    </main>
  );
}
