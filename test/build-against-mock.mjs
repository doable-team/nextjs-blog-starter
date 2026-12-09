// Builds and starts the starter three times, then checks the blog pages. No network, no real key: `npm test`.
//   1. No environment variables at all: sample articles, noindex, empty sitemap and RSS (#1035).
//   2. A key a mock of Visibility's API rejects (401): the build still finishes; "not connected", noindex (#1035).
//   3. A good key against the mock: the real articles.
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
  if (p === "/site") return send(200, { blog_path: "/blog", locale: "en", name: "My site", kit_latest: "1.1.0" });
  return send(404, { error: "not_found", message: "no" });
});
await new Promise((r) => api.listen(0, "127.0.0.1", r));
const apiUrl = `http://127.0.0.1:${api.address().port}/api/public/v1/blog`;
const port = 3600 + Math.floor(Math.random() * 300);
const base = `http://127.0.0.1:${port}`;

// Only what a shell needs; never the caller's own blog settings.
const clean = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VISIBILITY_|SITE_URL$|VERCEL_|NEXT_PUBLIC_VISIBILITY)/.test(k)));
const runs = {
  none: { ...clean, NEXT_TELEMETRY_DISABLED: "1" },
  rejected: { ...clean, NEXT_TELEMETRY_DISABLED: "1", VISIBILITY_BLOG_KEY: "vis_blog_" + "x".repeat(43), VISIBILITY_REVALIDATE_SECRET: "whsec_" + Buffer.alloc(32, 1).toString("base64"), SITE_URL: base, VISIBILITY_API_URL: apiUrl },
  good: { ...clean, NEXT_TELEMETRY_DISABLED: "1", VISIBILITY_BLOG_KEY: KEY, VISIBILITY_REVALIDATE_SECRET: "whsec_" + Buffer.alloc(32, 1).toString("base64"), SITE_URL: base, VISIBILITY_API_URL: apiUrl },
};

const run = (args, env) => new Promise((resolve, reject) => {
  let out = "";
  const c = spawn("npx", args, { env, stdio: ["ignore", "pipe", "pipe"] });
  c.stdout.on("data", (d) => { out += d; process.stdout.write(d); });
  c.stderr.on("data", (d) => { out += d; process.stderr.write(d); });
  c.on("exit", (code) => (code === 0 ? resolve(out) : reject(new Error(`${args.join(" ")} exited ${code}`))));
});
let failed = 0;
const check = (name, ok) => { console.log(`${ok ? "ok  " : "FAIL"} ${name}`); if (!ok) failed++; };
const get = async (path) => { const r = await fetch(base + path, { redirect: "manual" }); return { status: r.status, text: await r.text() }; };
const noindex = (html) => /<meta name="robots" content="noindex/.test(html);

async function withServer(name, env, checks) {
  console.log(`\n── ${name} ──`);
  let server;
  try {
    const log = await run(["next", "build"], env);
    check(`${name}: next build finished`, true);
    server = spawn("npx", ["next", "start", "-p", String(port)], { env, stdio: "ignore", detached: true });
    for (let i = 0; i < 60; i++) { try { await fetch(`${base}/`); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
    await checks(log);
  } catch (e) {
    console.error(e); check(`${name}: next build finished`, false);
  } finally {
    if (server?.pid) { try { process.kill(-server.pid, "SIGTERM"); } catch { /* already gone */ } }
    await new Promise((r) => setTimeout(r, 1000));
  }
}

try {
  await withServer("no environment variables", runs.none, async () => {
    const list = await get("/blog");
    check("/blog lists the sample articles with the notice and a link to the guide", list.status === 200 && list.text.includes("Sample article") && list.text.includes("These are sample articles. Connect Visibility to show yours.") && list.text.includes("https://docs.visibility.so/nextjs-blog"));
    check("/blog is noindex", noindex(list.text));
    const art = await get("/blog/sample-welcome-to-your-blog");
    check("a sample article renders, noindex", art.status === 200 && art.text.includes("This is a sample article.") && noindex(art.text));
    check("a sample tag page renders", (await get("/blog/tag/getting-started")).status === 200);
    check("an unknown article is a 404", (await get("/blog/nope")).status === 404);
    const sm = await get("/blog/sitemap.xml");
    check("the sitemap has no sample articles", sm.status === 200 && !sm.text.includes("sample-"));
    const rss = await get("/blog/rss.xml");
    check("the RSS feed has no sample articles", rss.status === 200 && !rss.text.includes("<item>"));
    const st = await get("/api/visibility/status");
    check("/api/visibility/status answers 503 not_connected", st.status === 503 && st.text.includes("not_connected"));
  });

  await withServer("a rejected key (401)", runs.rejected, async (log) => {
    check("the build logged one clear warning", (log.match(/\[@visibility-so\/next-blog\] The build couldn't read the blog/g) ?? []).length >= 1);
    const list = await get("/blog");
    check("/blog says it isn't connected, noindex", list.status === 200 && list.text.includes("couldn&#x27;t read its articles from Visibility") && noindex(list.text));
    const sm = await get("/blog/sitemap.xml");
    check("the sitemap lists no articles", sm.status === 200 && !sm.text.includes("hello-world"));
    check("/api/visibility/status refuses an unsigned call", (await get("/api/visibility/status")).status === 401);
  });

  await withServer("a good key", runs.good, async () => {
    const list = await get("/blog");
    check("/blog lists both articles, no notice, indexable", list.status === 200 && list.text.includes("Hello world") && list.text.includes("Second post") && !list.text.includes("sample articles") && !noindex(list.text));
    const art = await get("/blog/hello-world");
    check("/blog/hello-world renders the article with its title and canonical", art.status === 200 && art.text.includes("Hello world body.") && art.text.includes(`rel="canonical" href="${base}/blog/hello-world"`));
    check("an unknown article is a 404", (await get("/blog/nope")).status === 404);
    const sm = await get("/blog/sitemap.xml");
    check("/blog/sitemap.xml lists the articles", sm.status === 200 && sm.text.includes("/blog/second-post"));
    check("/blog/rss.xml lists the articles", (await get("/blog/rss.xml")).text.includes("Hello world"));
    check("/api/visibility/status refuses an unsigned call", (await get("/api/visibility/status")).status === 401);
  });
} finally {
  api.close();
}
console.log(failed ? `${failed} check(s) failed` : "all checks passed");
process.exit(failed ? 1 : 0);
