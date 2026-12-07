"use server";

import { ZodError } from "zod";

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

function getAppBaseUrl(): string | null {
  const configured = process.env.APP_BASE_URL?.trim();

  if (!configured) {
    return null;
  }

  try {
    const url = new URL(configured);

    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }

    return url.toString().replace(/\/$/, "");
  } catch {
    return null;
  }
}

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
    session = await requireStaffRole("administracion", "recepcion");
  } catch (error) {
    if (error instanceof StaffAuthorizationError) {
      return { ok: false, code: "unauthorized" };
    }

    return { ok: false, code: "generic" };
  }

  const appBaseUrl = getAppBaseUrl();

  if (!appBaseUrl) {
    return { ok: false, code: "config" };
  }

  try {
    const { order, trackingToken } = await createOrder(
      prisma,
      session.user.id,
      input,
    );

    return {
      ok: true,
      order: toReceipt(order),
      trackingUrl: `${appBaseUrl}/s/${trackingToken}`,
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
