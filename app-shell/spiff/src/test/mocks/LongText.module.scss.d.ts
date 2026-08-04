export type Styles = {
  long_text: string
  "long-text": string
  longText: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
