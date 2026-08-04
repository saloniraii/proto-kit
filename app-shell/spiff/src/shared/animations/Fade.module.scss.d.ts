export type Styles = {
  enter: string
  enter_active: string
  "enter-active": string
  enterActive: string
  exit: string
  exit_active: string
  "exit-active": string
  exitActive: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
