import React from "react"
import { Badge, BadgeProps } from "shared/badge/Badge"

type BadgeStatus = "upToDate" | "inProgress" | "outOfDate" | "notInDS"

type Props = {
  status: BadgeStatus
}

export const StorybookBadge: React.FC<Props> = ({ status }) => {
  const getPropsFromStatus = () => {
    switch (status) {
      case "upToDate":
        return { children: "Up to Date", theme: "scuba" } as BadgeProps
      case "inProgress":
        return { children: "In Progress", theme: "sunrise" } as BadgeProps
      case "outOfDate":
        return { children: "Out of Date", theme: "conch" } as BadgeProps
      default:
        return { children: "Not in Design System", theme: "urchin" } as BadgeProps
    }
  }

  return <Badge size="small" {...getPropsFromStatus()} />
}
