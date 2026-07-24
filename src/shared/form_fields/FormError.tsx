import React from "react"
import classNames from "classnames"
import { Flex } from "design_system/Flex"
import AlertTriangleIcon from "shared/icons/notifications/alert-triangle.svg?react"
import styles from "./FormError.module.scss"

type FormErrorProps = {
  className?: string
  error: string
}

export const FormError = ({ className, error }: FormErrorProps) => (
  <Flex gap={8}>
    <Flex
      align="center"
      className={classNames(styles.errorMessage, className)}
      data-cy="form-error-message"
      gap={8}
      inline
    >
      <AlertTriangleIcon color="conch600" size="small" />
      {error}
    </Flex>
  </Flex>
)
