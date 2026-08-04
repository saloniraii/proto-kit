// Stub feature-flag utilities for proto-kit app-shell.
// All flags return "off" by default; projects can shim this per-rev.

export type BetaFeatureFlagValues = Record<string, boolean>

export const checkBetaFeatureFlag = (_flag: string, _flags?: BetaFeatureFlagValues): boolean => false
export const getBetaFeatureFlags = (): BetaFeatureFlagValues => ({})
export const useIsFeatureAccessReady = (): boolean => true
export const isSplitFlag = (_flag: string): boolean => false
export const stripSplitPrefix = (flag: string): string => flag
export const isDataviewMigrationEnabled = (): boolean => false
export const isDesignerCancelRequestEnabled = (): boolean => false
export const getSplitConfigValue = <T = unknown>(_key: string, defaultValue: T): T => defaultValue
export const betaFeatureFlagValuesFromCompany = (_company?: unknown): BetaFeatureFlagValues => ({})
