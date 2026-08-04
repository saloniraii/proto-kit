export type Styles = {
  button: string
  decrement: string
  increment: string
  value: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
