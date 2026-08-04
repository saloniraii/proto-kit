import React from "react"
import { OldTooltip } from "shared/tooltip/OldTooltip"
import { usePlusMoreStrings } from "./hooks"

type PlusMoreProps = {
  className?: string
  maxLength: number
  values: string[]
}

export const PlusMore = ({ className, maxLength, values }: PlusMoreProps) => {
  const { allValuesString, showTruncated, shownValuesString } = usePlusMoreStrings({
    maxLength,
    values,
  })

  return (
    <OldTooltip disabled={!showTruncated} tip={allValuesString} usePortal>
      <div className={className}>{shownValuesString}</div>
    </OldTooltip>
  )
}
