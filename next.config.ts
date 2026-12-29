import type { NextConfig } from "next"

const dev = process.env.NODE_ENV !== "production"

// Everything comes from this server. Next.js needs its inline scripts, and the page sets its colors in `style`.
const policy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  `connect-src 'self'${dev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'none'",
  "frame-ancestors 'none'",
].join("; ")

const forever = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }]

export default {
  output: "standalone",
  poweredByHeader: false,
  devIndicators: false,
  images: { unoptimized: true },
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "Content-Security-Policy", value: policy },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
        { key: "Strict-Transport-Security", value: "max-age=63072000" },
      ],
    },
    { source: "/art/:path*", headers: forever },
    { source: "/fonts/:path*", headers: forever },
    { source: "/emoji/:path*", headers: forever },
  ],
} satisfies NextConfig
