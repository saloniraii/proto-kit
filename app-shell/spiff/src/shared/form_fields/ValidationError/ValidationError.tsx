import React, { useState } from "react"
import classNames from "classnames"
import MinusCompactIcon from "shared/icons/basic/minus-compact.svg?react"
import PlusCompactIcon from "shared/icons/basic/plus-compact.svg?react"

type ValidationErrorProps = {
  description: string | null
  message: string
}

export const ValidationError = ({ message, description }: ValidationErrorProps) => {
  const [collapsed, setCollapsed] = useState(true)

  // Hack to avoid redundant error messages for required relationships. Presence
  // validation already provides this message.
  // Discuss long term solution w/ backend team
  if (message.includes("must exist")) return null

  const Icon = collapsed ? PlusCompactIcon : MinusCompactIcon

  return (
    <button
      className={classNames("validation-error error", { collapsed, noDescription: !description })}
      onClick={() => setCollapsed(!collapsed)}
    >
      <div className="message">
        {message}
        <Icon color="grey750" size="small" />
      </div>
      {description && !collapsed && <div className="description">{description}</div>}
    </button>
  )
}
