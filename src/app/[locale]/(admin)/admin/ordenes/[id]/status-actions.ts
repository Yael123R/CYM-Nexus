"use server";

import type { OrderStatus } from "@/generated/prisma/enums";
import { STAFF_ROLES } from "@/lib/auth-roles";
import {
  requireStaffRole,
  StaffAuthorizationError,
} from "@/lib/auth-staff-role";
import { isValidAdminOrderId } from "@/lib/orders/admin-order-detail";
import {
  advanceOrderStatusForActor,
  OrderStatusConflictError,
  OrderStatusMismatchError,
  OrderStatusNotFoundError,
  OrderStatusTerminalError,
} from "@/lib/orders/advance-order-status";
import { isOrderStatus } from "@/lib/orders/order-status";
import { prisma } from "@/lib/prisma";

export type AdvanceOrderStatusErrorCode =
  | "unauthorized"
  | "notFound"
  | "conflict"
  | "terminal"
  | "invalidStatus"
  | "generic";

export type AdvanceOrderStatusActionResult =
  | {
      ok: true;
      status: OrderStatus;
      statusUpdatedAt: string;
    }
  | { ok: false; code: AdvanceOrderStatusErrorCode };

function mapAdvanceError(error: unknown): AdvanceOrderStatusErrorCode {
  if (error instanceof StaffAuthorizationError) {
    return "unauthorized";
  }

  if (error instanceof OrderStatusNotFoundError) {
    return "notFound";
  }

  if (error instanceof OrderStatusConflictError) {
    return "conflict";
  }

  if (error instanceof OrderStatusTerminalError) {
    return "terminal";
  }

  if (error instanceof OrderStatusMismatchError) {
    return "invalidStatus";
  }

  return "generic";
}

export async function advanceOrderStatusAction(
  orderId: string,
  expectedStatus: string,
): Promise<AdvanceOrderStatusActionResult> {
  if (!isValidAdminOrderId(orderId)) {
    return { ok: false, code: "notFound" };
  }

  if (!isOrderStatus(expectedStatus)) {
    return { ok: false, code: "invalidStatus" };
  }

  try {
    await requireStaffRole(...STAFF_ROLES);

    const result = await advanceOrderStatusForActor(
      prisma,
      orderId,
      expectedStatus,
    );

    return {
      ok: true,
      status: result.status,
      statusUpdatedAt: result.statusUpdatedAt.toISOString(),
    };
  } catch (error) {
    return { ok: false, code: mapAdvanceError(error) };
  }
}
