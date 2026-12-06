import { z } from "zod";
import {
  Accessory,
  OrderStatus,
  OrderType,
  PhysicalCondition,
} from "@/generated/prisma/enums";

const requiredString = z.string().trim().min(1, "Este campo es obligatorio");

const optionalString = z
  .string()
  .trim()
  .nullable()
  .optional()
  .transform((value) => value?.trim() || null);

const optionalEmail = z
  .union([
    z.literal(""),
    z.string().trim().email("El correo electrónico no es válido"),
  ])
  .nullable()
  .optional()
  .transform((value) =>
    typeof value === "string" && value.trim() ? value.trim() : null,
  );

const purchaseDocument = z
  .string()
  .trim()
  .max(100, "El documento de compra no puede superar los 100 caracteres")
  .nullable()
  .optional()
  .transform((value) => value?.trim() || null);

const clientDocument = z
  .string()
  .trim()
  .regex(/^(?:\d{8}|\d{11})$/, "El documento debe tener 8 u 11 dígitos");

const whatsapp = z
  .string()
  .superRefine((value, context) => {
    try {
      normalizeWhatsapp(value);
    } catch (error) {
      context.addIssue({
        code: "custom",
        message:
          error instanceof Error ? error.message : "WhatsApp no es válido",
      });
    }
  })
  .transform(normalizeWhatsapp);

export const createOrderInputSchema = z
  .object({
    type: z.enum(OrderType),
    purchaseDocument,
    clientName: requiredString,
    clientDocument,
    clientWhatsapp: whatsapp,
    clientEmail: optionalEmail,
    equipmentName: requiredString,
    equipmentBrand: optionalString,
    equipmentModel: optionalString,
    equipmentSerial: optionalString,
    accessories: z.array(z.enum(Accessory)).default([]),
    accessoriesOther: optionalString,
    physicalConditions: z
      .array(z.enum(PhysicalCondition))
      .min(1, "Debes registrar al menos una condición física"),
    reportedIssue: requiredString,
    observations: optionalString,
  })
  .superRefine((value, context) => {
    if (value.type === OrderType.GARANTIA_RMA && !value.purchaseDocument) {
      context.addIssue({
        code: "custom",
        path: ["purchaseDocument"],
        message: "El documento de compra es obligatorio para garantías",
      });
    }

    if (
      value.physicalConditions.includes(PhysicalCondition.GOOD) &&
      value.physicalConditions.length > 1
    ) {
      context.addIssue({
        code: "custom",
        path: ["physicalConditions"],
        message: "Buen estado no se puede combinar con otras condiciones",
      });
    }

    if (
      new Set(value.physicalConditions).size !== value.physicalConditions.length
    ) {
      context.addIssue({
        code: "custom",
        path: ["physicalConditions"],
        message: "No se pueden repetir condiciones físicas",
      });
    }
  });

export type ValidatedCreateOrderInput = z.infer<typeof createOrderInputSchema>;

export function normalizeWhatsapp(value: string): string {
  const cleaned = value.trim().replace(/[\s().-]/g, "");

  if (/^\d{9}$/.test(cleaned)) {
    if (!cleaned.startsWith("9")) {
      throw new Error("El WhatsApp local debe empezar por 9");
    }

    return `+51${cleaned}`;
  }

  if (!/^\+\d{1,15}$/.test(cleaned)) {
    throw new Error("El WhatsApp debe estar en formato internacional E.164");
  }

  return cleaned;
}

export function getInitialStatus(type: OrderType): OrderStatus {
  return type === OrderType.GARANTIA_RMA
    ? OrderStatus.INGRESADO_GARANTIA
    : OrderStatus.INGRESADO;
}

export function validateCreateOrderInput(
  input: unknown,
): ValidatedCreateOrderInput {
  return createOrderInputSchema.parse(input);
}
