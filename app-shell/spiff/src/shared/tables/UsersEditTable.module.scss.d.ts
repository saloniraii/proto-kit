export type Styles = {
  selector: string
  selectors_wrapper: string
  "selectors-wrapper": string
  selectorsWrapper: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
