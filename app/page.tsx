export default function Home() {
  return (
    <main className="container">
      <section className="hero">
        <p className="eyebrow">Next.js Blog starter</p>
        <h1>A blog on your own domain, written by Visibility.</h1>
        <p>
          Visibility writes the articles and you approve each one. This Next.js site shows them at /blog, with a
          sitemap, an RSS feed and complete SEO tags. Until you connect it, the blog shows sample articles.
        </p>
        <div className="actions">
          <a className="button button-primary" href="/blog">Read the blog →</a>
          <a className="button button-secondary" href="https://docs.visibility.so/nextjs-blog">Setup guide</a>
        </div>
      </section>
      <ul className="features">
        <li><h2>Your domain</h2><p>Articles live at /blog on your site, not on a subdomain.</p></li>
        <li><h2>Fast pages</h2><p>Pages are cached and refreshed within seconds when an article changes.</p></li>
        <li><h2>Made for search</h2><p>Canonical links, Open Graph, structured data, a sitemap and RSS.</p></li>
      </ul>
    </main>
  );
}
