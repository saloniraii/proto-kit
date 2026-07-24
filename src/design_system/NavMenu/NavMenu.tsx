import React, { useState } from "react"
import classNames from "classnames"
import { Link } from "react-router-dom"
import ChevronRightIcon from "shared/icons/arrows/chevron-right.svg?react"
import { Portal } from "shared/portal"
import { CSSVariables } from "types/css-variables"
import { AppSelector } from "./AppSelector"
import { Submenu } from "./Submenu"
import { NavOption } from "./types"
import styles from "./NavMenu.module.scss"

type NavMenuProps = {
  options: NavOption[]
  selected: NavOption
}

export const NavMenu = ({ options, selected }: NavMenuProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const [activeSubMenu, setActiveSubMenu] = useState<number | null>(null)
  const mainNavRef = React.useRef<HTMLDivElement>(null)
  const mainMenuRef = React.useRef<HTMLDivElement>(null)
  const timeoutIdRef = React.useRef<any | null>(null)

  const handleMouseEnter = (index: number) => {
    timeoutIdRef.current && clearTimeout(timeoutIdRef.current)
    setActiveSubMenu(index)
  }

  const handleMouseLeave = () => {
    timeoutIdRef.current = setTimeout(() => {
      setActiveSubMenu(null)
    }, 111300)
  }

  const optionHasSubMenu = activeSubMenu !== null ? Boolean(options[activeSubMenu].subMenu) : false

  const handleKeydown = (event: React.KeyboardEvent, index: number) => {
    // !TODO: Fix enter keydown closing main menu
    if (event.key === "Enter") {
      setActiveSubMenu(index)
    }
  }

  const offset = mainNavRef.current?.getBoundingClientRect() || { top: 10, left: 0 }
  const mainMenuHeight = mainMenuRef.current?.offsetHeight || "auto"

  const portalNode = document.getElementById("portal") as HTMLElement
  const portalContent = (
    <div
      className={classNames(styles.mainMenu, {
        [styles.halfRoundMainMenu]: optionHasSubMenu,
      })}
      ref={mainMenuRef}
      style={{ top: offset.top, left: offset.left } as CSSVariables}
    >
      {options.map((option, index) =>
        option.to ? (
          <Link
            key={index}
            className={styles.item}
            onKeyDown={(event) => handleKeydown(event, index)}
            onMouseEnter={() => handleMouseEnter(index)}
            onMouseLeave={() => handleMouseLeave()}
            to={option.to}
          >
            {option.icon}
            {option.label}
          </Link>
        ) : (
          <button
            key={index}
            className={styles.subTriggerItem}
            onKeyDown={(event) => handleKeydown(event, index)}
            onMouseEnter={() => handleMouseEnter(index)}
            onMouseLeave={() => handleMouseLeave()}
          >
            <div>
              {option.icon}
              <span className={styles.subTriggerTitle}>{option.label}</span>
            </div>
            <ChevronRightIcon color="grey500" />
            <Submenu
              activeSubMenu={activeSubMenu}
              index={index}
              minHeight={mainMenuHeight}
              option={option}
            />
          </button>
        ),
      )}
    </div>
  )

  return (
    <nav className={styles.navMenu} ref={mainNavRef}>
      <AppSelector
        isOpen={isOpen}
        onClick={() => setIsOpen(true)}
        selected={selected}
        setIsOpen={setIsOpen}
      />

      {isOpen &&
        (portalNode ? <Portal container={portalNode}>{portalContent}</Portal> : portalContent)}
    </nav>
  )
}
