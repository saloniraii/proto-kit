import { useCurrentCompany } from "./useCurrent"

export const useCompanyTimeZone = (): string => {
  const { currentCompany } = useCurrentCompany()
  return currentCompany?.timezone || "UTC"
}
