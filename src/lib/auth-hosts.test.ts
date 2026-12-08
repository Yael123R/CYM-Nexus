import { describe, expect, it } from "vitest";

import { getAuthAllowedHosts, getAuthProtocol } from "./auth-hosts";

describe("getAuthAllowedHosts", () => {
  it("incluye localhost y los hosts configurados sin duplicados", () => {
    expect(
      getAuthAllowedHosts([
        "http://localhost:3000",
        "http://192.168.1.58:3000",
        "https://demo.cym.example",
        "no-es-url",
        undefined,
      ]),
    ).toEqual([
      "localhost:3000",
      "127.0.0.1:3000",
      "192.168.1.58:3000",
      "demo.cym.example",
    ]);
  });

  it("no agrega protocolos no permitidos", () => {
    expect(getAuthAllowedHosts(["ftp://cym.example"])).toEqual([
      "localhost:3000",
      "127.0.0.1:3000",
    ]);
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
