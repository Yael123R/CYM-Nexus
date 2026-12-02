import "server-only";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { isStaffRole } from "@/lib/auth-roles";

export async function getCurrentSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return null;
  }

  const roleValue = session.user.role as
    | string
    | string[]
    | null
    | undefined;
  const role = Array.isArray(roleValue) ? roleValue[0] : roleValue;

  return {
    ...session,
    role: isStaffRole(role) ? role : null,
  };
}

export type CurrentSession = NonNullable<
  Awaited<ReturnType<typeof getCurrentSession>>
>;
