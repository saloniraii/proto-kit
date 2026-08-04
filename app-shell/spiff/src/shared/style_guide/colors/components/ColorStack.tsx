import React from "react"
import { Flex } from "design_system/Flex"
import { Color, ColorBlock } from "./ColorBlock"
import styles from "../ColorGuide.module.scss"

export type ColorStackProps = {
  colors: Color[]
  title: string
}

export const ColorStack = ({ colors, title }: ColorStackProps) => {
  return (
    <div className={styles.colorStack}>
      <h3>{title}</h3>
      <Flex direction="column">
        {colors.map((color) => (
          <ColorBlock {...color} key={color.name} />
        ))}
      </Flex>
    </div>
  )
}
