import React, { useLayoutEffect, useRef, useState } from "react"
import { isEmpty, isNumber } from "lodash"
import { TruncatedChipListProps } from "../TruncatedChipList"

export const useTruncatedChipList = (props: Pick<TruncatedChipListProps, "children">) => {
  const { plusRef, ref, splitIndex } = useTruncatedList()
  const childrenArray = React.Children.toArray(props.children)
  const childrenToRender = isNumber(splitIndex) ? childrenArray.slice(0, splitIndex) : childrenArray
  const overflowCount = childrenArray.length - (splitIndex ?? 0)
  return { childrenToRender, overflowCount, plusRef, ref, splitIndex }
}

// just some wiggle room for the margins so it doesn't wrap incorrectly
const SAFETY_WIDTH = 10
const DEFAULT_PLUS_BTN_WIDTH = 33

const useTruncatedList = () => {
  const [splitIndex, setSplitIndex] = useState<null | number>(null)
  const [chipContainer, setChipContainer] = useState<HTMLElement | null>(null)
  const [plusElement, setPlusElement] = useState<HTMLElement | null>(null)
  const tagsWidth = useRef<number[]>([])

  useLayoutEffect(() => {
    const resizeObserver = new ResizeObserver((entries: ResizeObserverEntry[]) => {
      if (entries.length && chipContainer) {
        const containerWidth = entries[0].contentRect.width
        const tags = entries[0].target.children
        const containerStyle = window.getComputedStyle(chipContainer)
        const gapWidth = parseInt(containerStyle.gap, 10)

        // we need to store the widths at render otherwise the target children will include
        // the plus button itself as a child and mess up the calculations
        if (tags.length && isEmpty(tagsWidth.current)) {
          for (let index = 0; index < tags.length; index++) {
            const element = tags[index]
            if (element instanceof HTMLElement) {
              const computedStyle = window.getComputedStyle(element)
              tagsWidth.current[index] =
                element.offsetWidth +
                (index === 0 ? 0 : gapWidth) +
                parseInt(computedStyle.marginLeft, 10) +
                parseInt(computedStyle.marginRight, 10)
            }
          }
        }

        const plusButtonWidth = (plusElement?.clientWidth ?? DEFAULT_PLUS_BTN_WIDTH) + gapWidth

        let tagWidthAcc = 0
        tagsWidth.current.some((tagWidth, index) => {
          const canThisTagFit = tagWidthAcc + tagWidth + SAFETY_WIDTH <= containerWidth
          if (!canThisTagFit) {
            const canPlusBtnFit = tagWidthAcc + plusButtonWidth + SAFETY_WIDTH <= containerWidth
            if (canPlusBtnFit) {
              // Always show at least one tag
              setSplitIndex(Math.max(index, 1))
            } else {
              // Always show at least one tag
              setSplitIndex(Math.max(index - 1, 1))
            }
            // Don't need to check any more tags, stop looping
            return true
          }
          tagWidthAcc += tagWidth

          const isLastTag = index === tagsWidth.current.length - 1
          const canAllTagsFit = tagWidthAcc + SAFETY_WIDTH <= containerWidth
          if (isLastTag && canAllTagsFit) {
            setSplitIndex(null)
            return true
          }

          // Keep looping if possible
          return false
        })
      }
    })

    if (chipContainer) {
      resizeObserver.observe(chipContainer)
    }
    return () => resizeObserver.disconnect()
  }, [chipContainer, plusElement])

  return {
    plusRef: setPlusElement,
    ref: setChipContainer,
    splitIndex,
  }
}
