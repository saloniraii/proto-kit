import React from "react"
import classNames from "classnames"
import { UserAvatar } from "shared/avatar/UserAvatar"
import { BasicDropdown } from "shared/basic_dropdown/BasicDropdown"
import { useTranslation } from "src/i18n"
import { User } from "types"
import styles from "./UserSwitcher.module.scss"

export type Option = {
  key: string
  label: React.ReactNode
  name?: string
  selected?: boolean
  url: string
}

type UserSwitcherProps = {
  ListComponent?: React.ComponentType<any>
  options: Option[]
  repCount?: boolean
  totalRepLabel?: string
}

export const UserSwitcher = ({
  ListComponent,
  options = [],
  repCount = false,
  totalRepLabel,
}: UserSwitcherProps) => {
  const { t } = useTranslation("shared", { keyPrefix: "switchers" })

  if (!options.length) return null

  const selectedRep = options.find((option) => option.selected)

  return (
    <div className={styles.userSwitcher} data-cy="user_switcher" data-testid="user_switcher">
      {options.length === 1 ? (
        selectedRep?.label
      ) : (
        <BasicDropdown
          ListComponent={ListComponent}
          className={styles.basicDropdown}
          dropdownListClassName={styles.basicDropdownList}
          items={options}
          label={selectedRep?.label}
          searchBy="name"
          triggerClassName={styles.trigger}
        >
          {repCount && (
            <span className={styles.totalReps}>
              {totalRepLabel ?? t("Total Reps")}: {options.length}
            </span>
          )}
        </BasicDropdown>
      )}
    </div>
  )
}

// Label -----------------------------------------

export const UserSwitcherLabel = ({
  className,
  user,
}: {
  className?: string
  user: Pick<User, "id" | "avatarUrl" | "name">
}) => (
  <div className={classNames(styles.label, className)}>
    <UserAvatar size="xsmall" user={user} />
    <span className={styles.name}>{user.name}</span>
  </div>
)
