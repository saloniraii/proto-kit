import React, { FocusEvent, forwardRef, KeyboardEvent, useEffect, useRef, useState } from "react"
import classnames from "classnames"
import { useCombineRefs } from "shared/hooks"
import { useDidMount } from "./CollapsibleSearchInput.hooks"
import { PureSearchInput } from "./PureSearchInput"
import { PureSearchInputProps } from "./types"

// Layer collapsible behavior on top of the pure search input
export const CollapsibleSearchInput = forwardRef<HTMLInputElement, PureSearchInputProps>(
  (props, ref) => {
    const { className, onBlur, onExpansionChange, onFocus, onKeyDown, ...rest } = props

    const [expanded, setExpanded] = useState(false)

    const innerRef = useRef<HTMLInputElement | null>(null)
    const combinedRefs = useCombineRefs(ref, innerRef)

    // Don't fire `onExpansionChange` on the first render, only on updates
    const didMount = useDidMount()
    useEffect(() => {
      if (didMount && onExpansionChange) onExpansionChange(expanded)
    }, [didMount, expanded, onExpansionChange])

    // Only autocollapse the search input on blur if its value is blank
    const handleBlur = (e: FocusEvent<HTMLInputElement>) => {
      if (!innerRef.current?.value) setExpanded(false)
      if (onBlur) onBlur(e)
    }

    // Expand the input any time the input receives focus. This can happen when the user tabs
    // to the input, when the icon label is clicked, or if an ancestor imperatively sets focus.
    const handleFocus = (e: FocusEvent<HTMLInputElement>) => {
      setExpanded(true)
      if (onFocus) onFocus(e)
    }

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
      // Collapse an empty search field on Escape unless this event has been handled higher up
      if (e.key === "Escape" && expanded && !innerRef.current?.value && !e.defaultPrevented) {
        e.preventDefault()
        e.stopPropagation()
        setExpanded(false)
      }

      // This line probably needs some more work. If the user has focus on the input but then
      // hits Escape to collapse it, we want to expand it again when they start typing. But not
      // every keypress is worth expanding for. Tabbing away should not expand it. A better way
      // might be to use an effect to see if the value changed while the input was collapsed,
      // and expand if so. Or maybe there's a good minimum set of keys to list here.
      if (!expanded && !["Tab", "Escape"].includes(e.key)) setExpanded(true)

      if (onKeyDown) onKeyDown(e)
    }

    return (
      <PureSearchInput
        {...rest}
        className={classnames(className, { expanded })}
        expanded={expanded}
        onBlur={handleBlur}
        onFocus={handleFocus}
        onKeyDown={handleKeyDown}
        ref={combinedRefs}
      />
    )
  },
)
