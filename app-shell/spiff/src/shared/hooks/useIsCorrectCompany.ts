import { useCurrentCompany } from "shared/hooks"

export const useIsCorrectCompany = (companyId: ID) => {
  const { currentCompany } = useCurrentCompany()

  if (!companyId || !currentCompany) return { isCorrectCompany: true }

  return { isCorrectCompany: companyId === currentCompany.id }
}
