import { useHasConnectorEnabled } from "shared/layouts/SyncErrors/useSyncErrors"
import { BetaFeatureFlag, checkBetaFeatureFlag } from "utilities/featureFlagUtilities"
import { useCurrentCompany } from "./useCurrent"

export const useHasCommissionEstimator = () => {
  const { currentCompany } = useCurrentCompany()
  const hasSalesForceConnector = useHasConnectorEnabled("Salesforce")
  return currentCompany?.salesforceTenant?.legacy
    ? checkBetaFeatureFlag(BetaFeatureFlag["SPLIT.COMMISSION_ESTIMATOR"])
    : hasSalesForceConnector
}
