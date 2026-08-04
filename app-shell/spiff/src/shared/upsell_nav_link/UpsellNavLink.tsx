import React, { HTMLAttributes } from "react"
import { NavLink } from "react-router-dom"
import { BetaFeatureFlag, checkBetaFeatureFlag } from "utilities/featureFlagUtilities"

type UpsellNavLinkProps = HTMLAttributes<HTMLAnchorElement | HTMLButtonElement> & {
  disabledIcon?: JSX.Element
  featureFlag: BetaFeatureFlag
  onUpsellClick: () => void
  to: string // React Router also allows an object form that we might want to support
}

/**
 * Conditionally renders a normal link to a page if that feature is enabled, or a button
 * that displays an UpsellModal on click.
 */
export const UpsellNavLink = ({
  children,
  disabledIcon,
  featureFlag,
  id,
  to,
  onUpsellClick,
  ...rest
}: UpsellNavLinkProps) => {
  const isFeatureEnabled = checkBetaFeatureFlag(featureFlag)

  if (isFeatureEnabled) {
    return (
      <NavLink {...rest} to={to}>
        {children}
      </NavLink>
    )
  }

  return (
    <button {...rest} id={`upsell-request-${id}`} onClick={onUpsellClick}>
      {children}
      {disabledIcon}
    </button>
  )
}
