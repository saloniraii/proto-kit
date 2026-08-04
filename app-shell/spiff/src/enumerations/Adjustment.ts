import { enumTypes } from "enumerations/helpers"

const adjustmentTypes = {
  BALANCE_CARRY_FORWARD: "BALANCE_CARRY_FORWARD",
  BALANCE_TRANSFER: "BALANCE_TRANSFER",
  STANDARD: "STANDARD",
  DRAW: "DRAW",
}

export const Adjustment = {
  adjustmentTypes: enumTypes(adjustmentTypes, [
    { name: "STANDARD", value: "STANDARD", label: "Adjustment" },
  ]),
}
