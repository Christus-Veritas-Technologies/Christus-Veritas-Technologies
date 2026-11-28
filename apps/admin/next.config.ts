import type { NextConfig } from "next";

// The Hono API (apps/server). Rewrites are fixed at build time, so set API_URL before `next build`.
const apiUrl = (process.env.API_URL ?? "http://localhost:3000").replace(/\/$/, "");

const nextConfig: NextConfig = {
  typedRoutes: true,
  reactCompiler: true,
  // Same-origin proxy: the browser calls /api/admin/*, so the session cookie stays on this domain.
  async rewrites() {
    return [{ source: "/api/admin/:path*", destination: `${apiUrl}/admin/:path*` }];
  },
};

export default nextConfig;
