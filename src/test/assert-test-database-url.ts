import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parse } from "dotenv";

const TEST_ENV_FILE = ".env.test";
const DEVELOPMENT_ENV_FILE = ".env";
const TEST_DATABASE_SUFFIX = "_test";

type DatabaseIdentity = {
  database: string;
  host: string;
  port: string;
};

function readEnvFile(filePath: string): Record<string, string> {
  if (!existsSync(filePath)) {
    throw new Error(`No existe el archivo ${filePath}.`);
  }

  return parse(readFileSync(filePath));
}

function normalizeHost(hostname: string): string {
  const host = hostname.toLowerCase().replace(/^\[(.*)\]$/, "$1");

  if (host === "localhost" || host === "127.0.0.1" || host === "::1") {
    return "localhost";
  }

  return host;
}

function bracketLocalIpv6(rawUrl: string): string {
  return rawUrl.replace(
    /^(postgres(?:ql)?:\/\/)([^/]*?)::1(?=[:/]|$)/i,
    (_match, protocol: string, authorityPrefix: string) => {
      const atIndex = authorityPrefix.lastIndexOf("@");
      const credentials =
        atIndex >= 0 ? authorityPrefix.slice(0, atIndex + 1) : "";

      return `${protocol}${credentials}[::1]`;
    },
  );
}

function getDatabaseIdentity(
  rawUrl: string,
  variableName: string,
): DatabaseIdentity {
  let url: URL;

  try {
    url = new URL(bracketLocalIpv6(rawUrl));
  } catch {
    throw new Error(`${variableName} no es una URL válida.`);
  }

  if (url.protocol !== "postgresql:" && url.protocol !== "postgres:") {
    throw new Error(`${variableName} debe usar el protocolo postgresql://.`);
  }

  const host = normalizeHost(url.hostname);
  const port = url.port || "5432";
  const database = decodeURIComponent(url.pathname.replace(/^\//, ""));

  if (!host) {
    throw new Error(`${variableName} no especifica un host.`);
  }

  if (!database) {
    throw new Error(`${variableName} no especifica una base de datos.`);
  }

  return { database, host, port };
}

export function assertTestDatabaseUrl(
  testDatabaseUrl: string | undefined,
  developmentDatabaseUrl: string | undefined,
): string {
  if (!developmentDatabaseUrl) {
    throw new Error("DATABASE_URL no está definida en .env.");
  }

  if (!testDatabaseUrl) {
    throw new Error("DATABASE_URL_TEST no está definida en .env.test.");
  }

  const testIdentity = getDatabaseIdentity(
    testDatabaseUrl,
    "DATABASE_URL_TEST",
  );

  if (!testIdentity.database.endsWith(TEST_DATABASE_SUFFIX)) {
    throw new Error(
      `La base de pruebas debe terminar en "${TEST_DATABASE_SUFFIX}".`,
    );
  }

  const developmentIdentity = getDatabaseIdentity(
    developmentDatabaseUrl,
    "DATABASE_URL",
  );

  const targetsSameDatabase =
    testIdentity.host === developmentIdentity.host &&
    testIdentity.port === developmentIdentity.port &&
    testIdentity.database === developmentIdentity.database;

  if (targetsSameDatabase) {
    throw new Error(
      "DATABASE_URL_TEST no puede apuntar a la misma base de datos que DATABASE_URL.",
    );
  }

  return testDatabaseUrl;
}

export function loadTestDatabaseUrl(cwd = process.cwd()): string {
  const testEnv = readEnvFile(resolve(cwd, TEST_ENV_FILE));
  const developmentEnv = readEnvFile(resolve(cwd, DEVELOPMENT_ENV_FILE));

  return assertTestDatabaseUrl(
    testEnv.DATABASE_URL_TEST,
    developmentEnv.DATABASE_URL,
  );
}
