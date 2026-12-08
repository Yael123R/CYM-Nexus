import { STAFF_ROLES } from "@/lib/auth-roles";
import { requireStaffRole } from "@/lib/auth-staff-role";
import { prisma } from "@/lib/prisma";
import { getAdminOrderReceiptTrackingUrl } from "./admin-order-receipt-tracking";
import {
  regenerateTrackingTokenForActor,
  revokeTrackingTokenForActor,
} from "./tracking-token-lifecycle";

export async function getTrackingLink(
  orderId: string,
): Promise<string | null> {
  await requireStaffRole(...STAFF_ROLES);

  return getAdminOrderReceiptTrackingUrl(prisma, orderId);
}

export async function revokeTrackingToken(
  orderId: string,
): Promise<{ revoked: boolean }> {
  const session = await requireStaffRole(...STAFF_ROLES);

  return revokeTrackingTokenForActor(prisma, orderId, session.user.id);
}

export async function regenerateTrackingToken(
  orderId: string,
  expectedVersion: number,
): Promise<{ trackingToken: string }> {
  const session = await requireStaffRole(...STAFF_ROLES);

  return regenerateTrackingTokenForActor(
    prisma,
    orderId,
    session.user.id,
    expectedVersion,
  );
}
