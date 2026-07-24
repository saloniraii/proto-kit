export type Styles = {
  custom_logo: string
  custom_logo_image: string
  "custom-logo": string
  "custom-logo-image": string
  customLogo: string
  customLogoImage: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
