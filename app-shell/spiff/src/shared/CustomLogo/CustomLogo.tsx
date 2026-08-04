import React from "react"
import { useCurrentCompany } from "shared/hooks"
import { Logo, LogoProps } from "shared/logo/Logo"
import styles from "./CustomLogo.module.scss"

type CustomLogoProps = {
  defaultLogoProps: LogoProps
}

export const CustomLogo: React.FC<CustomLogoProps> = ({ defaultLogoProps }) => {
  const { currentCompany } = useCurrentCompany()
  const url = currentCompany?.logoUrl
  return (
    <div className={styles.customLogo}>
      {url ? (
        <img alt="Custom Logo" className={styles.customLogoImage} src={url} />
      ) : (
        <Logo {...defaultLogoProps} />
      )}
    </div>
  )
}
