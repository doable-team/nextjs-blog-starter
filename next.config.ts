import type { NextConfig } from "next";

export default {
  // Exactly one image pattern: the blog's images on Visibility.
  images: { remotePatterns: [new URL("https://app.visibility.so/api/public/v1/blog/img/**")] },
} satisfies NextConfig;
