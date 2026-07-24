import scrollIntoView from "scroll-into-view"

type scrollToRefProps = {
  containerRef: React.MutableRefObject<any>
  selector: string
}

export const scrollToRef = ({ containerRef, selector }: scrollToRefProps) => {
  const containerEl = containerRef?.current
  const activeEl = containerEl?.querySelector(selector)

  if (!activeEl) return null

  scrollIntoView(activeEl)
}
