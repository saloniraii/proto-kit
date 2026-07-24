import React, { ReactElement, ReactNode, useState } from "react"
import CollapseIcon from "shared/icons/arrows/collapse.svg?react"
import ExpandIcon from "shared/icons/arrows/expand.svg?react"
import { DefaultCollapsedContent } from "./DefaultCollapsedContent/DefaultCollapsedContent"

type CollapsableColumnProps = {
  children: ReactNode
  collapsedContent?: ReactElement
  label: String
}

export const CollapsableColumn = ({
  children,
  collapsedContent,
  label,
}: CollapsableColumnProps) => {
  const [expanded, setExpanded] = useState<Boolean>(true)

  const onClick = () => setExpanded(!expanded)

  const collapsed = collapsedContent ? (
    React.cloneElement(collapsedContent, { onClick })
  ) : (
    <DefaultCollapsedContent label={label} onClick={onClick} />
  )

  return (
    <div className="collapsable-column" data-cy="collapsable-column">
      <div className="collapsable-column-content" data-cy="collapsable-column-content">
        {expanded ? children : collapsed}
      </div>
      <div className="collapsable-column-button" data-cy="collapsable-column-button">
        <button onClick={onClick}>
          {expanded ? <CollapseIcon color="scuba500" /> : <ExpandIcon color="scuba500" />}
        </button>
      </div>
    </div>
  )
}
