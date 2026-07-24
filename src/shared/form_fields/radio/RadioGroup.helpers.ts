import { humanizeEnum } from "enumerations/helpers"
import { RadioButtonProps } from "./RadioButton"

export const getReadOnlyValue = (radios: RadioButtonProps[], value?: string) => {
  return value ? humanizeEnum(value) : radios.find((radio) => radio.checked)?.label
}
