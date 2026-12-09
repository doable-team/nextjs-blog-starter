# Next.js Blog starter

A Next.js 16 site with a blog that [Visibility](https://visibility.so) writes and hosts. You approve every article in
Visibility; this site shows it at `/blog` on your own domain, with its sitemap and RSS feed.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/doable-team/nextjs-blog-starter&env=VISIBILITY_BLOG_KEY,VISIBILITY_REVALIDATE_SECRET,SITE_URL)

## Set up

1. In Visibility, open Settings › Integrations › Next.js Blog, enter your site's address and keep the blog path `/blog`.
2. Copy the read key and the refresh secret (they're shown once).
3. Deploy this starter with the button above, or clone it and deploy it your way. Enter three environment variables
   (server only, never `NEXT_PUBLIC_`):

   ```
   VISIBILITY_BLOG_KEY=vis_blog_…
   VISIBILITY_REVALIDATE_SECRET=whsec_…
   SITE_URL=https://your-site.example
   ```

4. Back in Visibility, press Check now. Once it says Connected, approved articles appear on your site within seconds.

The full guide, hosting notes and fixes for setup errors: <https://app.visibility.so/docs/nextjs-blog>.

## What's inside

- `app/blog/…`: the blog pages, tag pages, sitemap and RSS, written by `npx @visibility-so/next-blog init`.
- `app/api/visibility/…`: the signed routes Visibility uses to check the site and refresh changed pages.
- `next.config.ts`: one image pattern for the blog's images on Visibility.

Change the layout and styles as you like. To update the blog files to a newer kit, run
`npx @visibility-so/next-blog@<version> init --force`.

## Develop

```
cp .env.example .env.local   # then fill in the three values
npm install
npm run dev
```

`npm test` builds the site against a small mock of Visibility's API and checks the blog pages; it needs no key and
no network.

## License

MIT
