import React, { ReactNode, createContext, useContext } from "react"
import { CurrentCompany, CurrentUser } from "shared/queries.generated"

type AuthContextValue = {
  currentCompany: CurrentCompany
  currentUser: CurrentUser
}

const AuthContext = createContext<AuthContextValue | null>(null)

type AuthContextProviderProps = AuthContextValue & {
  children: ReactNode
}

export const AuthContextProvider = ({ children, ...props }: AuthContextProviderProps) => {
  return <AuthContext.Provider value={props}>{children}</AuthContext.Provider>
}

export const useAuthContext = () => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error("useAuthContext should be used within AuthContextProvider")
  }

  return context
}
