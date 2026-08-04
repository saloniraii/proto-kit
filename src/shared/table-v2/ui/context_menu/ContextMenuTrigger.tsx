import React, { useRef } from "react"
import { RowData } from "@tanstack/react-table"
import MoreVerticalIcon from "shared/icons/basic/more-vertical.svg?react"
import {
  ContextMenuOptionsContext,
  getResolvedContextMenuOptions,
  useContextMenuStore,
} from "shared/table-v2/core"
import { useTranslation } from "src/i18n"
import styles from "./ContextMenuTrigger.module.scss"

type ContextMenuTriggerProps<TData extends RowData> = {
  context: ContextMenuOptionsContext<TData>
}

export const ContextMenuTrigger = <TData extends RowData>({
  context,
}: ContextMenuTriggerProps<TData>) => {
  const { t } = useTranslation("shared", { keyPrefix: "table" })
  const ref = useRef<HTMLButtonElement>(null)

  const eventTarget = useContextMenuStore((state) => state.event?.target)
  const openContextMenu = useContextMenuStore((state) => state.openContextMenu)

  const options = getResolvedContextMenuOptions(context)

  if (!options.length) return null

  return (
    <button
      aria-expanded={eventTarget instanceof Node && ref.current?.contains(eventTarget)}
      aria-haspopup="true"
      aria-label={t("More options")}
      className={styles.menuButton}
      onClick={(event) => {
        event.stopPropagation() // prevent click on parent
        openContextMenu(event.nativeEvent, options)
      }}
      ref={ref}
    >
      <MoreVerticalIcon color="currentColor" size="small" />
    </button>
  )
}
