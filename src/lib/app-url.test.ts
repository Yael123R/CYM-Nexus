import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { headers } from "next/headers";

import { buildTrackingUrl, getAppBaseUrl } from "./app-url";

vi.mock("next/headers", () => ({
  headers: vi.fn(),
}));

const originalBaseUrl = process.env.APP_BASE_URL;
const mockedHeaders = vi.mocked(headers);

beforeEach(() => {
  mockedHeaders.mockResolvedValue(new Headers());
});

afterEach(() => {
  if (originalBaseUrl === undefined) {
    delete process.env.APP_BASE_URL;
  } else {
    process.env.APP_BASE_URL = originalBaseUrl;
  }

  vi.clearAllMocks();
});

describe("getAppBaseUrl", () => {
  it("devuelve la URL configurada sin barra final", async () => {
    process.env.APP_BASE_URL = " https://cym.example/ ";

    await expect(getAppBaseUrl()).resolves.toBe("https://cym.example");
  });

  it.each([
    ["ausente", undefined],
    ["vacia", "   "],
    ["invalida", "no-es-una-url"],
    ["con protocolo no permitido", "ftp://cym.example"],
  ])("devuelve null cuando la URL esta %s", async (_label, value) => {
    if (value === undefined) {
      delete process.env.APP_BASE_URL;
    } else {
      process.env.APP_BASE_URL = value;
    }

    await expect(getAppBaseUrl()).resolves.toBeNull();
  });

  it("prioriza la URL configurada sobre el origen de la peticion", async () => {
    process.env.APP_BASE_URL = "https://cym.example";

    mockedHeaders.mockResolvedValue(
      new Headers({
        origin: "http://localhost:3000",
        host: "localhost:3000",
      }),
    );

    await expect(getAppBaseUrl()).resolves.toBe("https://cym.example");
  });

  it("usa el origen de la peticion si no hay URL configurada", async () => {
    delete process.env.APP_BASE_URL;

    mockedHeaders.mockResolvedValue(
      new Headers({
        origin: "http://192.168.1.50:3000",
        host: "192.168.1.50:3000",
      }),
    );

    await expect(getAppBaseUrl()).resolves.toBe("http://192.168.1.50:3000");
  });

  it("no usa un origen que no coincide con el host", async () => {
    delete process.env.APP_BASE_URL;

    mockedHeaders.mockResolvedValue(
      new Headers({
        origin: "http://otro-host:3000",
        host: "192.168.1.50:3000",
      }),
    );

    await expect(getAppBaseUrl()).resolves.toBeNull();
  });
});

describe("buildTrackingUrl", () => {
  it("construye la URL publica de seguimiento", async () => {
    process.env.APP_BASE_URL = "https://cym.example";

    await expect(buildTrackingUrl("token-publico")).resolves.toBe(
      "https://cym.example/s/token-publico",
    );
  });

  it("devuelve null si la URL base no esta configurada", async () => {
    delete process.env.APP_BASE_URL;

    await expect(buildTrackingUrl("token-publico")).resolves.toBeNull();
  });
});
