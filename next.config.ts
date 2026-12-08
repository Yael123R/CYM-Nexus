import { networkInterfaces } from "node:os";

import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

function getLocalHostnames(): string[] {
  const hostnames = new Set(["localhost", "127.0.0.1"]);

  for (const addresses of Object.values(networkInterfaces())) {
    for (const address of addresses ?? []) {
      if (address.family === "IPv4" && !address.internal) {
        hostnames.add(address.address);
      }
    }
  }

  return [...hostnames];
}

function getDevOrigins(): string[] {
  const origins = new Set(getLocalHostnames());

  for (const value of [process.env.APP_BASE_URL, process.env.BETTER_AUTH_URL]) {
    if (!value?.trim()) {
      continue;
    }

    try {
      const url = new URL(value.trim());

      if (url.protocol === "http:" || url.protocol === "https:") {
        origins.add(url.hostname);
      }
    } catch {
      continue;
    }
  }

  return [...origins];
}

const nextConfig: NextConfig = {
  allowedDevOrigins: getDevOrigins(),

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
    const retiredAdminPages = [
      "/admin/blank",
      "/admin/basic-tables",
      "/admin/calendar",
      "/admin/form-elements",
      "/admin/profile",
      "/admin/bar-chart",
      "/admin/line-chart",
      "/admin/alerts",
      "/admin/avatars",
      "/admin/badge",
      "/admin/buttons",
      "/admin/images",
      "/admin/videos",
    ];

    return [
      ...retiredAdminPages.map((source) => ({
        source,
        destination: "/admin",
        permanent: false,
      })),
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
