import React, { useEffect, useMemo } from "react"
import classNames from "classnames"
import { reportError } from "shared/error_boundary/reportError"
import { validateCurrencyCode } from "./helpers"
import styles from "./ISOCurrency.module.scss"

type ISOCurrencyProps = {
  className?: string
  currencyCode: string
  value: number
}

export const ISOCurrency = ({ className, currencyCode, value }: ISOCurrencyProps) => {
  const isValidCurrencyCode = useMemo(() => validateCurrencyCode(currencyCode), [currencyCode])

  useEffect(() => {
    !isValidCurrencyCode && reportError("ISOCurrency: Invalid currency code format")
    Number.isNaN(value) && reportError("ISOCurrency: Invalid number value")
  }, [isValidCurrencyCode, value])

  return (
    <div className={classNames(styles.container, className)}>
      <span className={styles.currencyCode}>
        {isValidCurrencyCode ? currencyCode.toUpperCase() : "--"}
      </span>
      {!Number.isNaN(value) ? value.toLocaleString() : "--"}
    </div>
  )
}
