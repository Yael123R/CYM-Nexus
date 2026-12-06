import { afterEach, describe, expect, it } from "vitest";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  assertTestDatabaseUrl,
  loadTestDatabaseUrl,
} from "./assert-test-database-url";

const DEVELOPMENT_URL =
  "postgresql://test:test@db.example.com:5432/cym_dev?schema=public";
const TEST_URL =
  "postgresql://test:test@db.example.com:5432/cym_test?schema=public";

const temporaryDirectories: string[] = [];

function createEnvironmentDirectory(
  developmentUrl: string,
  testUrl?: string,
): string {
  const directory = mkdtempSync(join(tmpdir(), "cym-test-guard-"));
  temporaryDirectories.push(directory);
  writeFileSync(join(directory, ".env"), `DATABASE_URL="${developmentUrl}"\n`);

  if (testUrl) {
    writeFileSync(
      join(directory, ".env.test"),
      `DATABASE_URL_TEST="${testUrl}"\n`,
    );
  }

  return directory;
}

function getErrorMessage(action: () => unknown): string {
  try {
    action();
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }

  throw new Error("Se esperaba que el guard lanzara un error.");
}

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) {
    rmSync(directory, { force: true, recursive: true });
  }
});

describe("assertTestDatabaseUrl", () => {
  it("acepta una base de pruebas distinta con sufijo _test", () => {
    expect(assertTestDatabaseUrl(TEST_URL, DEVELOPMENT_URL)).toBe(TEST_URL);
  });

  it("rechaza DATABASE_URL_TEST ausente", () => {
    expect(() => assertTestDatabaseUrl(undefined, DEVELOPMENT_URL)).toThrow(
      /DATABASE_URL_TEST/,
    );
  });

  it("rechaza DATABASE_URL ausente", () => {
    expect(() => assertTestDatabaseUrl(TEST_URL, undefined)).toThrow(
      /DATABASE_URL/,
    );
  });

  it("rechaza DATABASE_URL_TEST como cadena vacía sin exponer URL ni credenciales", () => {
    const message = getErrorMessage(() =>
      assertTestDatabaseUrl("", DEVELOPMENT_URL),
    );

    expect(message).toMatch(/DATABASE_URL_TEST/);
    expect(message).not.toMatch(/postgres(?:ql)?:\/\//);
    expect(message).not.toContain("test:test");
    expect(message).not.toContain(DEVELOPMENT_URL);
  });

  it("rechaza DATABASE_URL como cadena vacía sin exponer URL ni credenciales", () => {
    const message = getErrorMessage(() => assertTestDatabaseUrl(TEST_URL, ""));

    expect(message).toMatch(/DATABASE_URL(?!_TEST)/);
    expect(message).not.toMatch(/postgres(?:ql)?:\/\//);
    expect(message).not.toContain("test:test");
    expect(message).not.toContain(TEST_URL);
  });

  it("rechaza ambas variables con solo espacios en blanco sin exponer URL ni credenciales", () => {
    const message = getErrorMessage(() =>
      assertTestDatabaseUrl("   ", "   "),
    );

    expect(message).toMatch(/DATABASE_URL_TEST/);
    expect(message).not.toMatch(/postgres(?:ql)?:\/\//);
    expect(message).not.toContain("test:test");
  });

  it("rechaza DATABASE_URL con solo espacios en blanco sin exponer URL ni credenciales", () => {
    const message = getErrorMessage(() =>
      assertTestDatabaseUrl(TEST_URL, "   "),
    );

    expect(message).toMatch(/DATABASE_URL no es una URL válida/);
    expect(message).not.toMatch(/postgres(?:ql)?:\/\//);
    expect(message).not.toContain("test:test");
    expect(message).not.toContain(TEST_URL);
  });

  it("rechaza una base de pruebas sin sufijo _test", () => {
    expect(() =>
      assertTestDatabaseUrl(
        "postgresql://test:test@db.example.com:5432/cym",
        DEVELOPMENT_URL,
      ),
    ).toThrow(/_test/);
  });

  it("rechaza la misma base aunque cambien los parámetros de consulta", () => {
    expect(() =>
      assertTestDatabaseUrl(
        "postgresql://test:test@db.example.com:5432/cym_test?schema=public&sslmode=disable",
        "postgresql://test:test@db.example.com:5432/cym_test?schema=public",
      ),
    ).toThrow(/misma base/);
  });

  it("normaliza localhost, 127.0.0.1 y las variantes de IPv6 local", () => {
    const localHosts = ["localhost", "127.0.0.1", "::1", "[::1]"];

    for (const host of localHosts) {
      expect(() =>
        assertTestDatabaseUrl(
          `postgresql://test:test@${host}:5432/cym_test`,
          "postgresql://test:test@localhost:5432/cym_test",
        ),
      ).toThrow(/misma base/);
    }
  });

  it("normaliza el puerto por omitido a 5432", () => {
    expect(() =>
      assertTestDatabaseUrl(
        "postgresql://test:test@db.example.com/cym_test",
        "postgresql://test:test@db.example.com:5432/cym_test",
      ),
    ).toThrow(/misma base/);
  });

  it("normaliza el host a minúsculas", () => {
    expect(() =>
      assertTestDatabaseUrl(
        "postgresql://test:test@DB.EXAMPLE.COM:5432/cym_test",
        "postgresql://test:test@db.example.com:5432/cym_test",
      ),
    ).toThrow(/misma base/);
  });

  it("no produce un falso positivo si solo coincide el host", () => {
    expect(() =>
      assertTestDatabaseUrl(
        "postgresql://test:test@db.example.com:5432/cym_test",
        "postgresql://test:test@db.example.com:5432/cym_dev",
      ),
    ).not.toThrow();
  });

  it("no produce un falso positivo si solo coincide el puerto", () => {
    expect(() =>
      assertTestDatabaseUrl(
        "postgresql://test:test@db.example.com:5432/cym_test",
        "postgresql://test:test@other.example.com:5432/cym_dev",
      ),
    ).not.toThrow();
  });
});

describe("loadTestDatabaseUrl", () => {
  it("lee DATABASE_URL_TEST desde .env.test", () => {
    const directory = createEnvironmentDirectory(DEVELOPMENT_URL, TEST_URL);

    expect(loadTestDatabaseUrl(directory)).toBe(TEST_URL);
  });

  it("no usa DATABASE_URL_TEST desde process.env", () => {
    const directory = createEnvironmentDirectory(DEVELOPMENT_URL, TEST_URL);
    const previousValue = process.env.DATABASE_URL_TEST;
    process.env.DATABASE_URL_TEST =
      "postgresql://test:test@wrong.example.com:5432/other_test";

    try {
      expect(loadTestDatabaseUrl(directory)).toBe(TEST_URL);
    } finally {
      if (previousValue === undefined) {
        delete process.env.DATABASE_URL_TEST;
      } else {
        process.env.DATABASE_URL_TEST = previousValue;
      }
    }
  });

  it("rechaza la misma base usando los valores de .env y .env.test", () => {
    const directory = createEnvironmentDirectory(
      "postgresql://test:test@db.example.com:5432/cym_test",
      "postgresql://test:test@db.example.com:5432/cym_test?schema=public",
    );

    expect(() => loadTestDatabaseUrl(directory)).toThrow(/misma base/);
  });

  it("rechaza cuando falta .env.test", () => {
    const directory = createEnvironmentDirectory(DEVELOPMENT_URL);

    expect(() => loadTestDatabaseUrl(directory)).toThrow(/\.env\.test/);
  });
});
