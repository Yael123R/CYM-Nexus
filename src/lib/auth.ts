import "server-only";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";

import { ac, staffRoles } from "@/lib/auth-permissions";
import { DEFAULT_STAFF_ROLE, isStaffRole } from "@/lib/auth-roles";
import { prisma } from "@/lib/prisma";

const secret = process.env.BETTER_AUTH_SECRET;
const baseURL = process.env.BETTER_AUTH_URL;

if (!secret) {
  throw new Error(
    "BETTER_AUTH_SECRET no está definida. Copia .env.example a .env y configura una clave segura.",
  );
}

if (!baseURL) {
  throw new Error(
    "BETTER_AUTH_URL no está definida. Copia .env.example a .env y configura la URL base.",
  );
}

export const auth = betterAuth({
  secret,
  baseURL,
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
  },
  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          const user = await prisma.user.findUnique({
            where: { id: session.userId },
            select: { role: true },
          });

          if (!user || !isStaffRole(user.role)) {
            throw new APIError("FORBIDDEN", {
              message: "No tienes permiso para acceder al panel.",
            });
          }
        },
      },
    },
  },
  plugins: [
    admin({
      ac,
      roles: staffRoles,
      defaultRole: DEFAULT_STAFF_ROLE,
    }),
    nextCookies(),
  ],
});
