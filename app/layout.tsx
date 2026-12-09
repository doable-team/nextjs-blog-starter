import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "My site", template: "%s | My site" },
  description: "A Next.js site with a blog written by Visibility.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <div className="container">
            <a href="/" className="brand"><span className="brand-mark" aria-hidden>M</span><span className="brand-name">My site</span></a>
            <nav className="nav" aria-label="Main">
              <a href="/">Home</a>
              <a href="/blog">Blog</a>
            </nav>
          </div>
        </header>
        {children}
        <footer className="site-footer">
          <div className="container">
            <span>© My site</span>
            <span>Blog by <a href="https://visibility.so">Visibility</a></span>
          </div>
        </footer>
      </body>
    </html>
  );
}
