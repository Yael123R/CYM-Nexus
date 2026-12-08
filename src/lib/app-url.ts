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

function isLoopbackHostname(hostname: string): boolean {
  const normalized = hostname.toLowerCase();

  return (
    normalized === "localhost" ||
    normalized === "::1" ||
    normalized.startsWith("127.")
  );
}

function isPrivateIpv4(hostname: string): boolean {
  const octets = hostname.split(".").map(Number);

  if (
    octets.length !== 4 ||
    octets.some((octet) => !Number.isInteger(octet) || octet < 0 || octet > 255)
  ) {
    return false;
  }

  const [first, second] = octets;

  return (
    first === 10 ||
    (first === 172 && second >= 16 && second <= 31) ||
    (first === 192 && second === 168)
  );
}

function isLocalHostname(hostname: string): boolean {
  return isLoopbackHostname(hostname) || isPrivateIpv4(hostname);
}

function getActualPort(): string | null {
  const port = process.env.PORT?.trim();

  return port && /^\d+$/.test(port) ? port : null;
}

function withPort(baseUrl: string, port: string | null): string {
  if (!port) {
    return baseUrl;
  }

  const url = new URL(baseUrl);
  url.port = port;

  return url.origin;
}

function getFirstHeaderValue(value: string | null): string | null {
  return value?.split(",")[0]?.trim().toLowerCase() || null;
}

function getRequestBaseUrl(requestHeaders: Headers): string | null {
  const forwardedHost = getFirstHeaderValue(
    requestHeaders.get("x-forwarded-host"),
  );

  if (forwardedHost) {
    const forwardedProto = getFirstHeaderValue(
      requestHeaders.get("x-forwarded-proto"),
    );
    const protocol = forwardedProto === "https" ? "https" : "http";

    return normalizeBaseUrl(`${protocol}://${forwardedHost}`);
  }

  const origin = normalizeBaseUrl(requestHeaders.get("origin"));
  const host = requestHeaders.get("host");

  if (origin && host && new URL(origin).host === host.toLowerCase()) {
    return origin;
  }

  return null;
}

function resolveAppBaseUrl(
  configuredBaseUrl: string | null,
  requestBaseUrl: string | null,
): string | null {
  if (!configuredBaseUrl) {
    return requestBaseUrl;
  }

  const configured = new URL(configuredBaseUrl);

  if (!isLocalHostname(configured.hostname)) {
    return configured.origin;
  }

  const actualPort = getActualPort();

  if (!requestBaseUrl) {
    return withPort(configured.origin, actualPort);
  }

  const request = new URL(requestBaseUrl);

  if (!isLoopbackHostname(request.hostname)) {
    return request.origin;
  }

  if (isLoopbackHostname(configured.hostname)) {
    return request.origin;
  }

  const requestPort = request.port || actualPort;

  if (requestPort && requestPort !== configured.port) {
    return withPort(configured.origin, requestPort);
  }

  return configured.origin;
}

export async function getAppBaseUrl(): Promise<string | null> {
  const configuredBaseUrl = normalizeBaseUrl(process.env.APP_BASE_URL);
  const requestHeaders = await headers();
  const requestBaseUrl = getRequestBaseUrl(requestHeaders);

  return resolveAppBaseUrl(configuredBaseUrl, requestBaseUrl);
}

export async function buildTrackingUrl(token: string): Promise<string | null> {
  const baseUrl = await getAppBaseUrl();

  return baseUrl ? `${baseUrl}/s/${token}` : null;
}
