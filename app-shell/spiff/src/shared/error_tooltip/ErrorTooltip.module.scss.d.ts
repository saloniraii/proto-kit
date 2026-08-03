export type Styles = {
  errors: string
  header: string
  tip: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
