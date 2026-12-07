import { describe, expect, it, vi } from "vitest";

import type { PrismaClient } from "@/generated/prisma/client";

import {
  ADMIN_ORDER_PAGE_SIZE,
  buildAdminOrderListHref,
  buildAdminOrderListWhere,
  listAdminOrders,
  parseAdminOrderListParams,
} from "./admin-order-list";

const row = {
  id: "order-1",
  correlativo: 7,
  createdAt: new Date("2026-12-06T12:00:00.000Z"),
  clientName: "Ana Torres",
  clientDocument: "12345678",
  equipmentName: "Laptop",
  equipmentSerial: "SERIE-XYZ",
  type: "SERVICIO_TECNICO" as const,
  status: "INGRESADO" as const,
};

describe("parseAdminOrderListParams", () => {
  it("normaliza la búsqueda y acepta filtros y página válidos", () => {
    expect(
      parseAdminOrderListParams({
        q: "  Ana Torres  ",
        type: "GARANTIA_RMA",
        status: "INGRESADO_GARANTIA",
        page: "3",
      }),
    ).toEqual({
      q: "Ana Torres",
      type: "GARANTIA_RMA",
      status: "INGRESADO_GARANTIA",
      page: 3,
    });
  });

  it("ignora parámetros inválidos y usa la primera ocurrencia", () => {
    expect(
      parseAdminOrderListParams({
        q: ["  Laptop  ", "otro"],
        type: "NO_EXISTE",
        status: "TAMPOCO",
        page: "-2",
      }),
    ).toEqual({
      q: "Laptop",
      type: null,
      status: null,
      page: 1,
    });
  });

  it("recorta una búsqueda demasiado larga", () => {
    const result = parseAdminOrderListParams({ q: "a".repeat(150) });

    expect(result.q).toHaveLength(100);
  });

  it("usa página 1 cuando el valor no es un entero positivo", () => {
    expect(parseAdminOrderListParams({ page: "2.5" }).page).toBe(1);
    expect(parseAdminOrderListParams({ page: "abc" }).page).toBe(1);
    expect(parseAdminOrderListParams({ page: "0" }).page).toBe(1);
  });
});

describe("buildAdminOrderListWhere", () => {
  const base = { q: "", type: null, status: null, page: 1 } as const;

  it("busca por número, nombre, documento y serie", () => {
    expect(buildAdminOrderListWhere({ ...base, q: "000123" })).toEqual({
      deletedAt: null,
      OR: [
        { correlativo: 123 },
        { clientName: { contains: "000123", mode: "insensitive" } },
        { clientDocument: { contains: "000123", mode: "insensitive" } },
        { equipmentSerial: { contains: "000123", mode: "insensitive" } },
      ],
    });
  });

  it("no busca por correlativo cuando la búsqueda no es numérica", () => {
    const where = buildAdminOrderListWhere({ ...base, q: "Ana" });

    expect(where.deletedAt).toBeNull();
    expect(where.OR).toEqual([
      { clientName: { contains: "Ana", mode: "insensitive" } },
      { clientDocument: { contains: "Ana", mode: "insensitive" } },
      { equipmentSerial: { contains: "Ana", mode: "insensitive" } },
    ]);
  });

  it("aplica filtros de tipo y estado junto con la búsqueda", () => {
    expect(
      buildAdminOrderListWhere({
        ...base,
        q: "Ana",
        type: "GARANTIA_RMA",
        status: "INGRESADO_GARANTIA",
      }),
    ).toEqual({
      type: "GARANTIA_RMA",
      status: "INGRESADO_GARANTIA",
      deletedAt: null,
      OR: [
        { clientName: { contains: "Ana", mode: "insensitive" } },
        { clientDocument: { contains: "Ana", mode: "insensitive" } },
        { equipmentSerial: { contains: "Ana", mode: "insensitive" } },
      ],
    });
  });
});

describe("buildAdminOrderListHref", () => {
  const base = { q: "", type: null, status: null, page: 1 } as const;

  it("incluye búsqueda, filtros y página cuando corresponde", () => {
    expect(
      buildAdminOrderListHref({
        q: "Ana Torres",
        type: "SERVICIO_TECNICO",
        status: "INGRESADO",
        page: 2,
      }),
    ).toBe(
      "/admin/ordenes?q=Ana+Torres&type=SERVICIO_TECNICO&status=INGRESADO&page=2",
    );
  });

  it("omite la página 1 y los valores vacíos", () => {
    expect(buildAdminOrderListHref(base)).toBe("/admin/ordenes");
  });
});

describe("listAdminOrders", () => {
  it("pagina, ordena por más recientes y usa un select explícito", async () => {
    const count = vi.fn().mockResolvedValue(21);
    const findMany = vi.fn().mockResolvedValue([row]);
    const db = {
      order: { count, findMany },
    } as unknown as PrismaClient;

    const result = await listAdminOrders(
      db,
      parseAdminOrderListParams({ page: "2" }),
    );

    expect(count).toHaveBeenCalledWith({ where: { deletedAt: null } });

    const args = findMany.mock.calls[0][0];
    expect(args.orderBy).toEqual([
      { createdAt: "desc" },
      { correlativo: "desc" },
    ]);
    expect(args.skip).toBe(ADMIN_ORDER_PAGE_SIZE);
    expect(args.take).toBe(ADMIN_ORDER_PAGE_SIZE);
    expect(args.where).toEqual({ deletedAt: null });
    expect(Object.keys(args.select).sort()).toEqual([
      "clientDocument",
      "clientName",
      "correlativo",
      "createdAt",
      "equipmentName",
      "equipmentSerial",
      "id",
      "status",
      "type",
    ]);
    expect(args.select).not.toHaveProperty("trackingTokenHash");
    expect(args.select).not.toHaveProperty("createdById");
    expect(args.select).not.toHaveProperty("tokenAudit");

    expect(result).toEqual({
      items: [row],
      total: 21,
      page: 2,
      pageCount: 3,
      pageSize: ADMIN_ORDER_PAGE_SIZE,
    });
  });

  it("ajusta la página solicitada al último resultado disponible", async () => {
    const count = vi.fn().mockResolvedValue(3);
    const findMany = vi.fn().mockResolvedValue([row]);
    const db = {
      order: { count, findMany },
    } as unknown as PrismaClient;

    const result = await listAdminOrders(
      db,
      parseAdminOrderListParams({ page: "99" }),
    );

    expect(findMany.mock.calls[0][0].skip).toBe(0);
    expect(result.page).toBe(1);
    expect(result.pageCount).toBe(1);
  });
});
