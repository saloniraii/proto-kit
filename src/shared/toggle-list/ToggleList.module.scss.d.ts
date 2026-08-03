export type Styles = {
  container: string
  divider: string
  header: string
  items: string
  list: string
  ungrouped_section: string
  ungrouped_title: string
  "ungrouped-section": string
  "ungrouped-title": string
  ungroupedSection: string
  ungroupedTitle: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
