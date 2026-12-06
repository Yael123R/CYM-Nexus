import { describe, expect, it } from "vitest";
import {
  generateTrackingToken,
  hashTrackingToken,
  isValidTrackingToken,
} from "./tracking-token";

const KNOWN_TOKEN = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefg";
const KNOWN_HASH =
  "71d84b1859bad11abcb3dfd9353c8d1873aafd883ffaf6f2c9df7cbcfc3e1850";

describe("generateTrackingToken", () => {
  it("genera 43 caracteres base64url sin relleno", () => {
    const { token } = generateTrackingToken();

    expect(token).toHaveLength(43);
    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(token).not.toContain("=");
  });

  it("genera tokens distintos en llamadas sucesivas", () => {
    const first = generateTrackingToken().token;
    const second = generateTrackingToken().token;

    expect(first).not.toBe(second);
  });

  it("devuelve el hash SHA-256 del token generado", () => {
    const { token, hash } = generateTrackingToken();

    expect(hash).toBe(hashTrackingToken(token));
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
  });
});

describe("hashTrackingToken", () => {
  it("calcula SHA-256 hexadecimal sobre el texto base64url del token", () => {
    expect(hashTrackingToken(KNOWN_TOKEN)).toBe(KNOWN_HASH);
  });

  it("es determinista", () => {
    expect(hashTrackingToken(KNOWN_TOKEN)).toBe(hashTrackingToken(KNOWN_TOKEN));
  });
});

describe("isValidTrackingToken", () => {
  it("acepta tokens generados", () => {
    expect(isValidTrackingToken(generateTrackingToken().token)).toBe(true);
    expect(isValidTrackingToken(KNOWN_TOKEN)).toBe(true);
  });

  it.each([
    ["vacío", ""],
    ["corto", "abc"],
    ["con relleno", `${KNOWN_TOKEN}=`],
    ["con caracteres inválidos", `${KNOWN_TOKEN.slice(0, 42)}!`],
    ["de 42 caracteres", KNOWN_TOKEN.slice(0, 42)],
    ["de 44 caracteres", `${KNOWN_TOKEN}A`],
  ])("rechaza un token %s", (_label, token) => {
    expect(isValidTrackingToken(token)).toBe(false);
  });
});
