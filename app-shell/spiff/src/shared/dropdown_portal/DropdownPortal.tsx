import React, { CSSProperties, useCallback, useEffect, useRef, useState } from "react"
import classNames from "classnames"
import { isElementInRoot } from "shared/dropdowns/helpers"
import { Portal } from "shared/portal"
import { DropdownPortalItemButton } from "./DropdownPortalItemButton"
import { emptyRect, getRect, getPosition } from "./helpers"

/**
 * This component renders a dropdown in a portal window so it is not bound to the
 * trigger's container. It expects a child (dropdown trigger) which is used as
 * an anchor for positioning and wraps the `dropdown` in a container.
 *
 * Positioning:
 * By default, the top left of the anchor along with the anchor height is used as
 * the top and left coordinates of the dropdown.
 *   - `xOffset` and `yOffset` provide offsets to the anchor coordinates if necessary.
 *   - `customLeft` and `customTop` props can be used to position directly to the
 *     window instead of using the anchor.
 *   - if there isn't enough horizontal room to display the dropdown, the dropdown
 *     is aligned to the right edge of the anchor
 *   - if there isn't enough vertical room to display the dropdown, the dropdown
 *     is flipped above the anchor
 *
 * Visibility:
 * The initial state of the dropdown is handled with the showDropdown prop and
 * is then handled internally (when not controlled). The dropdown is hidden if
 * the page is scrolled but can be re-triggered with an anchor click. Clicking
 * outside the dropdown content closes the dropdown.
 *
 * Control:
 * By default it's uncontrolled, meaning the visibility state is managed
 * internally. Setting `controlled` to true will make it so the `showDropdown`
 * prop is required to show the dropdown.
 *
 * Styling:
 * Any CSS that needs to be applied to the dropdown content must be a top-level
 * class name since it is shown in a portal and will not pick up nested classes.
 */

export type DropdownItem = {
  label: string
  onChange: (value: string) => void
  selected: boolean
  value: string
}

type DropdownPortalProps = {
  children: React.ReactNode
  className?: string
  closeDropdownOnItemClick?: boolean
  contentClassName?: string
  controlled?: boolean
  customLeft?: number
  customTop?: number
  drawerOpen?: boolean
  dropdownContent?: React.ReactNode
  dropdownHeight?: number
  dropdownMaxHeight?: number
  dropdownWidth?: number
  items?: DropdownItem[]
  onClickOutside?: () => void
  onClose?: () => void
  onItemClick?: () => void
  overflowY?: CSSProperties["overflowY"]
  portalClassName?: string
  position?: "top" | "bottom" | "left" | "right"
  showDropdown?: boolean
  xOffset?: number
  yOffset?: number
}

export const DropdownPortal = ({
  children,
  className,
  closeDropdownOnItemClick = false, // TODO: make this the default behavior
  contentClassName,
  controlled = false,
  customLeft,
  customTop,
  drawerOpen = false,
  dropdownContent,
  dropdownMaxHeight,
  dropdownHeight,
  dropdownWidth,
  items,
  onClickOutside,
  onClose,
  onItemClick,
  overflowY,
  portalClassName,
  position = "bottom",
  showDropdown,
  xOffset,
  yOffset,
}: DropdownPortalProps) => {
  const anchorRef = useRef()
  const contentRef = useRef()

  const [dropdownState, setDropdownIsActive] = useState(showDropdown)
  const [anchorRect, setAnchorRect] = useState(emptyRect)
  const [contentRect, setContentRect] = useState(emptyRect)

  const dropdownIsActive = controlled ? showDropdown : dropdownState

  const handleListenerEvent = useCallback(
    (e) => {
      if (contentRef.current && anchorRef.current) {
        const outsideAnchor = !isElementInRoot(e.target, contentRef.current)
        const outsideContent = !isElementInRoot(e.target, anchorRef.current)

        if (outsideAnchor && outsideContent) {
          setDropdownIsActive(false)
          onClickOutside?.()
        }
      }
    },
    [setDropdownIsActive, onClickOutside],
  )

  const addEventListeners = useCallback(() => {
    window.addEventListener("scroll", handleListenerEvent, true)
    window.addEventListener("mousedown", handleListenerEvent)
    window.addEventListener("resize", handleListenerEvent)
  }, [handleListenerEvent])

  const removeEventListeners = useCallback(() => {
    window.removeEventListener("scroll", handleListenerEvent, true)
    window.removeEventListener("mousedown", handleListenerEvent)
    window.removeEventListener("resize", handleListenerEvent)
  }, [handleListenerEvent])

  useEffect(() => {
    dropdownIsActive ? addEventListeners() : removeEventListeners()

    return removeEventListeners
  }, [dropdownIsActive, addEventListeners, removeEventListeners])

  useEffect(() => {
    if (dropdownIsActive) {
      requestAnimationFrame(() => setAnchorRect(getRect(anchorRef.current))) // wait for DOM change
    } else {
      onClose?.()
    }
  }, [dropdownIsActive])

  const anchorRefCallback = useCallback((node) => {
    setAnchorRect(getRect(node))
    anchorRef.current = node
  }, [])

  const contentRefCallback = useCallback(
    (node) => {
      setContentRect(getRect(node))
    },
    [dropdownContent],
  )

  const handleDropdownClick = () => {
    closeDropdownOnItemClick && setDropdownIsActive(false)
    onItemClick?.()
  }

  const { left, top } = getPosition(anchorRect, contentRect, position, xOffset, yOffset)

  // If the drawer is open, such as the comments drawer, this adds the width
  // of the drawer to the left calculation since the drawer pushes the body over.
  // By doing this here, it corrects the alignment of the dropdown portal.
  const drawerOffset = drawerOpen ? 420 : 0
  const style: CSSProperties = {
    left: customLeft || left + drawerOffset,
    maxHeight: dropdownMaxHeight,
    height: dropdownHeight,
    overflowY: overflowY ?? "auto",
    top: customTop || top,
    width: dropdownWidth,
  }

  return (
    <>
      <div
        className={classNames("dropdown-portal-trigger", className, { dropdownIsActive })}
        onClick={() => setDropdownIsActive(!dropdownIsActive)}
        ref={anchorRefCallback}
      >
        {children}
      </div>

      {dropdownIsActive && (
        <Portal>
          <div
            // TODO: rename this to dropdown-portal-content, and add container div
            // with dropdown-portal class (to match component name)
            className={classNames("dropdown-portal", portalClassName)}
            onClick={handleDropdownClick}
            ref={contentRef}
            style={style}
          >
            {items ? (
              <div
                className={classNames(
                  "dropdown-portal-content",
                  "dropdown-portal-items",
                  contentClassName,
                )}
              >
                {items.map((item) => (
                  <DropdownPortalItemButton key={item.value} item={item} />
                ))}
              </div>
            ) : (
              <div
                className={classNames(contentClassName, "dropdown-portal-content")}
                ref={contentRefCallback}
              >
                {dropdownContent}
              </div>
            )}
          </div>
        </Portal>
      )}
    </>
  )
}
