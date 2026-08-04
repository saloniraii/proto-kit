export type Styles = {
  arrow: string
  dark: string
  light: string
  tip: string
  tip_trigger: string
  "tip-trigger": string
  tipTrigger: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
