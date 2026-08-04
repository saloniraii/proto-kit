import { useCurrentCompany } from "./useCurrent"

export const useCurrentCompanyIsSandbox = () => {
  const { currentCompany } = useCurrentCompany()
  return currentCompany?.companyType === "sandbox"
}
