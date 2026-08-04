import React, { ReactNode } from "react"
import { Arrow, Content, HoverCardContentProps, Root, Trigger } from "@radix-ui/react-hover-card"
import classnames from "classnames"
import styles from "./HoverCard.module.scss"

type HoverCardProps = Pick<HoverCardContentProps, "alignOffset" | "side" | "sideOffset"> & {
  align?: "start" | "center" | "end"
  cardClassName?: string
  children?: React.ReactNode
  content?: ReactNode
  hasArrow?: boolean
  icon?: ReactNode
  theme?: "dark" | "light"
  title: string | ReactNode
}

export const HoverCard = ({
  align = "start",
  alignOffset = -10,
  cardClassName,
  children,
  content,
  hasArrow,
  icon,
  theme = "light",
  title,
  side = "right",
  sideOffset = 24,
}: HoverCardProps) => (
  <Root openDelay={200}>
    <Trigger>
      <div className={styles.children}>{children}</div>
    </Trigger>
    <Content
      align={align}
      alignOffset={alignOffset}
      className={classnames(styles.card, styles[theme], cardClassName)}
      side={side}
      sideOffset={sideOffset}
    >
      <div className={styles.header}>
        {icon}
        <h5>{title}</h5>
      </div>
      {content && <div className={styles.content}>{content}</div>}
      {hasArrow && <Arrow />}
    </Content>
  </Root>
)
