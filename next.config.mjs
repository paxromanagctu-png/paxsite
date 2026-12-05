import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const isProd = process.env.NODE_ENV === "production";

const isPreview = process.env.VERCEL_ENV === "preview";

// Content Security Policy: where pages may load things from. Anything not listed
// is blocked, so injected <script src="https://evil…">, data sent to other sites,
// framing by other sites and plugins all fail.
//   Paystack: checkout script, iframe and API.  Cloudinary: photos and videos.
//   Google Fonts: the icon font.  vercel.live: the toolbar on preview deployments.
// 'unsafe-inline' scripts are needed for Next.js's inline bootstrap scripts unless
// every page is rendered per request with a nonce (which would make the cached
// public pages slower); React escapes all text, which is the main XSS defence.
const PAYSTACK = "https://*.paystack.co https://*.paystack.com";
const csp = {
  "default-src": ["'self'"],
  "script-src": ["'self'", "'unsafe-inline'", PAYSTACK, ...(isProd ? [] : ["'unsafe-eval'"]), ...(isPreview ? ["https://vercel.live"] : [])],
  "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", PAYSTACK],
  "font-src": ["'self'", "data:", "https://fonts.gstatic.com", ...(isPreview ? ["https://vercel.live"] : [])],
  "img-src": ["'self'", "data:", "blob:", "https://res.cloudinary.com", PAYSTACK, ...(isPreview ? ["https://vercel.live", "https://vercel.com"] : [])],
  "media-src": ["'self'", "blob:", "https://res.cloudinary.com"],
  "connect-src": ["'self'", PAYSTACK, ...(isProd ? [] : ["ws:", "wss:"]), ...(isPreview ? ["https://vercel.live", "wss://ws-us3.pusher.com"] : [])],
  "frame-src": ["'self'", PAYSTACK, ...(isPreview ? ["https://vercel.live"] : [])],
  "worker-src": ["'self'", "blob:"],
  "manifest-src": ["'self'"],
  "frame-ancestors": ["'self'"],
  "base-uri": ["'self'"],
  "object-src": ["'none'"],
  "form-action": ["'self'"],
};
const cspValue = [...Object.entries(csp).map(([k, v]) => `${k} ${v.join(" ")}`), ...(isProd ? ["upgrade-insecure-requests"] : [])].join("; ");

// Sent with every response.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), usb=(), payment=(self \"https://checkout.paystack.com\"), interest-cohort=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "Content-Security-Policy", value: cspValue },
  ...(isProd ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }] : []),
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  // A stray package-lock.json in the home folder made Next guess the wrong
  // workspace root; pin it to this project.
  outputFileTracingRoot: dirname(fileURLToPath(import.meta.url)),
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Private areas: never cached by shared caches, never indexed.
      { source: "/portal/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Cache-Control", value: "private, no-store" }] },
      { source: "/preview/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/api/admin/:path*", headers: [{ key: "Cache-Control", value: "private, no-store" }] },
      // Password reset links carry a secret: never pass the address on to other sites.
      { source: "/reset-password", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] },
      { source: "/admin-invite", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] },
    ];
  },
};

export default nextConfig;
