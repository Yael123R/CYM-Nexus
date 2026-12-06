import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { loadTestDatabaseUrl } from "./assert-test-database-url";

let testPrisma: PrismaClient | undefined;

export function getTestPrisma(): PrismaClient {
  if (!testPrisma) {
    const adapter = new PrismaPg({
      connectionString: loadTestDatabaseUrl(),
    });

    testPrisma = new PrismaClient({ adapter });
  }

  return testPrisma;
}

export async function disconnectTestPrisma(): Promise<void> {
  if (!testPrisma) {
    return;
  }

  await testPrisma.$disconnect();
  testPrisma = undefined;
}
