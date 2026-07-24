import React from "react"
import classNames from "classnames"
import styles from "./RadioButton.module.scss"

export const RadioButtonFacade = ({ checked }: { checked?: boolean }) => {
  return <div className={classNames(styles.facade, "radio-button", checked && styles.checked)} />
}
