import type { Accessory, OrderType, PhysicalCondition } from "@/generated/prisma/enums";

export type OrderReceiptData = {
  correlativo: number;
  createdAt: string;
  type: OrderType;
  purchaseDocument: string | null;
  clientName: string;
  clientDocument: string;
  clientWhatsapp: string;
  clientEmail: string | null;
  equipmentName: string;
  equipmentBrand: string | null;
  equipmentModel: string | null;
  equipmentSerial: string | null;
  accessories: Accessory[];
  accessoriesOther: string | null;
  physicalConditions: PhysicalCondition[];
  reportedIssue: string;
  observations: string | null;
};

export type CreateOrderActionResult =
  | {
      ok: true;
      order: OrderReceiptData;
      trackingUrl: string;
    }
  | {
      ok: false;
      code: "unauthorized" | "validation" | "config" | "generic";
      fieldErrors?: Record<string, string[] | undefined>;
    };

export type CreateOrderAction = (
  input: unknown,
) => Promise<CreateOrderActionResult>;
