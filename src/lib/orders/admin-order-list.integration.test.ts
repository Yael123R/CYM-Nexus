import { afterAll, beforeEach, describe, expect, it } from "vitest";

import {
  createTestStaffUser,
  disconnectTestPrisma,
  getTestPrisma,
  truncateOrders,
} from "@/test/db";

import { listAdminOrders, parseAdminOrderListParams } from "./admin-order-list";
import { createOrder } from "./create-order";
import { formatCorrelativo } from "./order-correlativo";

const baseOrder = {
  type: "SERVICIO_TECNICO",
  clientName: "Cliente de prueba",
  clientDocument: "12345678",
  clientWhatsapp: "959 378 700",
  equipmentName: "Laptop",
  physicalConditions: ["GOOD"],
  reportedIssue: "No enciende",
};

async function createTestOrder(overrides: Record<string, unknown> = {}) {
  const prisma = getTestPrisma();
  const actor = await createTestStaffUser();
  const result = await createOrder(prisma, actor.id, {
    ...baseOrder,
    ...overrides,
  });

  return result.order;
}

beforeEach(async () => {
  await truncateOrders();
});

afterAll(async () => {
  await disconnectTestPrisma();
});

describe("listAdminOrders", () => {
  it("busca por número de orden", async () => {
    await createTestOrder({ clientName: "Primero" });
    const second = await createTestOrder({ clientName: "Segundo" });
    await createTestOrder({ clientName: "Tercero" });

    const result = await listAdminOrders(
      getTestPrisma(),
      parseAdminOrderListParams({ q: formatCorrelativo(second.correlativo) }),
    );

    expect(result.items).toHaveLength(1);
    expect(result.items[0]?.id).toBe(second.id);
  });

  it("busca por nombre de cliente", async () => {
    await createTestOrder({ clientName: "Ana Torres" });
    await createTestOrder({ clientName: "Luis Pérez" });

    const result = await listAdminOrders(
      getTestPrisma(),
      parseAdminOrderListParams({ q: "Torres" }),
    );

    expect(result.items).toHaveLength(1);
    expect(result.items[0]?.clientName).toBe("Ana Torres");
  });

  it("busca por DNI o RUC", async () => {
    await createTestOrder({ clientDocument: "12345678" });
    await createTestOrder({ clientDocument: "20123456789" });

    const result = await listAdminOrders(
      getTestPrisma(),
      parseAdminOrderListParams({ q: "20123456789" }),
    );

    expect(result.items).toHaveLength(1);
    expect(result.items[0]?.clientDocument).toBe("20123456789");
  });

  it("busca por número de serie", async () => {
    await createTestOrder({ equipmentSerial: "SERIE-ALFA" });
    await createTestOrder({ equipmentSerial: "SERIE-BETA" });

    const result = await listAdminOrders(
      getTestPrisma(),
      parseAdminOrderListParams({ q: "BETA" }),
    );

    expect(result.items).toHaveLength(1);
    expect(result.items[0]?.equipmentSerial).toBe("SERIE-BETA");
  });

  it("filtra por tipo y estado", async () => {
    await createTestOrder({ clientName: "Servicio" });
    const guarantee = await createTestOrder({
      type: "GARANTIA_RMA",
      clientDocument: "20123456789",
      purchaseDocument: "FACTURA-001",
      clientName: "Garantía",
    });

    const byType = await listAdminOrders(
      getTestPrisma(),
      parseAdminOrderListParams({ type: "GARANTIA_RMA" }),
    );
    const byStatus = await listAdminOrders(
      getTestPrisma(),
      parseAdminOrderListParams({ status: "INGRESADO_GARANTIA" }),
    );

    expect(byType.items).toHaveLength(1);
    expect(byType.items[0]?.id).toBe(guarantee.id);
    expect(byStatus.items).toHaveLength(1);
    expect(byStatus.items[0]?.id).toBe(guarantee.id);
  });

  it("pagina en el servidor y ordena de más reciente a más antiguo", async () => {
    const created = [];

    for (let index = 0; index < 12; index += 1) {
      created.push(await createTestOrder({ clientName: `Cliente ${index}` }));
    }

    const firstPage = await listAdminOrders(
      getTestPrisma(),
      parseAdminOrderListParams({}),
    );
    const secondPage = await listAdminOrders(
      getTestPrisma(),
      parseAdminOrderListParams({ page: "2" }),
    );

    expect(firstPage.total).toBe(12);
    expect(firstPage.pageCount).toBe(2);
    expect(firstPage.items).toHaveLength(10);
    expect(firstPage.items[0]?.id).toBe(created[11]?.id);
    expect(secondPage.items).toHaveLength(2);
    expect(secondPage.items[0]?.id).toBe(created[1]?.id);
    expect(secondPage.items[1]?.id).toBe(created[0]?.id);
  });

  it("ignora parámetros inválidos y no expone token ni auditoría", async () => {
    await createTestOrder();

    const result = await listAdminOrders(
      getTestPrisma(),
      parseAdminOrderListParams({
        type: "NO_EXISTE",
        status: "NO_EXISTE",
        page: "-5",
      }),
    );

    expect(result.total).toBe(1);
    expect(result.page).toBe(1);
    expect(result.items[0]).not.toHaveProperty("trackingTokenHash");
    expect(result.items[0]).not.toHaveProperty("trackingTokenVersion");
    expect(result.items[0]).not.toHaveProperty("createdById");
    expect(result.items[0]).not.toHaveProperty("tokenAudit");
  });
});
