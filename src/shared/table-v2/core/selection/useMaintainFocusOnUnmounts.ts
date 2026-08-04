import { RefObject, useEffect } from "react"

/**
 * Focus the table element if a focused cell unmounts
 *
 * NOTE: We may want to consider always keeping the focused cell in the DOM
 */
export const useMaintainFocusOnUnmounts = (tableRef: RefObject<HTMLElement>) => {
  const tableElement = tableRef.current

  useEffect(() => {
    const handleBlur = (e: FocusEvent) => {
      const wasCellFocused =
        e.target instanceof HTMLElement && e.target?.getAttribute("role")?.match(/cell/)
      const didFocusMove = !!e.relatedTarget

      if (wasCellFocused && !didFocusMove) {
        tableElement?.focus()
      }
    }

    tableElement?.addEventListener("focusout", handleBlur)

    return () => {
      tableElement?.removeEventListener("focusout", handleBlur)
    }
  }, [tableElement])
}
