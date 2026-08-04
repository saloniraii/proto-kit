import { useTranslation } from "src/i18n"

type UsePlusMoreStringsProps = {
  maxLength: number
  values: string[]
}

export const usePlusMoreStrings = ({ maxLength, values }: UsePlusMoreStringsProps) => {
  const { t: tCommon } = useTranslation("common")
  const length = values.length
  const shownLength = maxLength - 1
  const hiddenLength = length - shownLength

  const showTruncated = values.length > maxLength

  const allValuesString = values.join(", ")

  const truncatedValues = values.slice(0, shownLength).join(", ")
  const truncatedValuesString = tCommon("{{truncatedValues}}, +{{hiddenLength}} more", {
    truncatedValues,
    hiddenLength,
  })

  const shownValuesString = showTruncated ? truncatedValuesString : allValuesString

  return {
    allValuesString,
    showTruncated,
    shownValuesString,
  }
}
