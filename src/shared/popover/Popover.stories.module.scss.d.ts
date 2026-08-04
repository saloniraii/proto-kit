export type Styles = {
  bottom: string
  container: string
  content: string
  left: string
  right: string
  top: string
  trigger: string
  trigger_svg_text: string
  "trigger-svg-text": string
  triggerSvgText: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
