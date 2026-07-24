export type Styles = {
  larger_font: string
  "larger-font": string
  largerFont: string
  link: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
