import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isData } from "@visibility-so/next-blog";
import styles from "../../blog.module.css";
import { blog, BLOG_PATH, getTag } from "../../../../lib/visibility-blog";
import { BlogNotice, PostListView } from "../../list";

type Props = { params: Promise<{ tag: string }> };

async function load(tag: string) {
  const r = await getTag(tag);
  if (!isData(r)) notFound();
  return r;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tag } = await params;
  const r = await load(tag);
  return { title: `${r.tag.name} · Blog`, alternates: { canonical: blog.url(`${BLOG_PATH}/tag/${r.tag.slug}`) } };
}

export default async function TagIndex({ params }: Props) {
  const { tag } = await params;
  const r = await load(tag);
  return (
    <main>
      <BlogNotice notice={blog.notice()} />
      <h1 className={styles.title}>{r.tag.name}</h1>
      <PostListView posts={r.data} page={1} nextPage={null} base={`${BLOG_PATH}/tag/${r.tag.slug}`} />
    </main>
  );
}
