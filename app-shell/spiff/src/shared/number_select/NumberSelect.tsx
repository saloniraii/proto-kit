import React from "react"
import classNames from "classnames"
import { Flex } from "design_system/Flex"
import styles from "./NumberSelect.module.scss"

type NumberSelectProps = {
  onDecrement: () => void
  onIncrement: () => void
  value: string | number
  valueWidth?: string | number
}

export const NumberSelect = ({
  onDecrement,
  onIncrement,
  value,
  valueWidth = 80,
}: NumberSelectProps) => (
  <Flex>
    <button
      className={classNames(styles.button, styles.decrement)}
      data-cy="shared-button"
      onClick={onDecrement}
      type="button"
    >
      -
    </button>
    <div className={classNames(styles.button, styles.value)} style={{ width: valueWidth }}>
      {value}
    </div>
    <button
      className={classNames(styles.button, styles.increment)}
      data-cy="shared-button"
      onClick={onIncrement}
      type="button"
    >
      +
    </button>
  </Flex>
)
