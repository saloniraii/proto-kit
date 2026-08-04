import { useAuthContext } from "shared/auth_context"
import { CurrentCompany, CurrentUser } from "../queries.generated"

export const useCurrentUser = (): { currentUser: CurrentUser } => {
  const { currentUser } = useAuthContext()

  return {
    currentUser,
  }
}

export const useCurrentCompany = (): {
  currentCompany: CurrentCompany
} => {
  const { currentCompany } = useAuthContext()

  return {
    currentCompany,
  }
}
