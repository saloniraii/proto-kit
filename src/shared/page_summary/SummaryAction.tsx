import React, { isValidElement } from "react"
import { has } from "lodash"
import { Button } from "design_system/Button"

export const SummaryAction = ({ action }: SummaryActionProps) => {
  if (isValidElement(action)) {
    return action
  }

  // action should render a link
  if (has(action, ["text"]) && has(action, ["to"])) {
    const { text, to } = action as ActionLink
    return (
      <Button priority="secondary" size="large" to={to}>
        {text}
      </Button>
    )
  }

  return null
}

type ActionLink = {
  text: string
  to: string
}

export type Action = JSX.Element | ActionLink

type SummaryActionProps = {
  action: Action
}
