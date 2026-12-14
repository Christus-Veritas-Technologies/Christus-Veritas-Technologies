import "@Christus-Veritas-Technologies/env/web";
import type { NextConfig } from "next";

// The Hono API (apps/server). Rewrites are fixed at build time, so set API_URL before `next build`.
const apiUrl = (process.env.API_URL ?? "http://localhost:3000").replace(/\/$/, "");

const nextConfig: NextConfig = {
  typedRoutes: true,
  reactCompiler: true,
  // The old $100-offer form moved to /start.
  async redirects() {
    return [{ source: "/claim", destination: "/start", permanent: true }];
  },
  // The browser only ever talks to this site; these public endpoints are proxied to the API.
  async rewrites() {
    return [
      { source: "/api/claim", destination: `${apiUrl}/claim` },
      { source: "/api/contact", destination: `${apiUrl}/contact` },
      // EcoCash on /pay/<code> pages, and Paynow's result posts (Paynow reaches the API through the site).
      { source: "/api/pay/:code/ecocash", destination: `${apiUrl}/pay/:code/ecocash` },
      { source: "/api/pay/:code/payments/:reference", destination: `${apiUrl}/pay/:code/payments/:reference` },
      { source: "/api/paynow/result", destination: `${apiUrl}/paynow/result` },
    ];
  },
};

export default nextConfig;
