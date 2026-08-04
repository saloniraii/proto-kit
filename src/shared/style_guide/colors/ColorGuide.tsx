import React from "react"
import colorPalettes from "./colorPalettes.json"
import { ColorPalette } from "./components/ColorPalette"
import styles from "./ColorGuide.module.scss"

export const ColorGuide = () => {
  return (
    <div className={styles.colorGuide}>
      {colorPalettes.map((palette) => (
        <ColorPalette {...palette} key={palette.title} />
      ))}
    </div>
  )
}
