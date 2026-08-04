import { useCallback, useRef, useState } from "react"

/**
 * Keyboard navigation for popover filter option lists.
 * Returns a highlighted index, a keydown handler for the search input,
 * and a ref callback to register option buttons so Enter can click them.
 */
export const useFilterKeyboardNav = (optionCount: number) => {
  const [highlightedIndex, setHighlightedIndex] = useState(-1)
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([])

  const setOptionRef = useCallback(
    (index: number) => (el: HTMLButtonElement | null) => {
      optionRefs.current[index] = el
    },
    [],
  )

  const onSearchKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      switch (e.key) {
        case "ArrowDown":
          e.preventDefault()
          setHighlightedIndex((prev) => {
            const next = prev < optionCount - 1 ? prev + 1 : 0
            optionRefs.current[next]?.scrollIntoView({ block: "nearest" })
            return next
          })
          break
        case "ArrowUp":
          e.preventDefault()
          setHighlightedIndex((prev) => {
            const next = prev > 0 ? prev - 1 : optionCount - 1
            optionRefs.current[next]?.scrollIntoView({ block: "nearest" })
            return next
          })
          break
        case "Enter":
          e.preventDefault()
          if (highlightedIndex >= 0 && highlightedIndex < optionCount) {
            optionRefs.current[highlightedIndex]?.click()
          }
          break
        default:
          break
      }
    },
    [highlightedIndex, optionCount],
  )

  const resetHighlight = useCallback(() => setHighlightedIndex(-1), [])

  return { highlightedIndex, onSearchKeyDown, resetHighlight, setOptionRef }
}
