import React from "react"
import styles from "./PageShell.module.scss"

type PageShellProps = {
  title: string
  subtitle?: string
  actions?: React.ReactNode
  headerBelow?: React.ReactNode
  narrow?: boolean
  children: React.ReactNode
}

export const PageShell = ({ title, subtitle, actions, headerBelow, narrow, children }: PageShellProps) => {
  const cls = narrow ? `${styles.page} ${styles.pageNarrow}` : styles.page
  const headerCls = headerBelow
    ? styles.pageHeader
    : `${styles.pageHeader} ${styles.pageHeaderStandalone}`
  return (
    <div className={cls}>
      <header className={headerCls}>
        <div className={styles.layoutContainer}>
          <div>
            <h1 className={styles.title}>{title}</h1>
            {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
          </div>
          {actions && <div className={styles.actions}>{actions}</div>}
        </div>
      </header>
      {headerBelow && (
        <div className={styles.headerBelow}>
          <div className={styles.headerBelowInner}>{headerBelow}</div>
        </div>
      )}
      <div className={styles.body}>
        <div className={styles.bodyInner}>{children}</div>
      </div>
    </div>
  )
}
