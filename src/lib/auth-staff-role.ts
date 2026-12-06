import "server-only";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { isStaffRole, type StaffRole } from "@/lib/auth-roles";
import { prisma } from "@/lib/prisma";

type AuthSession = NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>;

export type StaffSession = AuthSession & {
  role: StaffRole;
};

export class StaffAuthorizationError extends Error {
  constructor(message = "No autorizado.") {
    super(message);
    this.name = "StaffAuthorizationError";
  }
}

export async function requireStaffRole(
  ...allowedRoles: StaffRole[]
): Promise<StaffSession> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new StaffAuthorizationError();
  }

  const sessionRoleValue = session.user.role as
    string | string[] | null | undefined;
  const sessionRole = Array.isArray(sessionRoleValue)
    ? sessionRoleValue[0]
    : sessionRoleValue;

  if (!isStaffRole(sessionRole) || !allowedRoles.includes(sessionRole)) {
    throw new StaffAuthorizationError();
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      role: true,
      banned: true,
      banExpires: true,
    },
  });

  if (!user || !isStaffRole(user.role) || !allowedRoles.includes(user.role)) {
    throw new StaffAuthorizationError();
  }

  const banActive =
    user.banned === true &&
    (user.banExpires === null || user.banExpires > new Date());

  if (banActive) {
    throw new StaffAuthorizationError();
  }

  return {
    ...session,
    role: user.role,
  };
}
