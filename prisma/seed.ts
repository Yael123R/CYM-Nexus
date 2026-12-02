import "dotenv/config";

import { auth } from "../src/lib/auth";
import {
  STAFF_ROLE_LABELS,
  isStaffRole,
  type StaffRole,
} from "../src/lib/auth-roles";
import { prisma } from "../src/lib/prisma";

const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.SEED_ADMIN_PASSWORD;
const name = process.env.SEED_ADMIN_NAME?.trim() || "Administrador CYM";
const seedRole = process.env.SEED_ADMIN_ROLE?.trim() || "administracion";

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

if (!email) {
  fail("SEED_ADMIN_EMAIL no está definida.");
}

if (!password) {
  fail("SEED_ADMIN_PASSWORD no está definida.");
}

if (password.length < 8) {
  fail("SEED_ADMIN_PASSWORD debe tener al menos 8 caracteres.");
}

if (!isStaffRole(seedRole)) {
  fail(
    `SEED_ADMIN_ROLE debe ser uno de: ${Object.keys(STAFF_ROLE_LABELS).join(", ")}.`,
  );
}

const adminEmail: string = email;
const adminPassword: string = password;
const adminRole: StaffRole = seedRole;

async function main() {
  const existingUser = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (existingUser) {
    const updatedUser = await prisma.user.update({
      where: { id: existingUser.id },
      data: { role: adminRole },
    });

    console.log(
      `El usuario ${updatedUser.email} ya existía; rol actualizado a ${updatedUser.role}.`,
    );
    return;
  }

  const createdUser = await auth.api.createUser({
    body: {
      email: adminEmail,
      password: adminPassword,
      name,
      role: adminRole,
    },
  });

  console.log(
    `Usuario administrador creado: ${createdUser.user.email} (${createdUser.user.role}).`,
  );
}

main()
  .catch((error) => {
    console.error("No se pudo ejecutar el seed del administrador.", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
