import React from "react"
import { Link } from "react-router-dom"
import { Color } from "shared/icons/Icon"
import ArrowLeftIcon from "shared/icons/arrows/arrow-left.svg?react"

type BackLinkProps = {
  color?: Color
  to: string
}

export const BackLink = ({ to, color }: BackLinkProps) => (
  <Link className="back-arrow" data-cy="back-arrow" to={to}>
    <ArrowLeftIcon color={color || "grey750"} size="large" />
  </Link>
)
