// Builds and starts the starter against a mock Visibility Content API, then checks the blog pages.
// No network, no real key: `npm test`.
import { createServer } from "node:http";
import { spawn } from "node:child_process";

const KEY = "vis_blog_" + "t".repeat(43);
const post = (slug, title) => ({
  slug, path: `/blog/${slug}`, locale: "en", title, description: `About ${title}.`, excerpt: null, featured_image: null,
  tags: [{ slug: "news", name: "News" }], author: { name: "My site" }, published_at: "2026-12-01T09:00:00.000Z",
  updated_at: "2026-12-02T09:00:00.000Z", reading_minutes: 1,
});
const posts = [post("hello-world", "Hello world"), post("second-post", "Second post")];
const full = (p) => ({
  ...p, body_html: `<p>${p.title} body.</p>`, body_markdown: `${p.title} body.`, related: [], alternates: [],
  seo: { title: p.title, description: p.description, og_image: null, noindex: false },
  json_ld: { "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, datePublished: p.published_at, dateModified: p.updated_at },
});
const page = (data) => ({ data, page: 1, per_page: 50, total: data.length, next_page: null });

const api = createServer((req, res) => {
  const send = (status, body) => { res.writeHead(status, { "content-type": "application/json" }); res.end(JSON.stringify(body)); };
  if (req.headers.authorization !== `Bearer ${KEY}`) return send(401, { error: "invalid_key", message: "bad key" });
  const u = new URL(req.url, "http://x");
  const p = u.pathname.replace(/^\/api\/public\/v1\/blog/, "");
  if (p === "/posts") return send(200, page(posts));
  if (p.startsWith("/posts/")) { const x = posts.find((q) => q.slug === p.slice(7)); return x ? send(200, full(x)) : send(404, { error: "not_found", message: "no" }); }
  if (p === "/tags") return send(200, { data: [{ slug: "news", name: "News", count: posts.length }] });
  if (p === "/tags/news") return send(200, { tag: { slug: "news", name: "News" }, ...page(posts) });
  if (p === "/sitemap") return send(200, { data: posts.map((x) => ({ path: x.path, updated_at: x.updated_at, images: [] })), redirects: [] });
  if (p === "/site") return send(200, { blog_path: "/blog", locale: "en", name: "My site", kit_latest: "1.0.4" });
  return send(404, { error: "not_found", message: "no" });
});
await new Promise((r) => api.listen(0, "127.0.0.1", r));
const apiUrl = `http://127.0.0.1:${api.address().port}/api/public/v1/blog`;
const port = 3600 + Math.floor(Math.random() * 300);
const env = { ...process.env, VISIBILITY_BLOG_KEY: KEY, VISIBILITY_REVALIDATE_SECRET: "whsec_" + Buffer.alloc(32, 1).toString("base64"), SITE_URL: `http://127.0.0.1:${port}`, VISIBILITY_API_URL: apiUrl, NEXT_TELEMETRY_DISABLED: "1" };
const run = (args) => new Promise((resolve, reject) => { const c = spawn("npx", args, { env, stdio: "inherit" }); c.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`${args.join(" ")} exited ${code}`)))); });

let server;
let failed = 0;
const check = (name, ok) => { console.log(`${ok ? "ok  " : "FAIL"} ${name}`); if (!ok) failed++; };
try {
  await run(["next", "build"]);
  // Its own process group, so the cleanup stops npx and the next-server under it.
  server = spawn("npx", ["next", "start", "-p", String(port)], { env, stdio: "ignore", detached: true });
  const base = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 60; i++) { try { await fetch(`${base}/`); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const get = async (path) => { const r = await fetch(base + path, { redirect: "manual" }); return { status: r.status, text: await r.text() }; };
  const list = await get("/blog");
  check("/blog lists both articles", list.status === 200 && list.text.includes("Hello world") && list.text.includes("Second post"));
  const art = await get("/blog/hello-world");
  check("/blog/hello-world renders the article with its title and canonical", art.status === 200 && art.text.includes("Hello world body.") && art.text.includes(`rel="canonical" href="${base}/blog/hello-world"`));
  check("an unknown article is a 404", (await get("/blog/nope")).status === 404);
  const sm = await get("/blog/sitemap.xml");
  check("/blog/sitemap.xml lists the articles", sm.status === 200 && sm.text.includes("/blog/second-post"));
  check("/blog/rss.xml answers", (await get("/blog/rss.xml")).status === 200);
  check("/api/visibility/status refuses an unsigned call", (await get("/api/visibility/status")).status === 401);
} catch (e) {
  console.error(e); failed++;
} finally {
  if (server?.pid) { try { process.kill(-server.pid, "SIGTERM"); } catch { /* already gone */ } }
  api.close();
}
console.log(failed ? `${failed} check(s) failed` : "all checks passed");
process.exit(failed ? 1 : 0);
