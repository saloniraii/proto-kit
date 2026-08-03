import React from "react"
import classNames from "classnames"
import { OldTooltip } from "shared/tooltip/OldTooltip"
import { getPassOrFail } from "./ColorBlock.helpers"
import styles from "../ColorGuide.module.scss"

export type Color = {
  hexCode?: string
  isDarkFontAccessible?: boolean
  isLightFontAccessible?: boolean
  name: string
}

export const ColorBlock = ({
  hexCode,
  isDarkFontAccessible,
  isLightFontAccessible,
  name,
}: Color) => {
  const showAccessibility = typeof isDarkFontAccessible === "boolean"
  const getFontColor = (color: string) => color.replace(/\s+/g, "-").toLowerCase()

  return (
    <OldTooltip tip="Click to copy sass variable">
      <button
        className={classNames(
          styles.colorBlock,
          isDarkFontAccessible || name === "White" ? styles.darkFont : styles.lightFont,
        )}
        onClick={() => navigator.clipboard.writeText(`$color-${getFontColor(name)}`)}
        style={{ backgroundColor: hexCode }}
      >
        <div>{name}</div>
        <div className={styles.uppercase}>{hexCode}</div>
        {showAccessibility && (
          <div className={styles.uppercase}>
            <span className={styles.lightFont}>{getPassOrFail(isLightFontAccessible)}</span>
            <span className={styles.darkFont}>{getPassOrFail(isDarkFontAccessible)}</span>
          </div>
        )}
      </button>
    </OldTooltip>
  )
}
