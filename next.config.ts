import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "192.168.1.58",
    "172.19.128.1",
  ],

  /* config options here */
  webpack(config) {
    config.module.rules.push({
      test: /\.svg$/,
      use: ["@svgr/webpack"],
    });
    return config;
  },
  images: {
    localPatterns: [
      {
        pathname: "/**",
      },
    ],
  },
  turbopack: {
    root: __dirname,
    rules: {
      "*.svg": {
        loaders: ["@svgr/webpack"],
        as: "*.js",
      },
    },
  },
  async headers() {
    const portalHeaders = [
      {
        key: "Referrer-Policy",
        value: "no-referrer",
      },
      {
        key: "Cache-Control",
        value: "no-store",
      },
      {
        key: "X-Robots-Tag",
        value: "noindex, nofollow",
      },
    ];

    return [
      {
        source: "/",
        headers: portalHeaders,
      },
      {
        source: "/s/:path*",
        headers: portalHeaders,
      },
      {
        source: "/:locale(en|ar|es|de)",
        headers: portalHeaders,
      },
      {
        source: "/:locale(en|ar|es|de)/s/:path*",
        headers: portalHeaders,
      },
    ];
  },
  redirects() {
    return [
      {
        source: "/signin",
        destination: "/admin/login",
        permanent: false,
      },
      {
        source: "/signup",
        destination: "/admin/login",
        permanent: false,
      },
      {
        source: "/buttons-group",
        destination: "/admin/buttons",
        permanent: true,
      },
      {
        source: "/modals",
        destination: "/dialogs",
        permanent: true,
      },
      {
        source: "/text-generator",
        destination: "/ai-chat/text",
        permanent: true,
      },
      {
        source: "/image-generator",
        destination: "/ai-chat/image",
        permanent: true,
      },
      {
        source: "/code-generator",
        destination: "/ai-chat/code",
        permanent: true,
      },
      {
        source: "/video-generator",
        destination: "/ai-chat/video",
        permanent: true,
      },
      {
        source: "/ai-settings",
        destination: "/ai-settings/account",
        permanent: true,
      },
    ];
  },
};

export default withNextIntl(nextConfig);
