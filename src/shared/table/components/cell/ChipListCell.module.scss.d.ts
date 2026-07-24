export type Styles = {
  chip: string
  list_item: string
  "list-item": string
  listItem: string
  tooltip: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
