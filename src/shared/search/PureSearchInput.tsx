import React, { forwardRef, KeyboardEvent, useRef } from "react"
import classnames from "classnames"
import { useCombineRefs, useUniqueId } from "shared/hooks"
import SearchIcon from "shared/icons/basic/search.svg?react"
import CloseIcon from "shared/icons/basic/x-mark.svg?react"
import { VisuallyHidden } from "shared/visually_hidden"
import { useTranslation } from "src/i18n"
import { useSearchInputStyles } from "./SearchInput.styles"
import { PureSearchInputProps } from "./types"

export const PureSearchInput = forwardRef<HTMLInputElement, PureSearchInputProps>((props, ref) => {
  const {
    alignIcon = "right",
    className,
    expanded = true,
    hideIcon,
    id,
    naked,
    onChange,
    onKeyDown,
    placeholder,
    size = "large",
    square,
    theme = "light",
    withClear,
    ...rest
  } = props

  const classes = useSearchInputStyles()

  // If no `id` attribute was provided, generate a unique DOM `id` attribute so our `label` can
  // set its `for` attribute to reference the text `input`.
  const domId = useUniqueId(id, "search-input-")

  // Merge the ref from `forwardRef` and an internal one so we can run imperative code in handlers
  // and also expose the `input` element to consumers.
  const innerRef = useRef<HTMLInputElement | null>(null)
  const combinedRefs = useCombineRefs<HTMLInputElement>(ref, innerRef)

  const { t } = useTranslation("common")

  const clear = () => {
    if (innerRef.current) {
      innerRef.current.value = ""
      if (onChange) {
        // @ts-expect-error we're faking a change event here. It's not great, but it works for now
        onChange({ target: innerRef.current })
      }
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    // If the value is not blank, clear it and stop the event so we don't also collapse a collapsible
    // searchInput. In that case, two Escape presses are needed to close the component. One to clear
    // it, the next to fully collapse it.
    if (e.key === "Escape" && withClear && innerRef.current?.value != "") {
      e.preventDefault()
      e.stopPropagation()
      clear()
    }
    if (onKeyDown) onKeyDown(e)
  }

  const handleClearClick = () => {
    clear()
    innerRef.current?.focus()
  }

  return (
    <div
      className={classnames(
        classes.root,
        "search-input",
        className,
        classes[theme],
        classes[size],
        "focus-within:outline-rounded border-radius-full",
        hideIcon && classes.hideIcon,
        naked && classes.naked,
        withClear && classes.withClear,
        alignIcon === "left" && classes.withLeftIcon,
        square && classes.square,
      )}
      data-expanded={expanded}
      data-searchinput
    >
      <input
        className={classes.input}
        data-cy="search-input"
        id={domId}
        onChange={onChange}
        placeholder={placeholder ?? t("Search")}
        // Default to `text` input because `search` inputs have unique behavior in some browsers, like
        // "Escape to clear" that we only optionally want to enable. But allow this prop to be overridden.
        type="text"
        {...rest}
        onKeyDown={handleKeyDown}
        ref={combinedRefs}
      />
      <label
        className={classnames(classes.icon, "search-button")}
        data-cy="search-button"
        htmlFor={domId}
      >
        <SearchIcon />
        <VisuallyHidden>{t("Search")}</VisuallyHidden>
      </label>
      {withClear && (
        // Hide this button from screen readers. The input can still be cleared with a mouse click, but its
        // tabindex is `-1` so the entire component remains a single tab stop.
        <button
          aria-hidden="true"
          className={classes.clear}
          data-cy="search-clear"
          onClick={handleClearClick}
          tabIndex={-1}
          type="button"
        >
          <CloseIcon color="grey500" />
        </button>
      )}
    </div>
  )
})
