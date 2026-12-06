import { describe, expect, it } from "vitest";
import { formatCorrelativo } from "./order-correlativo";

describe("formatCorrelativo", () => {
  it("formatea 1 con seis dígitos", () => {
    expect(formatCorrelativo(1)).toBe("000001");
  });

  it("formatea 999999 sin ceros adicionales", () => {
    expect(formatCorrelativo(999999)).toBe("999999");
  });

  it("no trunca 1000000", () => {
    expect(formatCorrelativo(1000000)).toBe("1000000");
  });

  it.each([
    0,
    -1,
    -999999,
    1.5,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
  ])("rechaza el valor inválido %s", (value) => {
    expect(() => formatCorrelativo(value)).toThrow();
  });
});
