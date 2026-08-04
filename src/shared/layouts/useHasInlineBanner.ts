import { useCurrentCompanyIsSandbox } from "shared/hooks"
import { useShowSyncErrorBanner } from "./SyncErrors/hooks"

// Returns true when a 56px ($top-header-banner-height) inline banner is rendered
// above the main header. Layouts that pin elements relative to the top of the
// viewport must offset by that height when this is true.
export const useHasInlineBanner = () => {
  const isSandbox = useCurrentCompanyIsSandbox()
  const showSyncErrorBanner = useShowSyncErrorBanner()
  return isSandbox || showSyncErrorBanner
}
