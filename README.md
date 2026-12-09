# Next.js Blog starter

A Next.js 16 site with a blog that [Visibility](https://visibility.so) writes and hosts. You approve every article in
Visibility; this site shows it at `/blog` on your own domain, with its sitemap and RSS feed.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/doable-team/nextjs-blog-starter)

## Set up

1. Deploy this starter with the button above (no settings needed), or clone it and deploy it your way.
2. Open your site's `/blog`. It shows a few sample articles until you connect it to Visibility.
3. In Visibility, open Settings › Integrations › Next.js Blog, enter your site's address and keep the blog path
   `/blog`. Copy the read key and the refresh secret (they're shown once). The address can be one you haven't
   pointed at the site yet.
4. In your host (on Vercel: Settings › Environment Variables), add three environment variables (server only, never
   `NEXT_PUBLIC_`):

   ```
   VISIBILITY_BLOG_KEY=vis_blog_…
   VISIBILITY_REVALIDATE_SECRET=whsec_…
   SITE_URL=https://your-site.example
   ```

5. Redeploy. Back in Visibility, press Check now. Once it says Connected, the sample articles are gone and approved
   articles appear on your site within seconds.

If the key is wrong or Visibility can't be reached during a build, the build still finishes: the blog says it isn't
connected (and isn't indexed) and tries again every minute once the site runs.

The full guide, hosting notes and fixes for setup errors: <https://docs.visibility.so/nextjs-blog>.

## Screenshots

| Light | Dark |
|---|---|
| ![Blog, light](docs/screenshots/blog-light.png) | ![Blog, dark](docs/screenshots/blog-dark.png) |

## What's inside

- `app/blog/…`: the blog pages, tag pages, sitemap and RSS, written by `npx @visibility-so/next-blog init`.
- `app/api/visibility/…`: the signed routes Visibility uses to check the site and refresh changed pages.
- `app/globals.css`: the site's light and dark theme (CSS variables, follows the system setting). The blog's CSS
  takes its colours from these.
- `next.config.ts`: one image pattern for the blog's images on Visibility.

Change the layout and styles as you like. To update the blog files to a newer kit, run
`npx @visibility-so/next-blog@<version> init --force`.

## Develop

```
npm install
npm run dev                  # sample articles
cp .env.example .env.local   # then fill in the three values to show your own
```

`npm test` builds the site three times and checks the blog pages: with no environment variables (sample articles),
with a key a mock of Visibility's API rejects (the "not connected" state), and against that mock with a good key. It
needs no real key and no network.

## License

MIT
