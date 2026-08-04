import { InputHTMLAttributes } from "react"

export interface PureSearchInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  alignIcon?: "left" | "right"
  expanded?: boolean
  hideIcon?: boolean
  naked?: boolean
  onExpansionChange?: (expanded: boolean) => void
  size?: "small" | "medium" | "large"
  square?: boolean
  theme?: "light" | "dark"
  withClear?: boolean
}
