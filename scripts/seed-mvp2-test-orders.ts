import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { isStaffRole } from "../src/lib/auth-roles";
import { createOrder } from "../src/lib/orders/create-order";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL no está definida.");

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
  log: ["error"],
});

const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();

const testOrders = [
  {
    type: "SERVICIO_TECNICO",
    clientName: "MVP2 TEST - Juan Perez",
    clientDocument: "90000001",
    clientWhatsapp: "900000001",
    clientEmail: "juan.mvp2@example.test",
    equipmentName: "Laptop",
    equipmentBrand: "Lenovo",
    equipmentModel: "IdeaPad 3",
    equipmentSerial: "MVP2-TEST-001",
    accessories: ["CHARGER_CABLE", "CASE_BAG"],
    physicalConditions: ["GOOD"],
    reportedIssue: "No enciende al presionar el boton de encendido",
    observations: "Equipo de prueba para validar listado y detalle",
  },
  {
    type: "SERVICIO_TECNICO",
    clientName: "MVP2 TEST - Maria Torres",
    clientDocument: "90000002",
    clientWhatsapp: "900000002",
    clientEmail: "maria.mvp2@example.test",
    equipmentName: "Laptop",
    equipmentBrand: "HP",
    equipmentModel: "Pavilion 15",
    equipmentSerial: "MVP2-TEST-002",
    accessories: ["CHARGER_CABLE"],
    physicalConditions: ["SCRATCHES"],
    reportedIssue: "Pantalla presenta parpadeos intermitentes",
    observations: "Rayones leves en la cubierta",
  },
  {
    type: "SERVICIO_TECNICO",
    clientName: "MVP2 TEST - Carlos Ramirez",
    clientDocument: "90000003",
    clientWhatsapp: "900000003",
    equipmentName: "PC de escritorio",
    equipmentBrand: "Asus",
    equipmentModel: "ExpertCenter",
    equipmentSerial: "MVP2-TEST-003",
    accessories: ["BOX"],
    physicalConditions: ["GOOD"],
    reportedIssue: "Se reinicia durante el uso",
  },
  {
    type: "SERVICIO_TECNICO",
    clientName: "MVP2 TEST - Ana Flores",
    clientDocument: "90000004",
    clientWhatsapp: "900000004",
    equipmentName: "Monitor",
    equipmentBrand: "LG",
    equipmentModel: "UltraGear 24",
    equipmentSerial: "MVP2-TEST-004",
    accessories: [],
    physicalConditions: ["SCRATCHES", "DENTS_CRACKS"],
    reportedIssue: "Presenta lineas verticales en la pantalla",
    observations: "Se entrega sin cables",
  },
  {
    type: "SERVICIO_TECNICO",
    clientName: "MVP2 TEST - Luis Mendoza",
    clientDocument: "90000005",
    clientWhatsapp: "900000005",
    equipmentName: "Laptop",
    equipmentBrand: "Acer",
    equipmentModel: "Aspire 5",
    equipmentSerial: "MVP2-TEST-005",
    accessories: ["CHARGER_CABLE", "BATTERY"],
    physicalConditions: ["GOOD"],
    reportedIssue: "Bateria no mantiene la carga",
  },
  {
    type: "SERVICIO_TECNICO",
    clientName: "MVP2 TEST - Sofia Castro",
    clientDocument: "90000006",
    clientWhatsapp: "900000006",
    equipmentName: "Impresora",
    equipmentBrand: "Epson",
    equipmentModel: "L3250",
    equipmentSerial: "MVP2-TEST-006",
    accessories: ["CHARGER_CABLE"],
    physicalConditions: ["MISSING_PARTS"],
    reportedIssue: "No reconoce el papel al imprimir",
  },
  {
    type: "SERVICIO_TECNICO",
    clientName: "MVP2 TEST - Diego Rojas",
    clientDocument: "90000007",
    clientWhatsapp: "900000007",
    equipmentName: "Laptop",
    equipmentBrand: "Dell",
    equipmentModel: "Inspiron 15",
    equipmentSerial: "MVP2-TEST-007",
    accessories: ["CHARGER_CABLE", "CASE_BAG"],
    physicalConditions: ["DENTS_CRACKS"],
    reportedIssue: "Bisagra izquierda presenta resistencia",
  },
  {
    type: "SERVICIO_TECNICO",
    clientName: "MVP2 TEST - Elena Vargas",
    clientDocument: "90000008",
    clientWhatsapp: "900000008",
    equipmentName: "Teclado",
    equipmentBrand: "Logitech",
    equipmentModel: "K380",
    equipmentSerial: "MVP2-TEST-008",
    accessories: [],
    physicalConditions: ["GOOD"],
    reportedIssue: "Algunas teclas no responden",
  },
  {
    type: "SERVICIO_TECNICO",
    clientName: "MVP2 TEST - Miguel Silva",
    clientDocument: "90000009",
    clientWhatsapp: "900000009",
    equipmentName: "Laptop",
    equipmentBrand: "Asus",
    equipmentModel: "TUF Gaming",
    equipmentSerial: "MVP2-TEST-009",
    accessories: ["CHARGER_CABLE"],
    physicalConditions: ["SCRATCHES"],
    reportedIssue: "Sobrecalentamiento durante videojuegos",
  },
  {
    type: "SERVICIO_TECNICO",
    clientName: "MVP2 TEST - Rosa Chavez",
    clientDocument: "90000010",
    clientWhatsapp: "900000010",
    equipmentName: "PC de escritorio",
    equipmentBrand: "MSI",
    equipmentModel: "MAG Infinite",
    equipmentSerial: "MVP2-TEST-010",
    accessories: ["BOX"],
    physicalConditions: ["GOOD"],
    reportedIssue: "No muestra imagen al iniciar",
  },
  {
    type: "SERVICIO_TECNICO",
    clientName: "MVP2 TEST - Pedro Leon",
    clientDocument: "90000011",
    clientWhatsapp: "900000011",
    equipmentName: "Disco externo",
    equipmentBrand: "Seagate",
    equipmentModel: "Expansion",
    equipmentSerial: "MVP2-TEST-011",
    accessories: [],
    physicalConditions: ["SCRATCHES"],
    reportedIssue: "Unidad no aparece en el explorador",
  },
  {
    type: "SERVICIO_TECNICO",
    clientName: "MVP2 TEST - Carla Vega",
    clientDocument: "90000012",
    clientWhatsapp: "900000012",
    equipmentName: "Laptop",
    equipmentBrand: "Apple",
    equipmentModel: "MacBook Air",
    equipmentSerial: "MVP2-TEST-012",
    accessories: ["CHARGER_CABLE", "CASE_BAG"],
    physicalConditions: ["GOOD"],
    reportedIssue: "Sistema operativo presenta lentitud",
  },
  {
    type: "GARANTIA_RMA",
    purchaseDocument: "BOLETA-MVP2-001",
    clientName: "MVP2 TEST - Empresa Demo Uno",
    clientDocument: "20900000001",
    clientWhatsapp: "900000013",
    clientEmail: "empresa1.mvp2@example.test",
    equipmentName: "Laptop",
    equipmentBrand: "Lenovo",
    equipmentModel: "ThinkPad E14",
    equipmentSerial: "MVP2-TEST-013",
    accessories: ["CHARGER_CABLE"],
    physicalConditions: ["GOOD"],
    reportedIssue: "Falla de encendido durante el periodo de garantia",
  },
  {
    type: "GARANTIA_RMA",
    purchaseDocument: "FACTURA-MVP2-002",
    clientName: "MVP2 TEST - Empresa Demo Dos",
    clientDocument: "20900000002",
    clientWhatsapp: "900000014",
    equipmentName: "Monitor",
    equipmentBrand: "Samsung",
    equipmentModel: "Essential 24",
    equipmentSerial: "MVP2-TEST-014",
    accessories: ["BOX", "CHARGER_CABLE"],
    physicalConditions: ["SCRATCHES"],
    reportedIssue: "Falla de retroiluminacion",
  },
  {
    type: "GARANTIA_RMA",
    purchaseDocument: "BOLETA-MVP2-003",
    clientName: "MVP2 TEST - Empresa Demo Tres",
    clientDocument: "20900000003",
    clientWhatsapp: "900000015",
    equipmentName: "Impresora",
    equipmentBrand: "Brother",
    equipmentModel: "DCP-T420W",
    equipmentSerial: "MVP2-TEST-015",
    accessories: [],
    physicalConditions: ["GOOD"],
    reportedIssue: "Problemas de alimentacion de tinta",
  },
  {
    type: "GARANTIA_RMA",
    purchaseDocument: "FACTURA-MVP2-004",
    clientName: "MVP2 TEST - Empresa Demo Cuatro",
    clientDocument: "20900000004",
    clientWhatsapp: "900000016",
    equipmentName: "Laptop",
    equipmentBrand: "HP",
    equipmentModel: "ProBook 440",
    equipmentSerial: "MVP2-TEST-016",
    accessories: ["CHARGER_CABLE", "BATTERY"],
    physicalConditions: ["DENTS_CRACKS"],
    reportedIssue: "Puerto de carga presenta funcionamiento intermitente",
  },
  {
    type: "GARANTIA_RMA",
    purchaseDocument: "BOLETA-MVP2-005",
    clientName: "MVP2 TEST - Empresa Demo Cinco",
    clientDocument: "20900000005",
    clientWhatsapp: "900000017",
    equipmentName: "Router",
    equipmentBrand: "TP-Link",
    equipmentModel: "Archer AX23",
    equipmentSerial: "MVP2-TEST-017",
    accessories: ["BOX"],
    physicalConditions: ["GOOD"],
    reportedIssue: "Se desconecta de la red de manera aleatoria",
  },
  {
    type: "GARANTIA_RMA",
    purchaseDocument: "FACTURA-MVP2-006",
    clientName: "MVP2 TEST - Empresa Demo Seis",
    clientDocument: "20900000006",
    clientWhatsapp: "900000018",
    equipmentName: "Laptop",
    equipmentBrand: "Dell",
    equipmentModel: "Latitude 5440",
    equipmentSerial: "MVP2-TEST-018",
    accessories: ["CHARGER_CABLE"],
    physicalConditions: ["SCRATCHES"],
    reportedIssue: "Teclado presenta teclas defectuosas",
  },
  {
    type: "GARANTIA_RMA",
    purchaseDocument: "BOLETA-MVP2-007",
    clientName: "MVP2 TEST - Empresa Demo Siete",
    clientDocument: "20900000007",
    clientWhatsapp: "900000019",
    equipmentName: "Tablet",
    equipmentBrand: "Samsung",
    equipmentModel: "Galaxy Tab",
    equipmentSerial: "MVP2-TEST-019",
    accessories: ["CASE_BAG", "CHARGER_CABLE"],
    physicalConditions: ["GOOD"],
    reportedIssue: "Pantalla tactil no responde correctamente",
  },
  {
    type: "GARANTIA_RMA",
    purchaseDocument: "FACTURA-MVP2-008",
    clientName: "MVP2 TEST - Empresa Demo Ocho",
    clientDocument: "20900000008",
    clientWhatsapp: "900000020",
    equipmentName: "Tarjeta grafica",
    equipmentBrand: "Gigabyte",
    equipmentModel: "RTX Series",
    equipmentSerial: "MVP2-TEST-020",
    accessories: ["BOX"],
    physicalConditions: ["MISSING_PARTS"],
    reportedIssue: "Ventiladores presentan ruido anormal",
  },
];

async function main() {
  if (!adminEmail) {
    throw new Error("SEED_ADMIN_EMAIL no esta configurada en .env");
  }

  const actor = await prisma.user.findUnique({
    where: { email: adminEmail },
    select: { id: true, email: true, role: true },
  });

  if (!actor) {
    throw new Error(`No existe el usuario administrador ${adminEmail}`);
  }

  if (!isStaffRole(actor.role)) {
    throw new Error(
      `El usuario ${adminEmail} no tiene un rol de personal válido`,
    );
  }

  let created = 0;
  let skipped = 0;

  for (const input of testOrders) {
    const existing = await prisma.order.findFirst({
      where: { equipmentSerial: input.equipmentSerial },
      select: { correlativo: true },
    });

    if (existing) {
      console.log(
        `Omitida ${input.equipmentSerial}: ya existe la orden ${existing.correlativo}`,
      );
      skipped++;
      continue;
    }

    const result = await createOrder(prisma, actor.id, input);

    console.log(
      `Creada orden ${result.order.correlativo}: ${input.equipmentSerial} (${input.type})`,
    );
    created++;
  }

  console.log("\nResumen:");
  console.log(`Creadas: ${created}`);
  console.log(`Omitidas: ${skipped}`);
  console.log(`Total del conjunto: ${testOrders.length}`);
}

main()
  .catch((error) => {
    console.error("Error al generar órdenes de prueba:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

