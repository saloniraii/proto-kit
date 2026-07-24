import { useEffect, useRef } from "react"
import { formatDocumentTitle } from "./helpers"

/*
This is a helper for setting the current page's <title> element. Use
the component style `<DocumentTitle>Whatever</DocumentTitle>` in class
components or wherever you like. There's also a hook `useDocumentTitle`
if you prefer.
*/

type Props = {
  children: string | number | Array<string | number>
}

export const DocumentTitle = ({ children }: Props) => {
  useDocumentTitle(children)
  return null
}

export function useDocumentTitle(title: string | number | Array<string | number>, resourceId?: ID) {
  const prevTitle = useRef("Spiff")
  const formattedTitle = formatDocumentTitle(title)

  useEffect(() => {
    prevTitle.current = document.title

    // Set new page title
    document.title = formattedTitle

    return () => {
      document.title = prevTitle.current
    }
  }, [formattedTitle, resourceId])
}
