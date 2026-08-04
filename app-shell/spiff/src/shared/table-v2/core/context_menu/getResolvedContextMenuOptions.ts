import { RowData } from "@tanstack/react-table"
import { compact } from "lodash"
import { ContextMenuOptionsContext } from "./types"

/** Resolves context menu options based on context provided. */
export const getResolvedContextMenuOptions = <TData extends RowData>(
  context: ContextMenuOptionsContext<TData>,
) => {
  const { column, table } = context

  if (column?.columnDef.enableContextMenu === false) return []

  const options = table.options.getContextMenuOptions(context)

  // removes falsey values and invalid separators from array
  return compact(options).filter((option, i, array) => {
    if (option !== "separator") return true
    if (i === 0 || array[i - 1] === "separator") return false
    return true
  })
}
