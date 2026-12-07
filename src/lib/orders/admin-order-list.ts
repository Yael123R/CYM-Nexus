import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { OrderStatus, OrderType } from "@/generated/prisma/enums";

export const ADMIN_ORDER_PAGE_SIZE = 10;
export const ADMIN_ORDER_SEARCH_MAX_LENGTH = 100;

export type AdminOrderListFilters = {
  q: string;
  type: OrderType | null;
  status: OrderStatus | null;
  page: number;
};

export type AdminOrderListItem = {
  id: string;
  correlativo: number;
  createdAt: Date;
  clientName: string;
  clientDocument: string;
  equipmentName: string;
  equipmentSerial: string | null;
  type: OrderType;
  status: OrderStatus;
};

export type AdminOrderListResult = {
  items: AdminOrderListItem[];
  total: number;
  page: number;
  pageCount: number;
  pageSize: number;
};

export const adminOrderListSelect = {
  id: true,
  correlativo: true,
  createdAt: true,
  clientName: true,
  clientDocument: true,
  equipmentName: true,
  equipmentSerial: true,
  type: true,
  status: true,
} satisfies Prisma.OrderSelect;

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseOrderType(value: string | undefined): OrderType | null {
  return value && (Object.values(OrderType) as string[]).includes(value)
    ? (value as OrderType)
    : null;
}

function parseOrderStatus(value: string | undefined): OrderStatus | null {
  return value && (Object.values(OrderStatus) as string[]).includes(value)
    ? (value as OrderStatus)
    : null;
}

function parsePage(value: string | undefined): number {
  if (!value || !/^\d+$/.test(value)) {
    return 1;
  }

  const page = Number(value);

  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

export function parseAdminOrderListParams(
  input: Record<string, string | string[] | undefined>,
): AdminOrderListFilters {
  const q = (firstValue(input.q) ?? "")
    .trim()
    .slice(0, ADMIN_ORDER_SEARCH_MAX_LENGTH);

  return {
    q,
    type: parseOrderType(firstValue(input.type)),
    status: parseOrderStatus(firstValue(input.status)),
    page: parsePage(firstValue(input.page)),
  };
}

export function buildAdminOrderListWhere(
  filters: AdminOrderListFilters,
): Prisma.OrderWhereInput {
  const where: Prisma.OrderWhereInput = { deletedAt: null };

  if (filters.type) {
    where.type = filters.type;
  }

  if (filters.status) {
    where.status = filters.status;
  }

  if (filters.q) {
    const search = filters.q;
    const conditions: Prisma.OrderWhereInput[] = [
      { clientName: { contains: search, mode: "insensitive" } },
      { clientDocument: { contains: search, mode: "insensitive" } },
      { equipmentSerial: { contains: search, mode: "insensitive" } },
    ];

    if (/^\d{1,9}$/.test(search)) {
      conditions.unshift({ correlativo: Number(search) });
    }

    where.OR = conditions;
  }

  return where;
}

export function buildAdminOrderListHref(
  filters: AdminOrderListFilters,
): string {
  const params = new URLSearchParams();

  if (filters.q) {
    params.set("q", filters.q);
  }

  if (filters.type) {
    params.set("type", filters.type);
  }

  if (filters.status) {
    params.set("status", filters.status);
  }

  if (filters.page > 1) {
    params.set("page", String(filters.page));
  }

  const query = params.toString();

  return query ? `/admin/ordenes?${query}` : "/admin/ordenes";
}

export async function listAdminOrders(
  db: PrismaClient,
  filters: AdminOrderListFilters,
): Promise<AdminOrderListResult> {
  const where = buildAdminOrderListWhere(filters);
  const total = await db.order.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / ADMIN_ORDER_PAGE_SIZE));
  const page = Math.min(filters.page, pageCount);
  const items = await db.order.findMany({
    where,
    select: adminOrderListSelect,
    orderBy: [{ createdAt: "desc" }, { correlativo: "desc" }],
    skip: (page - 1) * ADMIN_ORDER_PAGE_SIZE,
    take: ADMIN_ORDER_PAGE_SIZE,
  });

  return {
    items,
    total,
    page,
    pageCount,
    pageSize: ADMIN_ORDER_PAGE_SIZE,
  };
}
