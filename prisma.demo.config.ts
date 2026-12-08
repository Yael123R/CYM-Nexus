import "dotenv/config";
import { defineConfig } from "prisma/config";
import { loadDemoSeedConfig } from "./src/lib/demo/demo-seed-config";

const demoConfig = loadDemoSeedConfig();

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: demoConfig.databaseUrl,
  },
});
