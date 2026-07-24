export type Styles = {
  icon: string
  primary: string
  secondary: string
  title: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
