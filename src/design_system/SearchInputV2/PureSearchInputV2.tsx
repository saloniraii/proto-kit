import React, { forwardRef, KeyboardEvent, useRef } from "react"
import classnames from "classnames"
import { useCombineRefs, useUniqueId } from "shared/hooks"
import SearchIcon from "shared/icons/basic/search.svg?react"
import CloseIcon from "shared/icons/basic/x-mark.svg?react"
import { VisuallyHidden } from "shared/visually_hidden"
import { useTranslation } from "src/i18n"
import { PureSearchInputV2Props } from "./types"
import styles from "./SearchInputV2.module.scss"

export const PureSearchInputV2 = forwardRef<HTMLInputElement, PureSearchInputV2Props>(
  (props, ref) => {
    const {
      className,
      hideIcon,
      id,
      onChange,
      onKeyDown,
      placeholder,
      size = "large",
      square,
      theme = "light",
      ...rest
    } = props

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
      // If the value is not blank, clear it and stop.
      if (e.key === "Escape" && innerRef.current?.value != "") {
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
          styles.root,
          "search-input",
          className,
          styles[theme],
          styles[size],
          "focus-within:outline-rounded border-radius-full",
          hideIcon && styles.hideIcon,
          square && styles.square,
        )}
        data-searchinput
      >
        <input
          className={styles.input}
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
          className={classnames(styles.icon, "search-button")}
          data-cy="search-button"
          htmlFor={domId}
        >
          <SearchIcon size={size} />
          <VisuallyHidden>{t("Search")}</VisuallyHidden>
        </label>

        {/* Hide this button from screen readers. The input can still be cleared with a mouse click,
        but its // tabindex is `-1` so the entire component remains a single tab stop. */}
        <button
          aria-hidden="true"
          className={styles.clear}
          data-cy="search-clear"
          onClick={handleClearClick}
          tabIndex={-1}
          type="button"
        >
          <CloseIcon color="grey500" size="x-small" />
        </button>
      </div>
    )
  },
)
