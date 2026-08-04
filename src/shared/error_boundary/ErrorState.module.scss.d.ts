export type Styles = {
  illustration: string
  root: string
  subtitle: string
  title: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
