import { InputHTMLAttributes } from "react"

export interface PureSearchInputV2Props
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  hideIcon?: boolean
  size?: "small" | "medium" | "large"
  square?: boolean
  theme?: "light" | "dark"
}
