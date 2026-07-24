import React from "react"
import { LoadingScreen } from "./components/LoadingScreen"

type Props = { children?: React.ReactNode }

export const PreApp = ({ children }: Props) => {
  const [ready, setReady] = React.useState(false)
  React.useEffect(() => {
    const t = setTimeout(() => setReady(true), 400)
    return () => clearTimeout(t)
  }, [])
  if (!ready) return <LoadingScreen />
  return <>{children}</>
}
