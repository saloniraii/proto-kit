import { getTableInstance, getTableStore } from "shared/table-v2/core"

declare global {
  interface Window {
    getTableInstance: typeof getTableInstance
    getTableStore: typeof getTableStore
  }
}
