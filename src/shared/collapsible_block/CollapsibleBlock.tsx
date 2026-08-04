import React, { ReactNode, useEffect, useState } from "react"
import classnames from "classnames"
import { CollapsibleBlockHeader } from "./CollapsibleBlockHeader/CollapsibleBlockHeader"

interface CollapsibleBlockProps {
  collapsed?: boolean
  content?: ReactNode
  forceOpen?: boolean
  headerContent?: ReactNode
  onChange?: (collapsed: boolean) => void
  onUpdate?: (state: { collapsed: boolean }) => void
  title?: ReactNode
}

export const CollapsibleBlock = ({
  collapsed: collapsedProp = false,
  forceOpen = false,
  onChange,
  onUpdate,
  title,
  content,
  headerContent,
}: CollapsibleBlockProps) => {
  const [collapsed, setCollapsed] = useState(collapsedProp)

  const handleTitleClick = () => {
    const newCollapsed = !collapsed
    setCollapsed(newCollapsed)
    if (onChange) onChange(newCollapsed)
  }

  useEffect(() => {
    if (onUpdate) onUpdate({ collapsed })
  })

  return (
    <div
      className={classnames("collapsible-block", { collapsed: !forceOpen && collapsed })}
      data-cy="block"
    >
      <CollapsibleBlockHeader
        collapsed={collapsed}
        headerContent={headerContent}
        onClick={handleTitleClick}
      >
        {title}
      </CollapsibleBlockHeader>
      {!collapsed && (
        <div className="collapsible-content" data-cy="content">
          {content}
        </div>
      )}
    </div>
  )
}
