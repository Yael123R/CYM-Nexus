import { afterAll, beforeEach, describe, expect, it } from "vitest";

import {
  createTestStaffUser,
  disconnectTestPrisma,
  getTestPrisma,
  truncateOrders,
} from "@/test/db";
import { createOrder } from "./create-order";
import { getPublicOrderByToken } from "./public-order";
import { buildPublicTrackingView } from "./public-tracking";
import { buildPublicTrackingSteps } from "./public-tracking-steps";

const serviceOrder = {
  type: "SERVICIO_TECNICO",
  clientName: "Cliente de prueba",
  clientDocument: "12345678",
  clientWhatsapp: "959 378 700",
  equipmentName: "Laptop",
  physicalConditions: ["GOOD"],
  reportedIssue: "No enciende",
};

beforeEach(async () => {
  await truncateOrders();
});

afterAll(async () => {
  await disconnectTestPrisma();
});

describe("flujo publico de seguimiento", () => {
  it("resuelve la orden creada desde su token y calcula el stepper", async () => {
    const prisma = getTestPrisma();
    const actor = await createTestStaffUser();

    const { order, trackingToken } = await createOrder(
      prisma,
      actor.id,
      serviceOrder,
    );

    const publicOrder = await getPublicOrderByToken(prisma, trackingToken);

    expect(publicOrder).toMatchObject({
      correlativo: order.correlativo,
      type: "SERVICIO_TECNICO",
      status: "INGRESADO",
      equipmentName: "Laptop",
      reportedIssue: "No enciende",
    });

    const view = buildPublicTrackingView(publicOrder);

    expect(view).not.toBeNull();
    expect(view).not.toHaveProperty("clientDocument");
    expect(view).not.toHaveProperty("clientWhatsapp");

    const progress = buildPublicTrackingSteps(view!.type, view!.status);

    expect(progress.attention).toBe(false);
    expect(progress.currentIndex).toBe(0);
    expect(progress.steps.map((step) => step.key)).toEqual([
      "received",
      "diagnosis",
      "repair",
      "readyForPickup",
      "delivered",
    ]);
    expect(progress.steps[0]).toEqual({ key: "received", state: "current" });
    expect(
      progress.steps.slice(1).every((step) => step.state === "pending"),
    ).toBe(true);
  });

  it("no expone una orden con un token que no corresponde", async () => {
    const prisma = getTestPrisma();
    const actor = await createTestStaffUser();

    await createOrder(prisma, actor.id, serviceOrder);

    await expect(
      getPublicOrderByToken(
        prisma,
        "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
      ),
    ).resolves.toBeNull();
  });
});
