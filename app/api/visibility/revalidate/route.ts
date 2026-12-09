// Visibility calls this to refresh the blog when an article changes. Signed (Standard Webhooks) with
// VISIBILITY_REVALIDATE_SECRET; only Visibility's own cache tags and blog paths are accepted.
import { revalidateHandler } from "@visibility-so/next-blog/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const options = { blogPath: "/blog", router: "app", cache: "fetch", output: "server", next: 16, nextVersion: "16.5.1" } as const;

export async function POST(req: Request) {
  return revalidateHandler(req, options);
}
