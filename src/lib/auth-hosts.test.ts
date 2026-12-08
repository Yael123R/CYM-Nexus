import { afterEach, describe, expect, it } from "vitest";

import { getAuthAllowedHosts, getAuthProtocol } from "./auth-hosts";

const originalPort = process.env.PORT;

afterEach(() => {
  if (originalPort === undefined) {
    delete process.env.PORT;
  } else {
    process.env.PORT = originalPort;
  }
});

describe("getAuthAllowedHosts", () => {
  it("incluye localhost y los hosts configurados sin duplicados", () => {
    const hosts = getAuthAllowedHosts([
      "http://localhost:3000",
      "http://192.168.1.58:3000",
      "https://demo.cym.example",
      "no-es-url",
      undefined,
    ]);

    expect(hosts).toEqual(
      expect.arrayContaining([
        "localhost:3000",
        "127.0.0.1:3000",
        "192.168.1.58:3000",
        "demo.cym.example",
      ]),
    );
    expect(new Set(hosts).size).toBe(hosts.length);
  });

  it("incluye los hosts locales con el puerto real de la instancia", () => {
    process.env.PORT = "3001";

    const hosts = getAuthAllowedHosts(["http://localhost:3000"]);

    expect(hosts).toContain("localhost:3001");
    expect(hosts).toContain("127.0.0.1:3001");
  });

  it("no agrega protocolos no permitidos", () => {
    const hosts = getAuthAllowedHosts(["ftp://cym.example"]);

    expect(hosts).not.toContain("cym.example");
    expect(hosts).toEqual(expect.arrayContaining(["localhost:3000"]));
  });
});

describe("getAuthProtocol", () => {
  it("detecta HTTPS", () => {
    expect(getAuthProtocol("https://demo.cym.example")).toBe("https");
  });

  it("usa HTTP por defecto", () => {
    expect(getAuthProtocol(undefined)).toBe("http");
    expect(getAuthProtocol("no-es-url")).toBe("http");
  });
});
