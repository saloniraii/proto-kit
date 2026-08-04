export type Styles = {
  content: string
  flow: string
  library: string
  links: string
  root: string
  title: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
