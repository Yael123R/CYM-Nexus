import { requireStaffRole } from "@/lib/auth-staff-role";
import { prisma } from "@/lib/prisma";

import { softDeleteOrderForActor } from "./delete-order";

export async function deleteOrder(
  orderId: string,
): Promise<{ deleted: boolean }> {
  const session = await requireStaffRole("superadmin");

  return softDeleteOrderForActor(prisma, orderId, session.user.id);
}
