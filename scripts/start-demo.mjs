import { spawn } from "node:child_process";
import { config } from "dotenv";

config();

const demoDatabaseUrl = process.env.DEMO_SEED_DATABASE_URL?.trim();
const script = process.argv[2] === "start" ? "start" : "dev";

if (!demoDatabaseUrl) {
  console.error("DEMO_SEED_DATABASE_URL no está definida.");
  process.exit(1);
}

try {
  const databaseName = decodeURIComponent(
    new URL(demoDatabaseUrl).pathname.replace(/^\//, ""),
  );

  if (databaseName !== "cym_demo") {
    console.error("El entorno demo solo puede usar la base cym_demo.");
    process.exit(1);
  }
} catch {
  console.error("DEMO_SEED_DATABASE_URL no es una URL válida.");
  process.exit(1);
}

const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";
const child = spawn(npmCommand, ["run", script], {
  env: {
    ...process.env,
    DATABASE_URL: demoDatabaseUrl,
  },
  stdio: "inherit",
  shell: process.platform === "win32",
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }

  process.exit(code ?? 1);
});
