import { headers } from "next/headers";

function normalizeBaseUrl(value: string | null | undefined): string | null {
  if (!value?.trim()) {
    return null;
  }

  try {
    const url = new URL(value.trim());

    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }

    if (url.username || url.password) {
      return null;
    }

    return url.origin;
  } catch {
    return null;
  }
}

export async function getAppBaseUrl(): Promise<string | null> {
  const configuredBaseUrl = normalizeBaseUrl(process.env.APP_BASE_URL);

  if (configuredBaseUrl) {
    return configuredBaseUrl;
  }

  const requestHeaders = await headers();

  const origin = requestHeaders.get("origin");
  const host = requestHeaders.get("host");

  if (origin && host) {
    const requestOrigin = normalizeBaseUrl(origin);

    if (requestOrigin) {
      const originHost = new URL(requestOrigin).host;

      if (originHost === host.toLowerCase()) {
        return requestOrigin;
      }
    }
  }

  return null;
}

export async function buildTrackingUrl(token: string): Promise<string | null> {
  const baseUrl = await getAppBaseUrl();

  return baseUrl ? `${baseUrl}/s/${token}` : null;
}
