import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { OrderStatus, OrderType } from "@/generated/prisma/enums";

import {
  getNextOrderStatus,
  isOrderStatus,
  isOrderStatusForType,
  isTerminalOrderStatus,
} from "./order-status";

type LockedOrder = {
  type: string;
  status: string;
};

export type AdvanceOrderStatusResult = {
  type: OrderType;
  previousStatus: OrderStatus;
  status: OrderStatus;
  statusUpdatedAt: Date;
};

export class OrderStatusNotFoundError extends Error {
  constructor() {
    super("No se pudo completar la operación.");
    this.name = "OrderStatusNotFoundError";
  }
}

export class OrderStatusMismatchError extends Error {
  constructor() {
    super("El estado no corresponde al tipo de orden.");
    this.name = "OrderStatusMismatchError";
  }
}

export class OrderStatusConflictError extends Error {
  constructor() {
    super("El estado de la orden ya cambió.");
    this.name = "OrderStatusConflictError";
  }
}

export class OrderStatusTerminalError extends Error {
  constructor() {
    super("La orden ya está en su estado final.");
    this.name = "OrderStatusTerminalError";
  }
}

async function lockOrder(
  transaction: Prisma.TransactionClient,
  orderId: string,
): Promise<LockedOrder | null> {
  const rows = await transaction.$queryRaw<LockedOrder[]>`
    SELECT "type", "status"
    FROM "orders"
    WHERE "id" = ${orderId} AND "deletedAt" IS NULL
    FOR UPDATE
  `;

  return rows[0] ?? null;
}

export async function advanceOrderStatusForActor(
  db: PrismaClient,
  orderId: string,
  expectedStatus: OrderStatus,
): Promise<AdvanceOrderStatusResult> {
  if (!isOrderStatus(expectedStatus)) {
    throw new OrderStatusMismatchError();
  }

  return db.$transaction(async (transaction) => {
    const order = await lockOrder(transaction, orderId);

    if (!order) {
      throw new OrderStatusNotFoundError();
    }

    if (
      !(Object.values(OrderType) as string[]).includes(order.type) ||
      !isOrderStatus(order.status)
    ) {
      throw new OrderStatusMismatchError();
    }

    const type = order.type as OrderType;
    const currentStatus = order.status;

    if (!isOrderStatusForType(type, currentStatus)) {
      throw new OrderStatusMismatchError();
    }

    if (!isOrderStatusForType(type, expectedStatus)) {
      throw new OrderStatusMismatchError();
    }

    if (currentStatus !== expectedStatus) {
      throw new OrderStatusConflictError();
    }

    if (isTerminalOrderStatus(currentStatus)) {
      throw new OrderStatusTerminalError();
    }

    const nextStatus = getNextOrderStatus(type, currentStatus);

    if (!nextStatus) {
      throw new OrderStatusTerminalError();
    }

    const statusUpdatedAt = new Date();
    const update = await transaction.order.updateMany({
      where: {
        id: orderId,
        status: expectedStatus,
        deletedAt: null,
      },
      data: {
        status: nextStatus,
        statusUpdatedAt,
      },
    });

    if (update.count === 0) {
      throw new OrderStatusConflictError();
    }

    return {
      type,
      previousStatus: currentStatus,
      status: nextStatus,
      statusUpdatedAt,
    };
  });
}
