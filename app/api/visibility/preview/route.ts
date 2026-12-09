// Visibility's "Preview on your site": checks the signed link with Visibility, turns on draft mode and opens the
// unapproved article at its own address (never one taken from the link). Never indexed, never cached.
import { previewHandler } from "@visibility-so/next-blog/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const options = { blogPath: "/blog", router: "app", cache: "fetch", output: "server", next: 16, nextVersion: "16.5.1" } as const;

export async function GET(req: Request) {
  return previewHandler(req, options);
}
