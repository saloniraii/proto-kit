export type RangeSelectionMode = "cell" | "row" // TODO: column

export type NavigationKey =
  | "ArrowUp"
  | "ArrowDown"
  | "ArrowLeft"
  | "ArrowRight"
  | "Home"
  | "End"
  | "PageUp"
  | "PageDown"

export interface SelectionOptions {
  /**
   * Enables/Disables selection UI and navigation for the table.
   */
  enableSelection?: boolean
}
