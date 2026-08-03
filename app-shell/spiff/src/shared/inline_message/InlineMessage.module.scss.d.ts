export type Styles = {
  container: string
  error: string
  icon: string
  info: string
  success: string
  text: string
  warning: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
