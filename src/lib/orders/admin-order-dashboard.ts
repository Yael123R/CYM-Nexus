import type { PrismaClient } from "@/generated/prisma/client";
import {
  OrderStatus,
  OrderType,
  type OrderStatus as OrderStatusValue,
} from "@/generated/prisma/enums";

export type DashboardRecentOrder = {
  id: string;
  correlativo: number;
  createdAt: Date;
  clientName: string;
  equipmentName: string;
  status: OrderStatusValue;
};

export type AdminDashboardData = {
  activeCount: number;
  serviceActiveCount: number;
  guaranteeActiveCount: number;
  readyCount: number;
  deliveredCount: number;
  totalCount: number;
  statusCounts: Record<OrderStatusValue, number>;
  recentOrders: DashboardRecentOrder[];
};

function emptyStatusCounts(): Record<OrderStatusValue, number> {
  return Object.fromEntries(
    Object.values(OrderStatus).map((status) => [status, 0]),
  ) as Record<OrderStatusValue, number>;
}

export async function getAdminDashboardData(
  db: PrismaClient,
): Promise<AdminDashboardData> {
  const [grouped, totalCount, recentOrders] = await Promise.all([
    db.order.groupBy({
      by: ["type", "status"],
      where: { deletedAt: null },
      _count: { _all: true },
    }),
    db.order.count({ where: { deletedAt: null } }),
    db.order.findMany({
      where: { deletedAt: null },
      select: {
        id: true,
        correlativo: true,
        createdAt: true,
        clientName: true,
        equipmentName: true,
        status: true,
      },
      orderBy: [{ createdAt: "desc" }, { correlativo: "desc" }],
      take: 5,
    }),
  ]);

  const statusCounts = emptyStatusCounts();
  let serviceActiveCount = 0;
  let guaranteeActiveCount = 0;

  for (const row of grouped) {
    statusCounts[row.status] += row._count._all;

    if (row.status === OrderStatus.ENTREGADO) {
      continue;
    }

    if (row.type === OrderType.SERVICIO_TECNICO) {
      serviceActiveCount += row._count._all;
    }

    if (row.type === OrderType.GARANTIA_RMA) {
      guaranteeActiveCount += row._count._all;
    }
  }

  return {
    activeCount: totalCount - statusCounts[OrderStatus.ENTREGADO],
    serviceActiveCount,
    guaranteeActiveCount,
    readyCount:
      statusCounts[OrderStatus.LISTO_PARA_ENTREGA] +
      statusCounts[OrderStatus.LISTO_ENTREGA_GARANTIA],
    deliveredCount: statusCounts[OrderStatus.ENTREGADO],
    totalCount,
    statusCounts,
    recentOrders,
  };
}
