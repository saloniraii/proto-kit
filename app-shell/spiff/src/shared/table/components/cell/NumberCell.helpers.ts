import { toNumber } from "lodash"
import { Value } from "./NumberCell"

export const extractNumber = <V extends Value>(value: V) =>
  !value ? 0 : typeof value === "object" ? toNumber(value.amount) : toNumber(value)
