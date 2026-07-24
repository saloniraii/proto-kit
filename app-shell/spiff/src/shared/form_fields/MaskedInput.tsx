import React, { useEffect, useState } from "react"
import TextMask from "react-text-mask"
import { getMask, unmaskValue } from "utilities/maskUtilities"

type Input = {
  name: string
  value: string
}

type MaskedInputProps = {
  className?: string
  currencyCode: string
  format?: string
  name: string
  onBlur: (input: Input) => void
  onChange?: () => void
  type?: string
  value: string
}

export const MaskedInput = (props: MaskedInputProps) => {
  const [value, setValue] = useState(props.value)

  useEffect(() => {
    setValue(props.value)
  }, [props.value])

  const { currencyCode, format, onBlur, onChange = () => {}, ...otherProps } = props

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    if (e.target.value.length) {
      const unmaskedValue = unmaskValue(e.target.value, format, currencyCode)

      onBlur({ name: e.target.name, value: unmaskedValue })
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange()
    const value = e.target.value as string
    setValue(unmaskValue(value, format, currencyCode))
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleBlur(e)
    }
  }

  return (
    <TextMask
      {...otherProps}
      key={currencyCode}
      mask={getMask(format, currencyCode)}
      onBlur={handleBlur}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      onKeyUp={
        (e) => e.preventDefault() /* this prevents the spacebar from triggering a click event */
      }
      value={value}
    />
  )
}
