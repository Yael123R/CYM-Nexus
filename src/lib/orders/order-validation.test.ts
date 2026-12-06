import { describe, expect, it } from "vitest";
import {
  getInitialStatus,
  normalizeWhatsapp,
  validateCreateOrderInput,
} from "./order-validation";

const serviceOrder = {
  type: "SERVICIO_TECNICO",
  clientName: "Cliente de prueba",
  clientDocument: "12345678",
  clientWhatsapp: "959 378 700",
  equipmentName: "Laptop",
  physicalConditions: ["GOOD"],
  reportedIssue: "No enciende",
};

const guaranteeOrder = {
  ...serviceOrder,
  type: "GARANTIA_RMA",
  purchaseDocument: "FACTURA-001",
  clientDocument: "20123456789",
};

describe("normalizeWhatsapp", () => {
  it("antepone +51 a un número local de 9 dígitos que empieza por 9", () => {
    expect(normalizeWhatsapp("959 378 700")).toBe("+51959378700");
  });

  it("limpia separadores de un número internacional", () => {
    expect(normalizeWhatsapp("+51 (959) 378-700")).toBe("+51959378700");
  });

  it("rechaza formatos sin prefijo internacional no peruanos", () => {
    expect(() => normalizeWhatsapp("859378700")).toThrow();
    expect(() => normalizeWhatsapp("95937870")).toThrow();
    expect(() => normalizeWhatsapp("0051959378700")).toThrow();
  });

  it("rechaza números con más de 15 dígitos internacionales", () => {
    expect(() => normalizeWhatsapp("+1234567890123456")).toThrow();
  });
});

describe("getInitialStatus", () => {
  it("asigna INGRESADO a Servicio Técnico", () => {
    expect(getInitialStatus("SERVICIO_TECNICO")).toBe("INGRESADO");
  });

  it("asigna INGRESADO_GARANTIA a Garantía RMA", () => {
    expect(getInitialStatus("GARANTIA_RMA")).toBe("INGRESADO_GARANTIA");
  });
});

describe("validateCreateOrderInput", () => {
  it("acepta una orden de servicio con accesorios vacíos y normaliza WhatsApp", () => {
    const result = validateCreateOrderInput({
      ...serviceOrder,
      accessories: [],
    });

    expect(result.clientWhatsapp).toBe("+51959378700");
    expect(result.accessories).toEqual([]);
  });

  it("acepta una garantía con documento de compra", () => {
    expect(validateCreateOrderInput(guaranteeOrder).type).toBe("GARANTIA_RMA");
  });

  it("rechaza documento que no tiene 8 u 11 dígitos", () => {
    expect(() =>
      validateCreateOrderInput({ ...serviceOrder, clientDocument: "1234567" }),
    ).toThrow();
    expect(() =>
      validateCreateOrderInput({
        ...serviceOrder,
        clientDocument: "123456789012",
      }),
    ).toThrow();
    expect(() =>
      validateCreateOrderInput({ ...serviceOrder, clientDocument: "1234567A" }),
    ).toThrow();
  });

  it("exige documento de compra en garantías y permite omitirlo en servicio técnico", () => {
    expect(() =>
      validateCreateOrderInput({
        ...guaranteeOrder,
        purchaseDocument: undefined,
      }),
    ).toThrow();
    expect(() =>
      validateCreateOrderInput({
        ...serviceOrder,
        purchaseDocument: undefined,
      }),
    ).not.toThrow();
  });

  it("rechaza documento de compra de más de 100 caracteres", () => {
    expect(() =>
      validateCreateOrderInput({
        ...guaranteeOrder,
        purchaseDocument: "x".repeat(101),
      }),
    ).toThrow();
  });

  it("exige al menos una condición física", () => {
    expect(() =>
      validateCreateOrderInput({ ...serviceOrder, physicalConditions: [] }),
    ).toThrow();
  });

  it("rechaza GOOD combinado con otras condiciones", () => {
    expect(() =>
      validateCreateOrderInput({
        ...serviceOrder,
        physicalConditions: ["GOOD", "SCRATCHES"],
      }),
    ).toThrow();
  });

  it("acepta condiciones distintas de GOOD combinadas", () => {
    expect(() =>
      validateCreateOrderInput({
        ...serviceOrder,
        physicalConditions: ["SCRATCHES", "DENTS_CRACKS"],
      }),
    ).not.toThrow();
  });

  it("rechaza campos obligatorios vacíos y tipos desconocidos", () => {
    expect(() =>
      validateCreateOrderInput({ ...serviceOrder, clientName: "   " }),
    ).toThrow();
    expect(() =>
      validateCreateOrderInput({ ...serviceOrder, type: "OTRO" }),
    ).toThrow();
  });

  it("convierte campos opcionales vacíos a null", () => {
    const result = validateCreateOrderInput({
      ...serviceOrder,
      equipmentBrand: "",
      equipmentModel: "   ",
      equipmentSerial: "",
      accessoriesOther: "",
      clientEmail: "",
      observations: "",
    });

    expect(result.equipmentBrand).toBeNull();
    expect(result.equipmentModel).toBeNull();
    expect(result.equipmentSerial).toBeNull();
    expect(result.accessoriesOther).toBeNull();
    expect(result.clientEmail).toBeNull();
    expect(result.observations).toBeNull();
  });

  it("rechaza un correo electrónico inválido", () => {
    expect(() =>
      validateCreateOrderInput({
        ...serviceOrder,
        clientEmail: "no-es-un-correo",
      }),
    ).toThrow();
  });
});
