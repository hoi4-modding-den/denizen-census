import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  async redirects() {
    return [
      {
        source: "/discord",
        destination: "https://discord.gg/UJRPgJFWjC",
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: "X-XSS-Protection",
            value: "1; mode=block",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains; preload",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "img-src 'self' data: https: blob:",
              "font-src 'self' https://fonts.gstatic.com",
              "script-src 'self' 'unsafe-eval' 'unsafe-inline'",
              "connect-src 'self' https://hcaptcha.com https://*.hcaptcha.com https://*.discord.com https://*.googleapis.com https://*.google.com",
              "frame-src 'self' https://hcaptcha.com https://*.hcaptcha.com https://*.discord.com https://*.google.com",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self' https://hcaptcha.com https://*.hcaptcha.com https://*.discord.com https://*.google.com",
              "frame-ancestors 'none'",
            ].join("; "),
          }
        ]
      }
    ]
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
     '*.svg': {
        loaders: ['@svgr/webpack'],
        as: '*.js',
      },
    },
  },
};

export default nextConfig;
