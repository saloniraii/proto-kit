import React, { ComponentType, SVGAttributes } from "react"
import classNames from "classnames"
import { Color } from "./Icon.types"
import styles from "./Icon.module.scss"
import colors from "styles/sass_abstracts/colors.module.scss"

type SVGProps = SVGAttributes<SVGElement>

export type { Color }

export type IconProps = Omit<SVGProps, "color"> & {
  color?: Color
  size?: "xx-small" | "x-small" | "small" | "medium" | "large" | "x-large" | "xx-large"
}

export type Icon = ComponentType<IconProps>

export const IconComponent = (SvgComponent: ComponentType<SVGProps> | "svg") => {
  const Component = ({ className, color = "grey900", size = "medium", ...props }: IconProps) => (
    <SvgComponent
      className={classNames(styles.icon, className, styles[size])}
      color={color === "currentColor" ? color : colors[color]}
      {...props}
    />
  )
  Component.displayName = "Icon"
  return Component
}
