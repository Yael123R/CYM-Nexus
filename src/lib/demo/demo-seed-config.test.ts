import { describe, expect, it } from "vitest";

import { loadDemoSeedConfig } from "./demo-seed-config";

const baseEnv = {
  NODE_ENV: "development",
  DEMO_SEED_ENABLED: "true",
  DEMO_SEED_DATABASE_URL:
    "postgresql://postgres:secret@localhost:5432/cym_demo?schema=public",
  DEMO_SUPERADMIN_EMAIL: "demo.admin@cym.local",
  DEMO_SUPERADMIN_PASSWORD: "demo-superadmin-password",
  DEMO_PERSONAL_EMAIL: "demo.personal@cym.local",
  DEMO_PERSONAL_PASSWORD: "demo-personal-password",
};

describe("loadDemoSeedConfig", () => {
  it("acepta una configuración segura para cym_demo", () => {
    const config = loadDemoSeedConfig(baseEnv);

    expect(config.databaseName).toBe("cym_demo");
    expect(config.superadmin.email).toBe("demo.admin@cym.local");
    expect(config.personal.name).toBe("Personal demo");
  });

  it("requiere habilitación explícita", () => {
    expect(() =>
      loadDemoSeedConfig({ ...baseEnv, DEMO_SEED_ENABLED: "false" }),
    ).toThrow(/DEMO_SEED_ENABLED=true/);
  });

  it("rechaza producción", () => {
    expect(() =>
      loadDemoSeedConfig({ ...baseEnv, NODE_ENV: "production" }),
    ).toThrow(/producción/);
  });

  it("rechaza bases que no sean cym_demo", () => {
    expect(() =>
      loadDemoSeedConfig({
        ...baseEnv,
        DEMO_SEED_DATABASE_URL:
          "postgresql://postgres:secret@localhost:5432/cym_dev",
      }),
    ).toThrow(/solo puede usar la base cym_demo/);
  });

  it("rechaza credenciales faltantes o débiles", () => {
    expect(() =>
      loadDemoSeedConfig({ ...baseEnv, DEMO_PERSONAL_PASSWORD: "corta" }),
    ).toThrow(/al menos 12/);
    expect(() =>
      loadDemoSeedConfig({ ...baseEnv, DEMO_SUPERADMIN_EMAIL: "" }),
    ).toThrow(/DEMO_SUPERADMIN_EMAIL/);
  });

  it("rechaza correos repetidos", () => {
    expect(() =>
      loadDemoSeedConfig({
        ...baseEnv,
        DEMO_PERSONAL_EMAIL: baseEnv.DEMO_SUPERADMIN_EMAIL,
      }),
    ).toThrow(/correos diferentes/);
  });
});
