import React from "react"
import styles from "./TextInput.module.scss"

interface RootProps {
  children?: React.ReactNode
}

export const Root: React.FC<RootProps> = ({ children }) => (
  <div className={styles.textInput}>{children}</div>
)
