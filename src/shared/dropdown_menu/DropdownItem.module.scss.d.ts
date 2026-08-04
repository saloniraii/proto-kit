export type Styles = {
  dark: string
  disabled: string
  hotkey: string
  icon: string
  item: string
  light: string
  loader: string
  loading: string
  medium: string
  small: string
  tip: string
  tooltip: string
  wrapper: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
