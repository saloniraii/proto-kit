import React, { useMemo } from "react"
import { isFirefox } from "@react-aria/utils"
import { TableInstance } from "react-table"
import { Flex } from "design_system/Flex"
import {
  DropdownItem,
  DropdownItemSubMenu,
  DropdownMenuContent,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "shared/dropdown_menu"
import CopyIcon from "shared/icons/basic/copy.svg?react"
import {
  ContextMenuOption,
  useContextMenuOptions,
  useContextMenuRootProps,
  useContextMenuTriggerProps,
} from "shared/table/plugins/useContextMenu"
import { useTranslation } from "src/i18n"

type CellContextMenuProps<D extends object> = {
  instance: TableInstance<D>
}

export const CellContextMenu = <D extends object>({ instance }: CellContextMenuProps<D>) => {
  const { t } = useTranslation("shared", { keyPrefix: "table" })

  const defaultOptions = useMemo((): ContextMenuOption[] => {
    const isCutCopyPasteDisabled = isFirefox()
    return [
      {
        icon: CopyIcon,
        label: t("Copy"),
        onClick: () => {
          instance.copySelection()
        },
        tip: isCutCopyPasteDisabled ? <CopyAndPasteFirefoxTip /> : null,
        disabled: isCutCopyPasteDisabled,
      },
    ]
  }, [instance, t])

  const options = useContextMenuOptions(instance.useTableSelector, defaultOptions)
  const rootProps = useContextMenuRootProps(instance.useTableSelector)
  const triggerProps = useContextMenuTriggerProps(instance.useTableSelector)

  if (!options || !options.length) return null

  return (
    <DropdownMenuRoot {...rootProps}>
      <DropdownMenuTrigger {...triggerProps} />
      <DropdownMenuContent align="start" onCloseAutoFocus={(e) => e.preventDefault()}>
        {options.map((option, index) =>
          option === "separator" ? (
            <DropdownMenuSeparator key={index} />
          ) : option.subItems ? (
            <DropdownItemSubMenu
              key={`${option.key}-${index}`}
              contentTheme={option.theme}
              icon={option.icon}
              label={option.label}
            >
              {option.subItems}
            </DropdownItemSubMenu>
          ) : (
            <DropdownItem
              {...option}
              key={`${option.key}-${index}`}
              onClick={(e?: React.MouseEvent<HTMLDivElement>) => {
                e?.stopPropagation()
                option?.onClick?.(e)
              }}
            />
          ),
        )}
      </DropdownMenuContent>
    </DropdownMenuRoot>
  )
}

export const CopyAndPasteFirefoxTip = () => {
  const { t } = useTranslation("shared", { keyPrefix: "table" })

  return (
    <Flex style={{ width: "290px", textAlign: "left" }}>
      {t(
        "Cut, Copy, and Paste are not supported in Firefox. To use these features, switch to Chrome.",
      )}
    </Flex>
  )
}
