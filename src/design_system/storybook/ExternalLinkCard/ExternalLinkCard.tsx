import React from "react"
import styles from "./ExternalLinkCard.module.scss"

type ExternalLinkCardProps = {
  children: React.ReactNode
  href: string
  title: string
}

export const ExternalLinkCard = ({ children, href, title }: ExternalLinkCardProps) => {
  return (
    <a className={styles.card} href={href}>
      <h2>{title}</h2>
      {children}
    </a>
  )
}
