import React, { Profiler as ReactProfiler } from "react"
import { logCommit, trackRenderCount } from "utilities/debug/profilerSession"

/**
 * This component tracks the render commits of the component tree that it
 * wraps during a profile session (see profilerSession.ts).
 *
 * react-addons-perf previously provided these metrics, but it doesn't
 * work with React 16+. The Profiler component was created in its place,
 * but it's limited in what it tracks. Commits for all descendant
 * components are captured, which can make it hard to measure how often
 * an individual component is rendering.
 *
 * According to the React Docs, a "commit" takes place when the DOM needs to be
 * updated following reconciliation. Through some manual testing, it appears that
 * a commit is closer to a render, as renders that don't affect the DOM trigger
 * the onRender callback.
 *
 * The render count of the wrapped component is also tracked for convenience.
 */

type ProfilerProps = {
  children: JSX.Element
  id: string
}

export const Profiler = ({ id, children }: ProfilerProps) => {
  const adjustedId = `${id}--Profiler`

  const profilerEnabled = import.meta.env.PUBLIC_USE_PROFILER === "true"
  if (!profilerEnabled) return children

  // Note: This tracks the number of times this wrapper Profiler component renders,
  // not the component that it wraps. To avoid confusion, "--Profiler" is appended
  // to the id to distinguish it from a direct render count of the child component
  trackRenderCount(adjustedId)

  return (
    <ReactProfiler id={adjustedId} onRender={logCommit}>
      {children}
    </ReactProfiler>
  )
}
