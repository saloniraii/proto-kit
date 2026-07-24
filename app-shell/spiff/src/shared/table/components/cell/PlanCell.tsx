import React from "react"
import { Link } from "react-router-dom"
import { planAssignedUsersPath } from "routes/pathHelpers"
import BoxIcon from "shared/icons/basic/box.svg?react"
import EyeNoIcon from "shared/icons/basic/eye-no.svg?react"
import { Tooltip } from "shared/tooltip"
import { useTranslation } from "src/i18n"
import { memoBy } from "utilities/memoBy"
import { Cell } from "./Cell"
import styles from "./PlanCell.module.scss"

export const PlanCell = memoBy(({ cell, ...props }) => {
  const { t: tCommon } = useTranslation("common")
  const { t: tHiddenPlan } = useTranslation("shared", { keyPrefix: "hidden_plan_icon" })
  const plan = props.row.original.plan ?? props.row.original

  return (
    <Cell {...props} cell={cell}>
      <span className={styles.wrapper}>
        <Link className={styles.value} to={planAssignedUsersPath(plan?.id)}>
          {cell.value}
        </Link>
        {plan?.isHidden && (
          <Tooltip
            side="bottom"
            tip={tHiddenPlan("This {{nameOfThingHidden}} is hidden from reps.", {
              nameOfThingHidden: tCommon("plan"),
            })}
          >
            <span>
              <EyeNoIcon color="grey500" size="small" />
            </span>
          </Tooltip>
        )}
        {plan?.isArchived && (
          <Tooltip side="bottom" tip={tCommon("This plan has been archived.")}>
            <span>
              <BoxIcon color="grey500" size="small" />
            </span>
          </Tooltip>
        )}
      </span>
    </Cell>
  )
})
