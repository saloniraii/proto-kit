import React from "react"
import styles from "./LoaderCell.module.scss"

export const LoaderCell = () => (
  <div className={styles.loader} data-cy="loader-cell" data-testid="loader-cell" />
)
