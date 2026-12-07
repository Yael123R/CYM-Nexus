"use server";

import { ZodError } from "zod";

import { getAppBaseUrl } from "@/lib/app-url";
import { STAFF_ROLES } from "@/lib/auth-roles";
import {
  requireStaffRole,
  StaffAuthorizationError,
} from "@/lib/auth-staff-role";
import { createOrder } from "@/lib/orders/create-order";
import type {
  CreateOrderActionResult,
  OrderReceiptData,
} from "@/lib/orders/new-order-types";
import type { Order } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

function toReceipt(order: Order): OrderReceiptData {
  return {
    correlativo: order.correlativo,
    createdAt: order.createdAt.toISOString(),
    type: order.type,
    purchaseDocument: order.purchaseDocument,
    clientName: order.clientName,
    clientDocument: order.clientDocument,
    clientWhatsapp: order.clientWhatsapp,
    clientEmail: order.clientEmail,
    equipmentName: order.equipmentName,
    equipmentBrand: order.equipmentBrand,
    equipmentModel: order.equipmentModel,
    equipmentSerial: order.equipmentSerial,
    accessories: order.accessories,
    accessoriesOther: order.accessoriesOther,
    physicalConditions: order.physicalConditions,
    reportedIssue: order.reportedIssue,
    observations: order.observations,
  };
}

export async function createOrderAction(
  input: unknown,
): Promise<CreateOrderActionResult> {
  let session;

  try {
    session = await requireStaffRole(...STAFF_ROLES);
  } catch (error) {
    if (error instanceof StaffAuthorizationError) {
      return { ok: false, code: "unauthorized" };
    }

    return { ok: false, code: "generic" };
  }

  const appBaseUrl = await getAppBaseUrl();

  if (!appBaseUrl) {
    return { ok: false, code: "config" };
  }

  try {
    const { order, trackingToken } = await createOrder(
      prisma,
      session.user.id,
      input,
    );
    const trackingUrl = `${appBaseUrl}/s/${trackingToken}`;

    return {
      ok: true,
      order: toReceipt(order),
      trackingUrl,
    };
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        ok: false,
        code: "validation",
        fieldErrors: error.flatten().fieldErrors,
      };
    }

    return { ok: false, code: "generic" };
  }
}
