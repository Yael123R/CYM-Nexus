import { networkInterfaces } from "node:os";

const DEFAULT_AUTH_HOSTS = ["localhost:3000", "127.0.0.1:3000"] as const;
const DEFAULT_PORT = "3000";

function getActualPort(): string {
  const port = process.env.PORT?.trim();

  return port && /^\d+$/.test(port) ? port : DEFAULT_PORT;
}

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

export function getAuthAllowedHosts(
  configuredUrls: Array<string | undefined>,
): string[] {
  const hosts = new Set<string>(DEFAULT_AUTH_HOSTS);

  if (process.env.NODE_ENV !== "production") {
    const port = getActualPort();

    for (const hostname of getLocalHostnames()) {
      hosts.add(`${hostname}:${port}`);
    }
  }

  for (const value of configuredUrls) {
    if (!value?.trim()) {
      continue;
    }

    try {
      const url = new URL(value.trim());

      if (url.protocol === "http:" || url.protocol === "https:") {
        hosts.add(url.host.toLowerCase());
      }
    } catch {
      continue;
    }
  }

  return [...hosts];
}

export function getAuthProtocol(
  configuredUrl: string | undefined,
): "http" | "https" {
  if (!configuredUrl?.trim()) {
    return "http";
  }

  try {
    return new URL(configuredUrl.trim()).protocol === "https:"
      ? "https"
      : "http";
  } catch {
    return "http";
  }
}
