import "dotenv/config";

import { randomUUID } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "better-auth/crypto";
import type { StaffRole } from "../src/lib/auth-roles";
import { loadDemoSeedConfig } from "../src/lib/demo/demo-seed-config";
import { PrismaClient } from "../src/generated/prisma/client";
import {
  Accessory,
  OrderStatus,
  OrderType,
  PhysicalCondition,
} from "../src/generated/prisma/enums";
import { advanceOrderStatusForActor } from "../src/lib/orders/advance-order-status";
import { createOrder } from "../src/lib/orders/create-order";
import { getNextOrderStatus } from "../src/lib/orders/order-status";

type DemoOrderSpec = {
  key: string;
  type: OrderType;
  targetStatus: OrderStatus;
  clientName: string;
  clientDocument: string;
  clientWhatsapp: string;
  clientEmail: string | null;
  purchaseDocument: string | null;
  equipmentName: string;
  equipmentBrand: string | null;
  equipmentModel: string | null;
  equipmentSerial: string;
  accessories: Accessory[];
  accessoriesOther: string | null;
  physicalConditions: PhysicalCondition[];
  reportedIssue: string;
  observations: string | null;
};

const DEMO_ORDERS: DemoOrderSpec[] = [
  {
    key: "servicio-ingresado",
    type: OrderType.SERVICIO_TECNICO,
    targetStatus: OrderStatus.INGRESADO,
    clientName: "María Fernanda Quispe",
    clientDocument: "70123456",
    clientWhatsapp: "959 111 222",
    clientEmail: "maria.quispe@example.test",
    purchaseDocument: null,
    equipmentName: "Laptop Lenovo ThinkPad E14",
    equipmentBrand: "Lenovo",
    equipmentModel: "ThinkPad E14",
    equipmentSerial: "DEMO-ST-001",
    accessories: [Accessory.CHARGER_CABLE, Accessory.CASE_BAG],
    accessoriesOther: null,
    physicalConditions: [PhysicalCondition.SCRATCHES],
    reportedIssue: "No enciende luego de un corte de energía.",
    observations: "Equipo recibido con cargador original.",
  },
  {
    key: "servicio-reparacion",
    type: OrderType.SERVICIO_TECNICO,
    targetStatus: OrderStatus.EN_REPARACION,
    clientName: "Comercial San Martín SAC",
    clientDocument: "20123456789",
    clientWhatsapp: "948 222 333",
    clientEmail: "soporte@sanmartin.example.test",
    purchaseDocument: null,
    equipmentName: "PC de escritorio",
    equipmentBrand: "HP",
    equipmentModel: "ProDesk 400 G7",
    equipmentSerial: "DEMO-ST-002",
    accessories: [Accessory.CHARGER_CABLE],
    accessoriesOther: "Cable de red",
    physicalConditions: [PhysicalCondition.GOOD],
    reportedIssue: "Reinicios aleatorios durante el uso.",
    observations: "Se realizó limpieza interna y pruebas de memoria.",
  },
  {
    key: "servicio-listo",
    type: OrderType.SERVICIO_TECNICO,
    targetStatus: OrderStatus.LISTO_PARA_ENTREGA,
    clientName: "Carlos Alberto Rojas",
    clientDocument: "70123458",
    clientWhatsapp: "912 333 444",
    clientEmail: null,
    purchaseDocument: null,
    equipmentName: "Impresora multifuncional",
    equipmentBrand: "Epson",
    equipmentModel: "L3250",
    equipmentSerial: "DEMO-ST-003",
    accessories: [Accessory.CHARGER_CABLE],
    accessoriesOther: "Cable USB",
    physicalConditions: [PhysicalCondition.GOOD],
    reportedIssue: "Atasco de papel frecuente.",
    observations: "Equipo probado y listo para recojo.",
  },
  {
    key: "servicio-entregado",
    type: OrderType.SERVICIO_TECNICO,
    targetStatus: OrderStatus.ENTREGADO,
    clientName: "Lucía Torres Vega",
    clientDocument: "70123459",
    clientWhatsapp: "955 444 555",
    clientEmail: "lucia.torres@example.test",
    purchaseDocument: null,
    equipmentName: "Monitor LG 24 pulgadas",
    equipmentBrand: "LG",
    equipmentModel: "24MK430H",
    equipmentSerial: "DEMO-ST-004",
    accessories: [Accessory.CHARGER_CABLE],
    accessoriesOther: "Cable HDMI",
    physicalConditions: [PhysicalCondition.DENTS_CRACKS],
    reportedIssue: "Sin imagen al conectar a la PC.",
    observations: "Entregado al cliente con conformidad.",
  },
  {
    key: "garantia-evaluacion",
    type: OrderType.GARANTIA_RMA,
    targetStatus: OrderStatus.EVALUACION_GARANTIA,
    clientName: "Diego Alonso Méndez",
    clientDocument: "70123460",
    clientWhatsapp: "934 555 666",
    clientEmail: "diego.mendez@example.test",
    purchaseDocument: "F001-000123",
    equipmentName: "Laptop HP 15",
    equipmentBrand: "HP",
    equipmentModel: "15-fc0000la",
    equipmentSerial: "DEMO-RMA-001",
    accessories: [Accessory.CHARGER_CABLE],
    accessoriesOther: null,
    physicalConditions: [PhysicalCondition.GOOD],
    reportedIssue: "La batería no carga y el equipo se apaga.",
    observations: "Garantía vigente; se solicita evaluación del proveedor.",
  },
  {
    key: "garantia-lista",
    type: OrderType.GARANTIA_RMA,
    targetStatus: OrderStatus.LISTO_ENTREGA_GARANTIA,
    clientName: "Ana Paula Salazar",
    clientDocument: "70123461",
    clientWhatsapp: "921 666 777",
    clientEmail: "ana.salazar@example.test",
    purchaseDocument: "B001-000456",
    equipmentName: "Disco SSD Kingston",
    equipmentBrand: "Kingston",
    equipmentModel: "A400 480GB",
    equipmentSerial: "DEMO-RMA-002",
    accessories: [],
    accessoriesOther: null,
    physicalConditions: [PhysicalCondition.GOOD],
    reportedIssue: "El equipo no reconoce el disco.",
    observations: "Reemplazo aprobado por garantía.",
  },
  {
    key: "garantia-entregada",
    type: OrderType.GARANTIA_RMA,
    targetStatus: OrderStatus.ENTREGADO,
    clientName: "Jorge Luis Paredes",
    clientDocument: "70123462",
    clientWhatsapp: "977 777 888",
    clientEmail: null,
    purchaseDocument: "F001-000789",
    equipmentName: "Router TP-Link",
    equipmentBrand: "TP-Link",
    equipmentModel: "Archer C6",
    equipmentSerial: "DEMO-RMA-003",
    accessories: [Accessory.CHARGER_CABLE, Accessory.BOX],
    accessoriesOther: null,
    physicalConditions: [PhysicalCondition.SCRATCHES],
    reportedIssue: "Sin señal de Internet.",
    observations: "Equipo reemplazado y entregado.",
  },
];

async function upsertDemoUser(
  db: PrismaClient,
  user: { email: string; password: string; name: string },
  role: StaffRole,
): Promise<string> {
  const passwordHash = await hashPassword(user.password);
  const existing = await db.user.findUnique({ where: { email: user.email } });

  const accountUser = existing
    ? await db.user.update({
        where: { id: existing.id },
        data: {
          name: user.name,
          role,
          banned: false,
          banReason: null,
          banExpires: null,
          emailVerified: true,
        },
      })
    : await db.user.create({
        data: {
          id: randomUUID(),
          email: user.email,
          name: user.name,
          role,
          emailVerified: true,
          banned: false,
        },
      });

  const account = await db.account.findFirst({
    where: {
      userId: accountUser.id,
      providerId: "credential",
    },
  });

  if (account) {
    await db.account.update({
      where: { id: account.id },
      data: {
        accountId: accountUser.id,
        password: passwordHash,
      },
    });
  } else {
    await db.account.create({
      data: {
        id: randomUUID(),
        accountId: accountUser.id,
        providerId: "credential",
        userId: accountUser.id,
        password: passwordHash,
      },
    });
  }

  await db.session.deleteMany({ where: { userId: accountUser.id } });

  return accountUser.id;
}

async function ensureDemoOrder(
  db: PrismaClient,
  actorId: string,
  spec: DemoOrderSpec,
): Promise<{ created: boolean; correlativo: number; status: OrderStatus }> {
  const existing = await db.order.findFirst({
    where: {
      equipmentSerial: spec.equipmentSerial,
      deletedAt: null,
    },
    orderBy: { createdAt: "asc" },
  });

  let order = existing;
  let created = false;

  if (!order) {
    const result = await createOrder(db, actorId, {
      type: spec.type,
      purchaseDocument: spec.purchaseDocument,
      clientName: spec.clientName,
      clientDocument: spec.clientDocument,
      clientWhatsapp: spec.clientWhatsapp,
      clientEmail: spec.clientEmail,
      equipmentName: spec.equipmentName,
      equipmentBrand: spec.equipmentBrand,
      equipmentModel: spec.equipmentModel,
      equipmentSerial: spec.equipmentSerial,
      accessories: spec.accessories,
      accessoriesOther: spec.accessoriesOther,
      physicalConditions: spec.physicalConditions,
      reportedIssue: spec.reportedIssue,
      observations: spec.observations,
    });

    order = result.order;
    created = true;
  }

  if (order.type !== spec.type) {
    throw new Error(
      `La orden ${spec.equipmentSerial} existe con otro tipo y no puede reutilizarse.`,
    );
  }

  let currentStatus = order.status;

  if (currentStatus !== spec.targetStatus) {
    while (currentStatus !== spec.targetStatus) {
      const nextStatus = getNextOrderStatus(spec.type, currentStatus);

      if (!nextStatus) {
        throw new Error(
          `La orden ${spec.equipmentSerial} no puede volver de ${currentStatus} a ${spec.targetStatus}.`,
        );
      }

      const advanced = await advanceOrderStatusForActor(
        db,
        order.id,
        currentStatus,
      );

      currentStatus = advanced.status;
    }
  }

  return {
    created,
    correlativo: order.correlativo,
    status: currentStatus,
  };
}

async function main() {
  const config = loadDemoSeedConfig();
  const adapter = new PrismaPg({ connectionString: config.databaseUrl });
  const db = new PrismaClient({ adapter });

  try {
    const personalId = await upsertDemoUser(
      db,
      config.personal,
      "personal",
    );
    await upsertDemoUser(db, config.superadmin, "superadmin");

    console.log(`Usuarios demo listos en ${config.databaseName}.`);

    for (const spec of DEMO_ORDERS) {
      const result = await ensureDemoOrder(db, personalId, spec);

      console.log(
        `${result.created ? "Creada" : "Verificada"} ${result.correlativo
          .toString()
          .padStart(6, "0")} | ${spec.type} | ${result.status} | ${spec.equipmentSerial}`,
      );
    }

    console.log(
      "Seed demo completado. Los enlaces se copian desde el detalle de cada orden.",
    );
  } finally {
    await db.$disconnect();
  }
}

main().catch((error) => {
  console.error("No se pudo ejecutar el seed de demostración.", error);
  process.exitCode = 1;
});
