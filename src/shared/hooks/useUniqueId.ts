import { uniqueId } from "lodash"
import { useLazyValue } from "./useLazyValue"

/**
 * Ensure unique id. Defaults to provided id or generates an id with optional prefix.
 */
export const useUniqueId = (id?: string, prefix?: string) => {
  return useLazyValue(() => id || uniqueId(prefix))
}
