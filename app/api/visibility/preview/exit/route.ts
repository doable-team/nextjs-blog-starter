// Leave Visibility's preview: draft mode off, the preview cookie removed, back to the blog.
import { previewExitHandler } from "@visibility-so/next-blog/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const options = { blogPath: "/blog", router: "app", cache: "fetch", output: "server", next: 16, nextVersion: "16.5.1" } as const;

export async function GET(req: Request) {
  return previewExitHandler(req, options);
}
