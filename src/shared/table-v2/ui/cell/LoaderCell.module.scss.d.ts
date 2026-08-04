export type Styles = {
  loader: string
  shimmer: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
