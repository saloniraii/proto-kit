import React, { useEffect, useState } from "react"
import classNames from "classnames"
import { NavLink } from "react-router-dom"
import { useCurrentUser } from "shared/hooks"
import ChevronBottomIcon from "shared/icons/arrows/chevron-bottom.svg?react"
import LockIcon from "shared/icons/security/lock.svg?react"
import { NavText } from "shared/nav_text/NavText"
import { Popover } from "shared/popover/Popover"
import { PopoverCloseWrapper } from "shared/popover/PopoverCloseWrapper"
import { useTranslation } from "src/i18n"
import { checkPolicy, PermissionsVisibilityWrapper } from "utilities/PermissionsVisibilityWrapper"
import { Policy, PolicyFn, PolicyWithPayload, PolicyWithUser } from "utilities/policies"
import styles from "./GradientNavMenu.module.scss"

type WithLink = {
  link: string
  onClick?: (event: React.MouseEvent) => void
}

type WithOnClick = {
  link?: string
  onClick: (event: React.MouseEvent) => void
}

export type NavItem = {
  disabled?: boolean // TODO: remove this prop, ReportingMenu.tsx will handle it
  key: any
  locked?: boolean // TODO: remove this prop, ReportingMenu.tsx will handle it
  policy?: Policy | PolicyFn | PolicyWithPayload<any> | PolicyWithUser
  text: React.ReactNode
} & (WithLink | WithOnClick)

export type GradientNavMenuProps = {
  items: NavItem[]
  matchingPaths: string | RegExp
  subMenu?: React.ReactNode
  triggerText: React.ReactNode
}

export const GradientNavMenu = ({
  items,
  matchingPaths,
  subMenu = null,
  triggerText,
}: GradientNavMenuProps) => {
  const [isMenuVisible, setIsMenuVisible] = useState(false)
  const updateVisibility = () => setIsMenuVisible(!isMenuVisible)

  const { currentUser } = useCurrentUser()
  const { t } = useTranslation("shared", { keyPrefix: "main_header" })

  const filteredItems = items.filter((item) => checkPolicy({ policy: item.policy, currentUser }))

  const menuItems = (
    <ul key="items">
      {filteredItems.map((item) => {
        const id = item.locked ? `upsell-request-${item.key}` : undefined
        const lockIcon = item.locked && <LockIcon className={styles.lockIcon} color="grey650" />
        return (
          <PermissionsVisibilityWrapper key={item.key} policy={item.policy}>
            {item.onClick && item.link ? (
              <li className={styles.mainNavSecondaryLink} data-cy="main-nav-secondary-link">
                <PopoverCloseWrapper>
                  <NavLink
                    className={styles.item}
                    id={id}
                    onClick={item.onClick}
                    to={item.link}
                    type="text/html"
                  >
                    {item.text}
                    {lockIcon}
                  </NavLink>
                </PopoverCloseWrapper>
              </li>
            ) : item.onClick ? (
              <li className={styles.mainNavSecondaryLink} data-cy="main-nav-secondary-link">
                <PopoverCloseWrapper>
                  <button className={styles.item} id={id} onClick={item.onClick} type="button">
                    {item.text}
                    {lockIcon}
                  </button>
                </PopoverCloseWrapper>
              </li>
            ) : (
              <li className={styles.mainNavSecondaryLink} data-cy="main-nav-secondary-link">
                <PopoverCloseWrapper>
                  <NavLink className={styles.item} id={id} to={item.link!} type="text/html">
                    {item.text}
                    {lockIcon}
                  </NavLink>
                </PopoverCloseWrapper>
              </li>
            )}
          </PermissionsVisibilityWrapper>
        )
      })}
    </ul>
  )

  const isDrawerOpen = document.body.classList.contains("active-comment-drawer")
  const menuElem: HTMLDivElement | null = document.querySelector(
    "[data-radix-popper-content-wrapper]",
  )
  useEffect(() => {
    const isDataSources = document.getElementById("radix-0") || document.getElementById("radix-4")
    if (isDrawerOpen && menuElem) {
      menuElem.style.left = isDataSources ? "385px" : "420px"
    }
  }, [menuElem, isDrawerOpen])

  if (!filteredItems.length) return null

  return (
    <span className={classNames(styles.gradientNav, { [styles.show]: isMenuVisible })}>
      <Popover
        alignOffset={-8}
        ariaLabel={t("navigation-submenu") ?? ""}
        data-cy="navigation-submenu"
        menuClassName={styles.submenuContent}
        onClose={updateVisibility}
        onOpen={updateVisibility}
        sideOffset={-20}
        triggerClassName={styles.submenuTrigger}
        triggerContent={
          <li>
            {/* Check for paths starting with each of the sub menus for menu */}
            <NavText matchingPaths={matchingPaths}>{triggerText}</NavText>
            <ChevronBottomIcon
              className={styles.dropdownArrow}
              color={isMenuVisible ? "grey100" : "grey200"}
            />
          </li>
        }
      >
        <>{menuItems}</>
        <>{subMenu}</>
      </Popover>
    </span>
  )
}
