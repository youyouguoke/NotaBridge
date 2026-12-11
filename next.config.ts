import type { NextConfig } from "next";

// CSP: this is a static export (output: 'export'), so headers cannot be emitted
// here. The production CSP must allow the analytics hosts loaded from
// lib/site-config.json analyticsTags:
//   script-src: https://www.googletagmanager.com https://*.google-analytics.com
//     https://*.clarity.ms https://static.cloudflareinsights.com
//     https://cloudflareinsights.com https://plausible.shipsolo.io (the Plausible
//     script's host, when analyticsTags.plausible is set)
// Apply these on the deployment (e.g. Cloudflare Pages _headers).
const nextConfig: NextConfig = {
  output: 'export',
  distDir: 'dist',
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
