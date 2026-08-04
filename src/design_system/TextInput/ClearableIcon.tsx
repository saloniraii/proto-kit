import React from "react"
import CircleXIcon from "shared/icons/basic/circle-x.svg?react"

interface ClearableIconProps {
  clearable?: boolean
  onClick: () => void
}

export const ClearableIcon: React.FC<ClearableIconProps> = ({ clearable, onClick }) => {
  return clearable ? (
    <CircleXIcon
      aria-hidden="true"
      color="grey500"
      data-testid="clear-button"
      onClick={onClick}
      size="small"
      tabIndex={-1}
    />
  ) : null
}
