import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: { default: "My site", template: "%s | My site" },
  description: "A Next.js site with a blog written by Visibility.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", color: "#1c1b19", background: "#fbfaf8" }}>
        <header style={{ padding: "16px 24px", borderBottom: "1px solid #e8e5df" }}>
          <a href="/" style={{ fontWeight: 600, color: "inherit", textDecoration: "none" }}>My site</a>
          <a href="/blog" style={{ marginLeft: 16, color: "inherit" }}>Blog</a>
        </header>
        {children}
      </body>
    </html>
  );
}
