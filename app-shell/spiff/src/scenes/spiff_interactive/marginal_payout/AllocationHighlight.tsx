import React from "react"
import { useTranslation } from "src/i18n"
import { standardCurrency } from "utilities/standardFormatter"
import { tables } from "../library"
import { getDistanceFromBottomOfTable } from "./AllocationHighlight.helpers"

export type TableData = (typeof tables)[keyof typeof tables]

type AllocationHighlightProps = {
  amountToAllocate: number
  initialValue: number
  table: TableData
}

export const AllocationHighlight = ({
  amountToAllocate,
  initialValue,
  table,
}: AllocationHighlightProps) => {
  const top = getDistanceFromBottomOfTable(amountToAllocate + initialValue, table)
  const bottom = getDistanceFromBottomOfTable(initialValue, table)
  const height = top - bottom

  const hasInitialValue = !!initialValue

  const { t } = useTranslation("scenes", { keyPrefix: "marginal_payout" })

  return (
    <>
      <div className="allocation-highlight" style={{ height, bottom }} />
      <span className="top-label highlight-label" style={{ bottom: top - 20 }}>
        <span className="value">
          {standardCurrency(amountToAllocate + initialValue, { fractionDigits: 0 })}
        </span>
        <span className="name">
          {hasInitialValue && <span className="initial">{t("Initial +")} </span>}
          {t("Input Value")}
        </span>
      </span>
      {hasInitialValue && (
        <span className="bottom-label highlight-label" style={{ bottom: bottom - 20 }}>
          <span className="value">{standardCurrency(initialValue, { fractionDigits: 0 })}</span>
          <span className="name">{t("Initial Value")}</span>
        </span>
      )}
    </>
  )
}
