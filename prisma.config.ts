import "dotenv/config";
import { defineConfig } from "prisma/config";

const databaseUrl = process.env.DATABASE_URL;
const command = process.argv[2] ?? "";

const commandsRequiringDatabase = new Set([
  "migrate",
  "db",
  "studio",
  "seed",
  "push",
  "pull",
]);

if (!databaseUrl && commandsRequiringDatabase.has(command)) {
  throw new Error(
    "DATABASE_URL no está definida. Copia .env.example a .env y configura la cadena de conexión de PostgreSQL antes de ejecutar este comando.",
  );
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx --conditions=react-server prisma/seed.ts",
  },
  datasource: databaseUrl ? { url: databaseUrl } : undefined,
});
