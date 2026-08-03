import React from "react"
import ColoredLogo from "images/logo/ColoredLogo.svg?react"
import WhiteLogo from "images/logo/WhiteLogo.svg?react"

export interface LogoProps {
  className?: string
  size?: "nav" | "xsmall" | "small" | "medium"
  type: string
}

export const Logo = ({ size = "small", type, className = "" }: LogoProps) => {
  const Logo = logoByType(type)

  return <Logo className={`${className} ${size} logo`} />
}

export const logoByType = (type: string) => {
  switch (type) {
    case "colored":
      return ColoredLogo
    case "white":
      return WhiteLogo
    default:
      return ColoredLogo
  }
}
