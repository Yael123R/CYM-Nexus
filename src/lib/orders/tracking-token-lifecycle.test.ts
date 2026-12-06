import { describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "@/generated/prisma/client";
import {
  InvalidExpectedVersionError,
  regenerateTrackingTokenForActor,
} from "./tracking-token-lifecycle";

describe("regenerateTrackingTokenForActor", () => {
  it.each([
    ["ausente", undefined],
    ["cero", 0],
    ["negativa", -1],
    ["decimal", 1.5],
    ["NaN", Number.NaN],
    ["no numérica", "1"],
  ])(
    "rechaza una expectedVersion %s antes de abrir la transacción",
    async (_label, expectedVersion) => {
      const transaction = vi.fn();
      const db = { $transaction: transaction } as unknown as PrismaClient;

      await expect(
        regenerateTrackingTokenForActor(
          db,
          "order-1",
          "actor-1",
          expectedVersion as number,
        ),
      ).rejects.toBeInstanceOf(InvalidExpectedVersionError);

      expect(transaction).not.toHaveBeenCalled();
    },
  );
});
