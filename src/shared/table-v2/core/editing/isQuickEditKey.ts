/**
 * Whether a `KeyboardEvent.key` should trigger quick edit mode or not.
 */
export const isQuickEditKey = (key: KeyboardEvent["key"]) => {
  return key.length === 1 || key === "Backspace" || key === "Delete"
}
