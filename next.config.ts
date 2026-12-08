import type { NextConfig } from "next";

const preview = process.env.VERCEL_ENV !== "production" || process.env.ALLOW_SEARCH_INDEXING !== "true";
const csp = [
  "default-src 'self'", "base-uri 'self'", "object-src 'none'", "frame-ancestors 'none'",
  "form-action 'self'", "img-src 'self' data: blob:", "font-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self' 'unsafe-inline'" + (process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""),
  "connect-src 'self'" + (process.env.NODE_ENV === "development" ? " ws: wss:" : ""),
].join("; ");

const config: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        {key: "Content-Security-Policy", value: csp},
        {key: "Referrer-Policy", value: "strict-origin-when-cross-origin"},
        {key: "X-Content-Type-Options", value: "nosniff"},
        {key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()"},
        ...(preview ? [{key: "X-Robots-Tag", value: "noindex, nofollow"}] : [])
      ]
    }];
  },
};
export default config;
