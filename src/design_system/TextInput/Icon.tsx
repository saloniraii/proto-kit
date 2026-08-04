import React, { ComponentType } from "react"
import { Color, Icon as IconType } from "shared/icons/Icon"
import { SpinnerProps } from "shared/loaders/Spinner"

interface IconProps {
  color?: Color
  icon?: IconType | ComponentType<SpinnerProps>
  onClick?: () => void
  size?: "small" | "medium"
}

export const Icon = ({ icon: Icon, size, color, onClick }: IconProps) => {
  const icon = Icon ? (
    <Icon aria-hidden="true" color={color || "grey500"} onClick={onClick} size={size} />
  ) : null

  return <>{icon}</>
}
