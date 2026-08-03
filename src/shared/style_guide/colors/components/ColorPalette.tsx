import React from "react"
import { ColorStack, ColorStackProps } from "./ColorStack"
import styles from "../ColorGuide.module.scss"

type ColorPaletteProps = {
  colorStacks: ColorStackProps[]
  title: string
}

export const ColorPalette = ({ colorStacks, title }: ColorPaletteProps) => {
  return (
    <>
      <h2>{title}</h2>
      <div className={styles.colorPalette}>
        {colorStacks.map((stack: ColorStackProps) => (
          <ColorStack {...stack} key={stack.title} />
        ))}
      </div>
    </>
  )
}
