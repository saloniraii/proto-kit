import { enumTypes } from "enumerations/helpers"

const types = {
  SET: "SET",
  REDUCED: "REDUCED",
}

export const PayoutRuleEnum = {
  types: enumTypes(types),
}
