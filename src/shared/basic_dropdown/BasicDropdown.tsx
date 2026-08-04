import React from "react"
import classNames from "classnames"
import ChevronBottomIcon from "shared/icons/arrows/chevron-bottom.svg?react"
import { useTranslation } from "src/i18n"
import { Popover } from "../popover/Popover"
import { Content } from "./Content"
import { BasicDropdownOption } from "./types"

type BasicDropdownProps<T extends BasicDropdownOption> = {
  ListComponent?: React.ComponentType<{ item: T }>
  alignOffset?: number
  children?: React.ReactNode
  className?: string
  dropdownListClassName?: string
  items: T[]
  label?: React.ReactNode | string
  onItemClick?: (item: T) => void
  searchBy?: keyof T
  triggerClassName?: string
}

export const BasicDropdown = <T extends BasicDropdownOption>(props: BasicDropdownProps<T>) => {
  const {
    alignOffset,
    children,
    ListComponent,
    label = "",
    items,
    className,
    onItemClick,
    searchBy,
    triggerClassName,
    dropdownListClassName,
  } = props
  const { t } = useTranslation("shared", { keyPrefix: "BasicDropdown" })

  return (
    <Popover
      alignOffset={alignOffset}
      ariaLabel={t("dropdown-menu") ?? ""}
      menuClassName={classNames("basic-dropdown-menu", className)}
      sideOffset={15}
      theme="light"
      triggerClassName={classNames("basic-dropdown-trigger", triggerClassName)}
      triggerContent={
        <>
          <span data-testid="basic-dropdown-label">{label}</span>
          {!!items.length && (
            <ChevronBottomIcon className="basic-dropdown-icon" color="grey950" size="small" />
          )}
        </>
      }
    >
      <Content
        ListComponent={ListComponent}
        dropdownListClassName={dropdownListClassName}
        items={items}
        onItemClick={onItemClick}
        searchBy={searchBy}
      >
        {children}
      </Content>
    </Popover>
  )
}
