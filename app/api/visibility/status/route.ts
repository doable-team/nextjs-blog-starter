// Visibility's signed check-in: tells Visibility the kit is installed and how the site is set up.
import { statusHandler } from "@visibility-so/next-blog/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const options = { blogPath: "/blog", router: "app", cache: "fetch", output: "server", next: 16, nextVersion: "16.5.1" } as const;

export async function GET(req: Request) {
  return statusHandler(req, options);
}
