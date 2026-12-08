import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { headers } from "next/headers";

import { buildTrackingUrl, getAppBaseUrl } from "./app-url";

vi.mock("next/headers", () => ({
  headers: vi.fn(),
}));

const originalBaseUrl = process.env.APP_BASE_URL;
const originalPort = process.env.PORT;
const mockedHeaders = vi.mocked(headers);

beforeEach(() => {
  mockedHeaders.mockResolvedValue(new Headers());
  delete process.env.PORT;
});

afterEach(() => {
  if (originalBaseUrl === undefined) {
    delete process.env.APP_BASE_URL;
  } else {
    process.env.APP_BASE_URL = originalBaseUrl;
  }

  if (originalPort === undefined) {
    delete process.env.PORT;
  } else {
    process.env.PORT = originalPort;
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

  it("prioriza la URL publica configurada sobre el origen de la peticion", async () => {
    process.env.APP_BASE_URL = "https://cym.example";
    process.env.PORT = "3001";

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

  it("usa el origen LAN de la instancia actual aunque difiera del configurado", async () => {
    process.env.APP_BASE_URL = "http://192.168.1.58:3000";
    process.env.PORT = "3001";

    mockedHeaders.mockResolvedValue(
      new Headers({
        origin: "http://192.168.1.58:3001",
        host: "192.168.1.58:3001",
      }),
    );

    await expect(getAppBaseUrl()).resolves.toBe("http://192.168.1.58:3001");
  });

  it("conserva el host LAN configurado con el puerto real de la instancia", async () => {
    process.env.APP_BASE_URL = "http://192.168.1.58:3000";
    process.env.PORT = "3001";

    mockedHeaders.mockResolvedValue(
      new Headers({
        origin: "http://localhost:3001",
        host: "localhost:3001",
      }),
    );

    await expect(getAppBaseUrl()).resolves.toBe("http://192.168.1.58:3001");
  });

  it("usa el puerto real de la instancia cuando no hay peticion disponible", async () => {
    process.env.APP_BASE_URL = "http://localhost:3000";
    process.env.PORT = "3001";

    await expect(getAppBaseUrl()).resolves.toBe("http://localhost:3001");
  });

  it("usa x-forwarded-host y x-forwarded-proto detras de un proxy", async () => {
    delete process.env.APP_BASE_URL;

    mockedHeaders.mockResolvedValue(
      new Headers({
        "x-forwarded-host": "demo.cym.example",
        "x-forwarded-proto": "https",
      }),
    );

    await expect(getAppBaseUrl()).resolves.toBe("https://demo.cym.example");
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
