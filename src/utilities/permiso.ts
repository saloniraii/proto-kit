import { Permiso, AccessControl, FeatureName } from "spiff_sdk_ts/permiso"
import { useCurrentUser } from "shared/hooks"
import { UserRole } from "types"
import { BetaFeatureFlag, checkBetaFeatureFlag } from "./featureFlagUtilities"
import { isCacheWarmed, can, canAny, canAll } from "./permiso/assert"
import { getMultipleFeatureString, logDebugPolicy } from "./permiso/debugPolicyLogger"
import { checkPermisoStrictModeEnabled } from "./permiso/helpers"
import { PolicyFn } from "./policies"
import { roleIsAtleast } from "./roleIsAtleast"

type PolicyFnWrapper = (
  originalPolicyFn: PolicyFn,
  featureName: string,
  options?: {
    accessControl?: AccessControl
    policyName?: string
    v2PolicyFn?: PolicyFn
  },
) => PolicyFn

export type FeatureAndAccessControl = { accessControl?: AccessControl; feature: FeatureName }

/**
 * Wrapper for policy functions to conditionally check either Permiso or the
 * original policy function.
 */
export const policyWithPermiso: PolicyFnWrapper = (originalPolicyFn, feature, options) => {
  const accessControl = options?.accessControl
  const policyName = originalPolicyFn.name || options?.policyName || "unknown"
  const wrapperFunction: PolicyFn = (user, payload) => {
    const debugUIEnabled = checkBetaFeatureFlag(BetaFeatureFlag["SPLIT.ROLE_MANAGEMENT_DEBUG_UI"])
    const usePermisoCheck = checkPermisoStrictModeEnabled() && isCacheWarmed()

    const permisoCheck = options?.v2PolicyFn
      ? options.v2PolicyFn(user, payload)
      : can(feature, accessControl)
    const originalCheck = originalPolicyFn(user, payload)

    if (debugUIEnabled) {
      logDebugPolicy({
        featureName: feature,
        policyName,
        authorized: usePermisoCheck ? permisoCheck : originalCheck,
      })
    }

    if (usePermisoCheck) {
      return permisoCheck
    }

    return originalCheck
  }

  return wrapperFunction
}

/**
 * Wrapper for policy functions that allows multiple features to be passed at
 * once if the Permiso feature flag is enabled, the policy function will return
 * true if any of the features are enabled for the current user.
 */
export const policyWithPermisoAny = (
  originalPolicyFn: PolicyFn,
  features: FeatureAndAccessControl[],
  options?: {
    policyName?: string
  },
) => {
  const policyName = originalPolicyFn.name || options?.policyName || "unknown"
  const wrapperFunction: PolicyFn = (user, payload) => {
    const debugUIEnabled = checkBetaFeatureFlag(BetaFeatureFlag["SPLIT.ROLE_MANAGEMENT_DEBUG_UI"])
    const usePermisoCheck = checkPermisoStrictModeEnabled() && isCacheWarmed()

    const permisoCheck = canAny(features)
    const originalCheck = originalPolicyFn(user, payload)

    if (debugUIEnabled) {
      logDebugPolicy({
        featureName: getMultipleFeatureString(features, "OR"),
        policyName,
        authorized: usePermisoCheck ? permisoCheck : originalCheck,
      })
    }

    if (usePermisoCheck) {
      return permisoCheck
    }

    return originalCheck
  }

  return wrapperFunction
}

/**
 * Wrapper for policy functions that allows multiple features to be passed at
 * once if the Permiso feature flag is enabled, the policy function will return
 * true if all of the features are enabled for the current user.
 */
export const policyWithPermisoAll = (
  originalPolicyFn: PolicyFn,
  features: { accessControl?: AccessControl; feature: FeatureName }[],
  options?: {
    policyName?: string
  },
) => {
  const policyName = originalPolicyFn.name || options?.policyName || "unknown"
  const wrapperFunction: PolicyFn = (user, payload) => {
    const debugUIEnabled = checkBetaFeatureFlag(BetaFeatureFlag["SPLIT.ROLE_MANAGEMENT_DEBUG_UI"])
    const usePermisoCheck = checkPermisoStrictModeEnabled() && isCacheWarmed()

    const permisoCheck = canAll(features)
    const originalCheck = originalPolicyFn(user, payload)

    if (debugUIEnabled) {
      logDebugPolicy({
        featureName: getMultipleFeatureString(features, "AND"),
        policyName,
        authorized: usePermisoCheck ? permisoCheck : originalCheck,
      })
    }

    if (usePermisoCheck) {
      return permisoCheck
    }

    return originalCheck
  }

  return wrapperFunction
}

/**
 * Hook to support converting PermissionVisibilityWrapper role props to policies
 * with no changes to the parent component.
 */
export const useRolePolicyWithPermiso = (
  role: UserRole,
  feature: string,
  options?: { accessControl?: AccessControl; policyName?: string },
) => {
  const accessControl = options?.accessControl
  const policyName = options?.policyName
  const { currentUser } = useCurrentUser()

  return policyWithPermiso(() => roleIsAtleast(currentUser, role), feature, {
    accessControl,
    policyName,
  })
}

export const isDefaultRole = (roleUuid: ID) => {
  return Object.values(Permiso.defaultRoles).includes(roleUuid)
}
