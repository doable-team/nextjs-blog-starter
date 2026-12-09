import Link from "next/link";
import styles from "./blog.module.css";
import { BLOG_PATH } from "../../lib/visibility-blog";

export default function BlogNotFound() {
  return (
    <main>
      <h1 className={styles.title}>Article not found</h1>
      <p>This article doesn't exist or was removed.</p>
      <p><Link href={BLOG_PATH}>Back to the blog</Link></p>
    </main>
  );
}
