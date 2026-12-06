import { randomUUID } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import type { StaffRole } from "@/lib/auth-roles";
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

export async function truncateOrders(): Promise<void> {
  await getTestPrisma().$executeRawUnsafe(
    'TRUNCATE TABLE "order_token_audit", "orders" RESTART IDENTITY;',
  );
}

export async function createTestStaffUser(role: StaffRole = "recepcion") {
  const email = `test-${role}-${randomUUID()}@example.test`;

  return getTestPrisma().user.create({
    data: {
      id: randomUUID(),
      email,
      emailVerified: true,
      name: `Test ${role}`,
      role,
      banned: false,
    },
  });
}
