import type { Metadata } from "next";
import type { ReactNode } from "react";
import styles from "./blog.module.css";
import { blog, BLOG_PATH } from "../../lib/visibility-blog";

export const metadata: Metadata = {
  alternates: { types: { "application/rss+xml": blog.url(`${BLOG_PATH}/rss.xml`) } },
};

export default function BlogLayout({ children }: { children: ReactNode }) {
  return <div className={styles.blog}>{children}</div>;
}
