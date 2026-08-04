export type Styles = {
  large: string
  medium: string
  small: string
  spin: string
  spinner: string
  x_large: string
  x_small: string
  "x-large": string
  "x-small": string
  xLarge: string
  xSmall: string
  xx_large: string
  xx_small: string
  "xx-large": string
  "xx-small": string
  xxLarge: string
  xxSmall: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
