import { get, some } from "lodash"
import { Cell, Row } from "react-table"
import { Validator } from "./useCellValidation"

export const hasCellValidationErrors = (errors: Record<string, unknown> = {}) =>
  !!Object.keys(errors).length

export function getValidationMessages<D extends object>(
  validators: Validator[] = [],
  value: any,
  cell: Cell<D>,
  rows: Row<D>[],
  rowId: ID,
): string[] {
  const validationMessages: string[] = []
  if (!validators.length) return validationMessages

  validators.some((validator) => {
    try {
      validator.validateSync(value, { context: { cell, rows, rowId } })
      return false
    } catch (err: any) {
      validationMessages.push(...err.errors)
      return true
    }
  })

  return validationMessages
}

export function getRowHasValidationErrors<D extends object>(
  cellValidationState: Record<string, Partial<D>>,
  rowId: ID,
) {
  return some(get(cellValidationState, rowId))
}
