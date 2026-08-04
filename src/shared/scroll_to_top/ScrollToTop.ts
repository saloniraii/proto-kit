import { useLocation } from "react-router-dom"
import { useUpdateEffect } from "shared/hooks"

export const ScrollToTop = ({ children }: { children: JSX.Element }) => {
  const { pathname } = useLocation()

  useUpdateEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return children
}
