export type Styles = {
  code: string
  compact: string
  value: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
