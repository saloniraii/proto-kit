import { createContext, useContext } from "react"
import { Table } from "@tanstack/react-table"

export const TableInstanceContext = createContext<Table<any> | null>(null)

export const TableInstanceProvider = TableInstanceContext.Provider

export const useTableInstance = () => {
  const table = useContext(TableInstanceContext)

  if (!table) throw new Error("useTableInstance was called outside of TableInstanceContext")

  return table
}
