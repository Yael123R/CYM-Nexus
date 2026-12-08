"use server";

import { getAppBaseUrl } from "@/lib/app-url";
import { StaffAuthorizationError } from "@/lib/auth-staff-role";
import { isValidAdminOrderId } from "@/lib/orders/admin-order-detail";
import { OrderNotFoundError } from "@/lib/orders/delete-order";
import { deleteOrder } from "@/lib/orders/delete-order-service";
import {
  InvalidExpectedVersionError,
  OrderTokenNotFoundError,
  TokenVersionConflictError,
} from "@/lib/orders/tracking-token-lifecycle";
import {
  getTrackingLink,
  regenerateTrackingToken,
  revokeTrackingToken,
} from "@/lib/orders/tracking-token-service";

export type TrackingActionErrorCode =
  "unauthorized" | "notFound" | "conflict" | "config" | "generic";

export type GetTrackingLinkActionResult =
  | { ok: true; trackingUrl: string }
  | { ok: false; code: TrackingActionErrorCode };

export type RevokeTrackingTokenActionResult =
  { ok: true; revoked: boolean } | { ok: false; code: TrackingActionErrorCode };

export type RegenerateTrackingTokenActionResult =
  | { ok: true; trackingUrl: string; trackingTokenVersion: number }
  | { ok: false; code: TrackingActionErrorCode };

export type DeleteOrderActionResult =
  { ok: true } | { ok: false; code: "unauthorized" | "notFound" | "generic" };

function mapDeleteError(
  error: unknown,
): "unauthorized" | "notFound" | "generic" {
  if (error instanceof StaffAuthorizationError) {
    return "unauthorized";
  }

  if (error instanceof OrderNotFoundError) {
    return "notFound";
  }

  return "generic";
}

function mapTrackingError(error: unknown): TrackingActionErrorCode {
  if (error instanceof StaffAuthorizationError) {
    return "unauthorized";
  }

  if (error instanceof OrderTokenNotFoundError) {
    return "notFound";
  }

  if (
    error instanceof TokenVersionConflictError ||
    error instanceof InvalidExpectedVersionError
  ) {
    return "conflict";
  }

  return "generic";
}

export async function getTrackingLinkAction(
  orderId: string,
): Promise<GetTrackingLinkActionResult> {
  if (!isValidAdminOrderId(orderId)) {
    return { ok: false, code: "notFound" };
  }

  try {
    const trackingUrl = await getTrackingLink(orderId);

    if (!trackingUrl) {
      return { ok: false, code: "notFound" };
    }

    return { ok: true, trackingUrl };
  } catch (error) {
    return { ok: false, code: mapTrackingError(error) };
  }
}

export async function revokeTrackingTokenAction(
  orderId: string,
): Promise<RevokeTrackingTokenActionResult> {
  if (!isValidAdminOrderId(orderId)) {
    return { ok: false, code: "notFound" };
  }

  try {
    const result = await revokeTrackingToken(orderId);

    return { ok: true, revoked: result.revoked };
  } catch (error) {
    return { ok: false, code: mapTrackingError(error) };
  }
}

export async function deleteOrderAction(
  orderId: string,
): Promise<DeleteOrderActionResult> {
  if (!isValidAdminOrderId(orderId)) {
    return { ok: false, code: "notFound" };
  }

  try {
    await deleteOrder(orderId);

    return { ok: true };
  } catch (error) {
    return { ok: false, code: mapDeleteError(error) };
  }
}

export async function regenerateTrackingTokenAction(
  orderId: string,
  expectedVersion: number,
): Promise<RegenerateTrackingTokenActionResult> {
  if (!isValidAdminOrderId(orderId)) {
    return { ok: false, code: "notFound" };
  }

  const appBaseUrl = await getAppBaseUrl();

  if (!appBaseUrl) {
    return { ok: false, code: "config" };
  }

  try {
    const result = await regenerateTrackingToken(orderId, expectedVersion);

    return {
      ok: true,
      trackingUrl: `${appBaseUrl}/s/${result.trackingToken}`,
      trackingTokenVersion: expectedVersion + 1,
    };
  } catch (error) {
    return { ok: false, code: mapTrackingError(error) };
  }
}
