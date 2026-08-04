export type Styles = {
  disabled: string
  read_only: string
  "read-only": string
  readOnly: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
