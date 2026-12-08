const DEFAULT_AUTH_HOSTS = ["localhost:3000", "127.0.0.1:3000"] as const;

export function getAuthAllowedHosts(
  configuredUrls: Array<string | undefined>,
): string[] {
  const hosts = new Set<string>(DEFAULT_AUTH_HOSTS);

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
