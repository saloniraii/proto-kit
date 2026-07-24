export type Styles = {
  danger: string
  designer: string
  full_width: string
  "full-width": string
  fullWidth: string
  info: string
  inline_banner: string
  inline_banner_button: string
  inline_banner_icon: string
  inline_banner_secondary_button: string
  inline_banner_text: string
  "inline-banner": string
  "inline-banner-button": string
  "inline-banner-icon": string
  "inline-banner-secondary-button": string
  "inline-banner-text": string
  inlineBanner: string
  inlineBannerButton: string
  inlineBannerIcon: string
  inlineBannerSecondaryButton: string
  inlineBannerText: string
  success: string
  warning: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
