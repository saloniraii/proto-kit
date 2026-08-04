import React, { ChangeEvent } from "react"
import { TFunction, Trans } from "react-i18next"
import { useDispatch } from "react-redux"
import { ToggleSlider } from "shared/form_fields/ToggleSlider"
import SnowflakeIcon from "shared/icons/various/snowflake.svg?react"
import ConfirmationModal from "shared/modals/ConfirmationModal"
import InformationModal from "shared/modals/InformationModal"
import { Tooltip } from "shared/tooltip"
import { useTranslation } from "src/i18n"
import { showModal } from "src/redux/modal/modalActions"
import { BetaFeatureFlag, checkBetaFeatureFlag } from "utilities/featureFlagUtilities"
import styles from "./FreezeSlider.module.scss"

type FreezeSliderType = {
  canFreeze: boolean
  canUnfreeze: boolean
  className?: string
  disabled?: boolean
  freezePeriod?: boolean
  height?: number
  isChecked: boolean
  isPPAOnly?: boolean
  onToggleChange: (isFrozen: boolean) => void
}

export const FreezeSlider = ({
  className,
  canFreeze,
  canUnfreeze,
  disabled,
  freezePeriod,
  height,
  isChecked,
  isPPAOnly,
  onToggleChange,
}: FreezeSliderType) => {
  const { t: tCommon } = useTranslation("common")
  const { t } = useTranslation("shared", { keyPrefix: "freezeSlider" })
  const isBCFEnabled = checkBetaFeatureFlag(BetaFeatureFlag.BALANCE_CARRY_FORWARD)
  const isPPAEnabled = checkBetaFeatureFlag(BetaFeatureFlag.PRIOR_PERIOD_ADJUSTMENTS)

  const blockAction = (isPPAEnabled && isPPAOnly) || (isChecked ? !canUnfreeze : !canFreeze)

  const freezeTerm = t("Freeze")
  const unfreezeTerm = isBCFEnabled ? t("Unfreeze") : t("Un-Freeze")

  const dispatch = useDispatch()

  const handleToggle = ({ target: { checked: isChecked } }: ChangeEvent<HTMLInputElement>) => {
    const modalProps = {
      message: modalMessage(isChecked, freezePeriod, isBCFEnabled, t),
      title: `${isChecked ? freezeTerm : unfreezeTerm} ${
        freezePeriod ? t("these statements") : t("this statement")
      }?`,
      icon: () => <SnowflakeIcon color="scuba500" size="x-large" />,
      onConfirm: () => {
        return Promise.resolve(onToggleChange(isChecked)).catch((error) => {
          // Timeout ensures the current modal closes before opening the error modal
          setTimeout(() => {
            dispatch(
              showModal(InformationModal, {
                title: tCommon("Error"),
                message: error?.message || tCommon("Something went wrong. Please try again later."),
                icon: () => <SnowflakeIcon color="coral500" size="x-large" />,
                showConfirm: false,
              }),
            )
          }, 0)
        })
      },
    }
    dispatch(showModal(ConfirmationModal, modalProps))
  }

  return (
    <Tooltip
      disabled={!blockAction}
      side="left"
      tip={blockAction ? tooltipText(t, isChecked, freezePeriod, isPPAOnly) : ""}
      tipClassName={styles.tooltip}
    >
      <div className={className} data-testid="freeze-slider">
        <ToggleSlider
          autoSize
          checkedIcon={<SnowflakeIcon color="scuba500" size="large" />}
          checkedText={unfreezeTerm}
          disabled={disabled || blockAction}
          hasModal
          height={height}
          isChecked={isChecked}
          onToggleChange={handleToggle}
          uncheckedIcon={<SnowflakeIcon color="grey400" size="large" />}
          uncheckedText={freezeTerm}
        />
      </div>
    </Tooltip>
  )
}

const modalMessage = (
  isChecked: boolean,
  freezePeriod: boolean | undefined,
  isBCFEnabled: boolean,
  t: TFunction<"shared", "freezeSlider">,
) => {
  const asyncFreezeEnabled = checkBetaFeatureFlag(
    BetaFeatureFlag["SPLIT.COMP_ADMIN_ASYNC_FREEZE_PERIODS"],
  )

  if (freezePeriod && asyncFreezeEnabled) {
    return isChecked
      ? t("Frozen statements stay in their current state and can't be updated.")
      : t(
          "Unfreezing lets statements update with new data, but it also removes any existing approvals.",
        )
  }

  const FREEZE_PERIOD_MESSAGE = t(
    "The statements shown for this period will be frozen in their current state/value and will no longer be updated.",
  )
  const FREEZE_PERIOD_BCF_MESSAGE = (
    <Trans i18nKey="freezePeriodBCFMessage" t={t}>
      Prior to freezing, balance carry forward rules will apply any necessary adjustments to the
      statements shown for this period.
      <br /> <br />
      Then the statements will be frozen and can no longer be updated.
    </Trans>
  )
  const UNFREEZE_PERIOD_MESSAGE = t(
    "The statements shown for this period will no longer be frozen and will update as new data comes in.",
  )
  const UNFREEZE_PERIOD_BCF_MESSAGE = t(
    "The statements shown for this period will no longer be frozen and will update as new data comes in. Any balance carry forward adjustments will be removed. Any approval progress or completion will be lost.",
  )
  const FREEZE_STATEMENT_MESSAGE = t(
    "This statement will be frozen in its current state/value and will no longer be updated.",
  )
  const FREEZE_STATEMENT_BCF_MESSAGE = t(
    "Prior to freezing, balance carry forward rules will apply any necessary adjustments. Then the statement will be frozen and can no longer be updated.",
  )
  const UNFREEZE_STATEMENT_MESSAGE = t(
    "This statement will no longer be frozen and will update as new data comes in.",
  )
  const UNFREEZE_STATEMENT_BCF_MESSAGE = t(
    "This statement will no longer be frozen and will update as new data comes in. Any balance carry forward adjustments will be removed. Any approval progress or completion will be lost.",
  )
  const APPROVAL_WARNING = t(
    "Unfreezing will delete any approval progress or completion that has already taken place.",
  )

  const freezeMessage = freezePeriod
    ? isBCFEnabled
      ? FREEZE_PERIOD_BCF_MESSAGE
      : FREEZE_PERIOD_MESSAGE
    : isBCFEnabled
    ? FREEZE_STATEMENT_BCF_MESSAGE
    : FREEZE_STATEMENT_MESSAGE
  const unfreezeMessage = freezePeriod
    ? isBCFEnabled
      ? UNFREEZE_PERIOD_BCF_MESSAGE
      : `${UNFREEZE_PERIOD_MESSAGE} ${APPROVAL_WARNING}`
    : isBCFEnabled
    ? UNFREEZE_STATEMENT_BCF_MESSAGE
    : `${UNFREEZE_STATEMENT_MESSAGE} ${APPROVAL_WARNING}`

  return isChecked ? freezeMessage : unfreezeMessage
}

const tooltipText = (
  t: TFunction<"shared", "freezeSlider">,
  isChecked: boolean,
  freezePeriod: boolean | undefined,
  isPPAOnly: boolean | undefined,
) => {
  if (isPPAOnly && isChecked) {
    return t("PPA_ONLY_UNFREEZE_TOOLTIP")
  }

  if (freezePeriod) {
    return isChecked ? t("UNFREEZE_PERIOD_TOOLTIP") : t("FREEZE_PERIOD_TOOLTIP")
  } else {
    return isChecked ? t("UNFREEZE_STATEMENT_TOOLTIP") : t("FREEZE_STATEMENT_TOOLTIP")
  }
}
