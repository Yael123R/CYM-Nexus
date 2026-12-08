export type DemoUserConfig = {
  email: string;
  password: string;
  name: string;
};

export type DemoSeedConfig = {
  databaseUrl: string;
  databaseName: string;
  superadmin: DemoUserConfig;
  personal: DemoUserConfig;
};

const DEMO_DATABASE_NAME = "cym_demo";

function required(
  env: Record<string, string | undefined>,
  name: string,
): string {
  const value = env[name]?.trim();

  if (!value) {
    throw new Error(`${name} no está definida para el seed de demostración.`);
  }

  return value;
}

function parseDatabaseName(databaseUrl: string): string {
  let url: URL;

  try {
    url = new URL(databaseUrl);
  } catch {
    throw new Error("DEMO_SEED_DATABASE_URL no es una URL válida.");
  }

  if (url.protocol !== "postgresql:" && url.protocol !== "postgres:") {
    throw new Error("DEMO_SEED_DATABASE_URL debe usar postgresql://.");
  }

  const databaseName = decodeURIComponent(url.pathname.replace(/^\//, ""));

  if (!databaseName) {
    throw new Error("DEMO_SEED_DATABASE_URL no especifica una base de datos.");
  }

  return databaseName;
}

function validateUser(
  env: Record<string, string | undefined>,
  prefix: "DEMO_SUPERADMIN" | "DEMO_PERSONAL",
  defaultName: string,
): DemoUserConfig {
  const email = required(env, `${prefix}_EMAIL`).toLowerCase();
  const password = required(env, `${prefix}_PASSWORD`);
  const name = env[`${prefix}_NAME`]?.trim() || defaultName;

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error(`${prefix}_EMAIL no es un correo válido.`);
  }

  if (password.length < 12) {
    throw new Error(`${prefix}_PASSWORD debe tener al menos 12 caracteres.`);
  }

  return { email, password, name };
}

export function loadDemoSeedConfig(
  env: Record<string, string | undefined> = process.env,
): DemoSeedConfig {
  if (env.NODE_ENV === "production") {
    throw new Error("El seed de demostración no puede ejecutarse en producción.");
  }

  if (env.DEMO_SEED_ENABLED?.trim() !== "true") {
    throw new Error(
      "Define DEMO_SEED_ENABLED=true para habilitar explícitamente el seed de demostración.",
    );
  }

  const databaseUrl = required(env, "DEMO_SEED_DATABASE_URL");
  const databaseName = parseDatabaseName(databaseUrl);

  if (databaseName !== DEMO_DATABASE_NAME) {
    throw new Error(
      `El seed de demostración solo puede usar la base ${DEMO_DATABASE_NAME}. Recibida: ${databaseName}.`,
    );
  }

  const superadmin = validateUser(
    env,
    "DEMO_SUPERADMIN",
    "Superadministrador demo",
  );
  const personal = validateUser(env, "DEMO_PERSONAL", "Personal demo");

  if (superadmin.email === personal.email) {
    throw new Error("Los usuarios demo deben tener correos diferentes.");
  }

  return {
    databaseUrl,
    databaseName,
    superadmin,
    personal,
  };
}
