import React, { ReactElement, ReactNode, useState } from "react"
import classNames from "classnames"
import ChevronBottomIcon from "shared/icons/arrows/chevron-bottom.svg?react"

type CollapsibleCardProps = {
  children: ReactNode
  headerContent: ReactElement
  info?: string
  startCollapsed?: boolean
  title?: string
}

export const CollapsibleCard = ({
  title = undefined,
  startCollapsed = true,
  children,
  headerContent,
  info = undefined,
}: CollapsibleCardProps) => {
  const [collapsed, setCollapsed] = useState(startCollapsed)

  return (
    <div className={classNames("collapsible-card", { collapsed })}>
      {/* This handler acts as a backstop for the button just inside it. `headerContent` may contain other clickable elements */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
      <div className="collapsible-card-header" onClick={() => setCollapsed(!collapsed)}>
        <button type="button">
          <ChevronBottomIcon className="collapsible-card-arrow" />
        </button>
        {headerContent || [
          <div key="title" className="collapsible-card-title">
            {title}
          </div>,
          <div key="info" className="collapsible-card-info">
            {info}
          </div>,
        ]}
      </div>
      {!collapsed && <div className="collapsible-card-content">{children}</div>}
    </div>
  )
}
