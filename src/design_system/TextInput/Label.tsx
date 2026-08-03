import React from "react"
import styles from "./TextInput.module.scss"

interface LabelProps {
  id?: string
  label?: string
}

export const Label: React.FC<LabelProps> = ({ label, id }) => {
  return label ? (
    <label className={styles.label} htmlFor={id}>
      {label}
    </label>
  ) : null
}
