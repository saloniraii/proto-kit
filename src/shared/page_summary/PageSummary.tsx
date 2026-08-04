import React, { ReactNode } from "react"
import classnames from "classnames"
import { BackLink } from "shared/back_link/BackLink"
import { SummaryAction, Action } from "./SummaryAction"
import classes from "./PageSummary.module.scss"

type PageSummaryProps = {
  action?: Maybe<Action>
  backLinkTo?: string
  children?: ReactNode
  className?: string
  fluid?: boolean
  leftSideExtra?: ReactNode
  size?: "x-small" | "small" | "regular" | "newRegular"
  title?: ReactNode
  withBottomSpacing?: boolean
}

export const PageSummary = ({
  action,
  backLinkTo,
  children,
  className,
  fluid,
  leftSideExtra,
  size = "regular",
  title,
  withBottomSpacing = false,
}: PageSummaryProps) => {
  return (
    <div
      className={classnames(classes.container, className, {
        [classes.withBottomSpacing]: withBottomSpacing,
      })}
      data-cy="banner"
      role="banner"
    >
      <div
        className={classnames("layout-container", classes.layoutContainer, classes[size], {
          [classes.fluid]: fluid,
        })}
      >
        <div className={classes.section}>
          {!!backLinkTo && (
            <span className={classes.backLinkContainer}>
              <BackLink to={backLinkTo} />
            </span>
          )}
          {!!title && <h1 data-cy="title">{title}</h1>}
          {leftSideExtra}
        </div>
        <div className={classes.section} data-cy="section">
          {!!action && <SummaryAction action={action} />}
        </div>
      </div>
      {children && (
        <div
          className={classnames("layout-container", {
            [classes.fluid]: fluid,
          })}
        >
          {children}
        </div>
      )}
    </div>
  )
}
