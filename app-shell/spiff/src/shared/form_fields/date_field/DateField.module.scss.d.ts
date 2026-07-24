export type Styles = {
  compact: string
  compact_range: string
  "compact-range": string
  compactRange: string
  disabled: string
  field: string
  icon: string
  range: string
  separator: string
  snug: string
  snug_separator: string
  "snug-separator": string
  snugSeparator: string
  wrapper: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
