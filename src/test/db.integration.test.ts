import { randomUUID } from "node:crypto";
import { afterAll, expect, it } from "vitest";
import { disconnectTestPrisma, getTestPrisma } from "./db";

afterAll(async () => {
  await disconnectTestPrisma();
});

it("conecta al cliente Prisma de pruebas con cym_test", async () => {
  const prisma = getTestPrisma();
  const result = await prisma.$queryRaw<
    Array<{ database: string }>
  >`SELECT current_database() AS database`;

  expect(result[0]?.database).toBe("cym_test");
});

it("puede escribir y revertir dentro de cym_test", async () => {
  const prisma = getTestPrisma();
  const email = `phase1-${randomUUID()}@example.test`;

  await expect(
    prisma.$transaction(async (transaction) => {
      await transaction.user.create({
        data: {
          email,
          emailVerified: true,
          id: randomUUID(),
          name: "Phase 1",
        },
      });

      throw new Error("rollback");
    }),
  ).rejects.toThrow("rollback");

  const count = await prisma.user.count({ where: { email } });

  expect(count).toBe(0);
});
