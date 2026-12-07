import { describe, expect, it } from "vitest";

import { PhysicalCondition } from "@/generated/prisma/enums";
import { toggleCondition } from "./data";

describe("toggleCondition", () => {
  it("quita una condición cuando se desmarca", () => {
    expect(
      toggleCondition(
        [PhysicalCondition.SCRATCHES, PhysicalCondition.DENTS_CRACKS],
        PhysicalCondition.SCRATCHES,
        false,
      ),
    ).toEqual([PhysicalCondition.DENTS_CRACKS]);
  });

  it("Buen estado reemplaza las demás condiciones", () => {
    expect(
      toggleCondition(
        [PhysicalCondition.SCRATCHES],
        PhysicalCondition.GOOD,
        true,
      ),
    ).toEqual([PhysicalCondition.GOOD]);
  });

  it("una condición distinta quita Buen estado", () => {
    expect(
      toggleCondition(
        [PhysicalCondition.GOOD],
        PhysicalCondition.MISSING_PARTS,
        true,
      ),
    ).toEqual([PhysicalCondition.MISSING_PARTS]);
  });
});
