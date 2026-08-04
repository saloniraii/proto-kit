export type Styles = {
  team_name: string
  "team-name": string
  teamName: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
