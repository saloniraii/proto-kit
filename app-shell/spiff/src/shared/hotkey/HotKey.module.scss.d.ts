export type Styles = {
  dark: string
  hotkey: string
  light: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
