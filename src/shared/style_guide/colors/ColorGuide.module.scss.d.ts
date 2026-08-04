export type Styles = {
  color_block: string
  color_guide: string
  color_palette: string
  color_stack: string
  "color-block": string
  "color-guide": string
  "color-palette": string
  "color-stack": string
  colorBlock: string
  colorGuide: string
  colorPalette: string
  colorStack: string
  dark_font: string
  "dark-font": string
  darkFont: string
  light_font: string
  "light-font": string
  lightFont: string
  uppercase: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
