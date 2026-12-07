import {
  Accessory,
  OrderType,
  PhysicalCondition,
} from "@/generated/prisma/enums";

export const orderTypeOptions = [
  { value: OrderType.SERVICIO_TECNICO, labelKey: "types.service" },
  { value: OrderType.GARANTIA_RMA, labelKey: "types.guarantee" },
] as const;

export const accessoryOptions = [
  { value: Accessory.CHARGER_CABLE, labelKey: "accessories.chargerCable" },
  { value: Accessory.BATTERY, labelKey: "accessories.battery" },
  { value: Accessory.CASE_BAG, labelKey: "accessories.caseBag" },
  { value: Accessory.BOX, labelKey: "accessories.box" },
] as const;

export const physicalConditionOptions = [
  { value: PhysicalCondition.GOOD, labelKey: "conditions.good" },
  { value: PhysicalCondition.SCRATCHES, labelKey: "conditions.scratches" },
  {
    value: PhysicalCondition.DENTS_CRACKS,
    labelKey: "conditions.dentsCracks",
  },
  {
    value: PhysicalCondition.MISSING_PARTS,
    labelKey: "conditions.missingParts",
  },
] as const;

export function toggleCondition(
  values: PhysicalCondition[],
  value: PhysicalCondition,
  checked: boolean,
): PhysicalCondition[] {
  if (!checked) {
    return values.filter((condition) => condition !== value);
  }

  if (value === PhysicalCondition.GOOD) {
    return [PhysicalCondition.GOOD];
  }

  return [
    ...values.filter((condition) => condition !== PhysicalCondition.GOOD),
    value,
  ];
}
