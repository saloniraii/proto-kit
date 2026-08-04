import { ButtonPriority, ButtonTones } from "design_system/IconButton"
import { IconProps } from "shared/icons/Icon"

export const colorsTransformations = (color?: IconProps["color"]): ButtonTones => {
  if (color?.match(/grey|white/g) || !color) {
    return "neutral"
  }
  if (color?.match(/bahamas|scuba|surf/g)) {
    return "positive"
  }

  return "negative"
}

export const borderTransformation = (withBorder: boolean): ButtonPriority => {
  if (withBorder) {
    return "secondary"
  }

  return "tertiary"
}
