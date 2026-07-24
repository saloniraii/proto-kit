import React from "react"
import classNames from "classnames"
import { designerPath } from "routes/pathHelpers"
import SendIcon from "shared/icons/basic/send.svg?react"
import { OldTooltip } from "shared/tooltip/OldTooltip"
import { UpsellNavLink } from "shared/upsell_nav_link/UpsellNavLink"
import { useTranslation } from "src/i18n"
import { PermissionsVisibilityWrapper } from "utilities/PermissionsVisibilityWrapper"
import { BetaFeatureFlag } from "utilities/featureFlagUtilities"
import { canViewDesigner } from "utilities/policies"
import { _handleDesignerClick } from "../MainHeaderTopBar"
import styles from "./DesignerButton.module.scss"

export const DesignerButton = ({ disabled = false }: { disabled?: boolean }) => {
  const { t: tInApp } = useTranslation("InApp")
  const { t: tCommon } = useTranslation("common")

  if (disabled) {
    return (
      <PermissionsVisibilityWrapper policy={canViewDesigner}>
        <OldTooltip
          containerClass={styles.designerDeploymentTooltip}
          id="designer-deployment-tip"
          tip={tInApp("Designer is unavailable during deployment.")}
          usePortal
        >
          <span
            className={classNames(
              "designer-link-container focus-visible:outline-rounded",
              styles.designerButtonDisabled,
            )}
            data-cy="designer-link-container"
            data-disabled="true"
          >
            <span className="link-content" data-cy="link-designer">
              <SendIcon color="grey750" size="small" />
              <span className="link-label">{tCommon("Designer")}</span>
            </span>
          </span>
        </OldTooltip>
      </PermissionsVisibilityWrapper>
    )
  }

  return (
    <PermissionsVisibilityWrapper policy={canViewDesigner}>
      <OldTooltip
        containerClass="designer-tooltip"
        id="designer-tip"
        tip={tCommon("Designer")}
        usePortal
      >
        <UpsellNavLink
          className="designer-link-container focus-visible:outline-rounded"
          data-cy="designer-link-container"
          featureFlag={BetaFeatureFlag.DESIGNER}
          onUpsellClick={_handleDesignerClick}
          to={designerPath()}
        >
          <span className="link-content" data-cy="link-designer">
            <SendIcon color="grey750" size="small" />
            <span className="link-label">{tCommon("Designer")}</span>
          </span>
        </UpsellNavLink>
      </OldTooltip>
    </PermissionsVisibilityWrapper>
  )
}
