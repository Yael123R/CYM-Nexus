import { describe, expect, it, vi } from "vitest";

import type { PrismaClient } from "@/generated/prisma/client";
import { OrderStatus, OrderType } from "@/generated/prisma/enums";

import { getAdminDashboardData } from "./admin-order-dashboard";

function createDb() {
  return {
    order: {
      groupBy: vi.fn().mockResolvedValue([
        {
          type: OrderType.SERVICIO_TECNICO,
          status: OrderStatus.INGRESADO,
          _count: { _all: 3 },
        },
        {
          type: OrderType.SERVICIO_TECNICO,
          status: OrderStatus.LISTO_PARA_ENTREGA,
          _count: { _all: 2 },
        },
        {
          type: OrderType.GARANTIA_RMA,
          status: OrderStatus.ENVIADO_A_STA,
          _count: { _all: 1 },
        },
        {
          type: OrderType.SERVICIO_TECNICO,
          status: OrderStatus.ENTREGADO,
          _count: { _all: 4 },
        },
      ]),
      count: vi.fn().mockResolvedValue(10),
      findMany: vi.fn().mockResolvedValue([
        {
          id: "order-1",
          correlativo: 10,
          createdAt: new Date("2026-12-07T12:00:00.000Z"),
          clientName: "Ana Torres",
          clientDocument: "12345678",
          equipmentName: "Laptop",
          equipmentSerial: "SERIE-1",
          type: OrderType.SERVICIO_TECNICO,
          status: OrderStatus.INGRESADO,
        },
      ]),
    },
  } as unknown as PrismaClient;
}

describe("getAdminDashboardData", () => {
  it("resume órdenes activas, listas y entregadas", async () => {
    const data = await getAdminDashboardData(createDb());

    expect(data.totalCount).toBe(10);
    expect(data.deliveredCount).toBe(4);
    expect(data.activeCount).toBe(6);
    expect(data.serviceActiveCount).toBe(5);
    expect(data.guaranteeActiveCount).toBe(1);
    expect(data.readyCount).toBe(2);
    expect(data.statusCounts[OrderStatus.INGRESADO]).toBe(3);
    expect(data.recentOrders).toHaveLength(1);
  });
});
