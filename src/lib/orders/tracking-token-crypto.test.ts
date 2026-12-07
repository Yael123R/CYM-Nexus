import { afterEach, describe, expect, it } from "vitest";

import {
  decryptTrackingToken,
  encryptTrackingToken,
} from "./tracking-token-crypto";

const originalKey = process.env.TRACKING_TOKEN_ENCRYPTION_KEY;

afterEach(() => {
  if (originalKey === undefined) {
    delete process.env.TRACKING_TOKEN_ENCRYPTION_KEY;
  } else {
    process.env.TRACKING_TOKEN_ENCRYPTION_KEY = originalKey;
  }
});

describe("tracking-token-crypto", () => {
  it("cifra y descifra un token correctamente", () => {
    process.env.TRACKING_TOKEN_ENCRYPTION_KEY =
      Buffer.alloc(32, 7).toString("base64");

    const token = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNO";
    const encrypted = encryptTrackingToken(token);

    expect(encrypted).not.toContain(token);
    expect(decryptTrackingToken(encrypted)).toBe(token);
  });

  it("genera cifrados diferentes para el mismo token", () => {
    process.env.TRACKING_TOKEN_ENCRYPTION_KEY =
      Buffer.alloc(32, 7).toString("base64");

    const token = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNO";

    expect(encryptTrackingToken(token)).not.toBe(
      encryptTrackingToken(token),
    );
  });

  it("rechaza un contenido cifrado manipulado", () => {
    process.env.TRACKING_TOKEN_ENCRYPTION_KEY =
      Buffer.alloc(32, 7).toString("base64");

    const encrypted = encryptTrackingToken(
      "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNO",
    );

    const [iv, authTag, content] = encrypted.split(".");
    const replacement = content.endsWith("A") ? "B" : "A";
    const tampered = `${iv}.${authTag}.${content.slice(0, -1)}${replacement}`;

    expect(() => decryptTrackingToken(tampered)).toThrow();
  });

  it("rechaza un formato inválido", () => {
    expect(() => decryptTrackingToken("formato-invalido")).toThrow();
  });

  it("rechaza una clave ausente", () => {
    delete process.env.TRACKING_TOKEN_ENCRYPTION_KEY;

    expect(() =>
      encryptTrackingToken("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNO"),
    ).toThrow();
  });
});
