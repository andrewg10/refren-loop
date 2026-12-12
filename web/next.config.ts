import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Railway: web and worker are separate services; WORKER_URL proxies /api and /media to the worker.
  // Unset (Mac + Cloudflare tunnel, which routes by path) => no rewrites.
  async rewrites() {
    const w = process.env.WORKER_URL;
    return w
      ? [
          { source: "/api/:path*", destination: `${w}/api/:path*` },
          { source: "/media/:path*", destination: `${w}/media/:path*` },
        ]
      : [];
  },
  turbopack: {
    // rădăcina = repo-ul, ca web/ să poată importa ../contract/mock.json (sursa unică a datelor)
    root: path.join(__dirname, ".."),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
