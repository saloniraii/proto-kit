import React from "react"
import { TaskerSingle } from "o11y/interfaces"

type O11yContentLoadParameters = {
  tasker?: TaskerSingle
}

/**
 * Empty Component that on first initialization will call done on the provided tasker.
 * This is used to identify when specific <Suspense> sections have resolved. See usage in
 * InApp.tsx
 * @param tasker
 * @returns
 */
export const O11yContentLoad = ({ tasker }: O11yContentLoadParameters) => {
  if (tasker?.isBusy) {
    tasker.done()
  }
  return <></>
}
