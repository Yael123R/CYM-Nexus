import { type ComponentType, type ReactNode, createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it } from "vitest";

import messages from "@/messages/en.json";

import OrderReceipt from "./order-receipt";

const order = {
  correlativo: 7,
  createdAt: "2026-12-07T12:00:00.000Z",
  type: "SERVICIO_TECNICO" as const,
  purchaseDocument: null,
  clientName: "Ana Torres",
  clientDocument: "12345678",
  clientWhatsapp: "+51959378700",
  clientEmail: null,
  equipmentName: "Laptop",
  equipmentBrand: "Lenovo",
  equipmentModel: "ThinkPad",
  equipmentSerial: "SERIE-XYZ",
  accessories: ["CHARGER_CABLE" as const],
  accessoriesOther: null,
  physicalConditions: ["GOOD" as const],
  reportedIssue: "No enciende",
  observations: null,
};

describe("OrderReceipt", () => {
  it("omite el QR y muestra un aviso seguro cuando no hay enlace", () => {
    const Provider = NextIntlClientProvider as ComponentType<{
      locale: string;
      messages: typeof messages;
      timeZone: string;
      children?: ReactNode;
    }>;

    const html = renderToStaticMarkup(
      createElement(
        Provider,
        { locale: "en", messages, timeZone: "America/Lima" },
        createElement(OrderReceipt, { order, trackingUrl: null }),
      ),
    );

    expect(html).toContain("No hay un enlace de seguimiento activo");
    expect(html).not.toContain("Escanea para seguir tu orden");
  });
});
