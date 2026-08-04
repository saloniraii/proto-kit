export type Styles = {
  active: string
  archived: string
  status_tag: string
  "status-tag": string
  statusTag: string
  text: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
