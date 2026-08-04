import { useEffect, useRef } from "react"

export const useDidMount = () => {
  const didMountRef = useRef(false)
  useEffect(() => {
    if (!didMountRef.current) didMountRef.current = true
  }, [])
  return didMountRef.current
}
