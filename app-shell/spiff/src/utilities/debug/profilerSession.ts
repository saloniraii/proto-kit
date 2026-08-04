import moment from "moment"

/**
 * The profileSession can be used with both the Profiler component and
 * trackRenderCount helper to track component renders and commits. To set up a
 * profile session:
 *   1. Add the Profiler component wrapper or trackRenderCount helper to components
 *      as necessary
 *   2. Wrap code to be profiled with startProfilerSession and endProfilerSession
 *
 *
 * As an example, after adding the Profiler component and/ or trackRenderCount to
 * compompents within Designer, you could profile how components are rendered during
 * a save by wrapping the save code in a profile session:
 *
 * startProfilerSession()
 *
 * store.dispatch(updateCard(cardLocation, "saving", true))
 * ...
 * store.dispatch(removeCard(cardLocation, { indexOffset: 1 }))
 * store.dispatch(removeCardErrors(cardLocation))
 * ...
 * store.dispatch(updateCard(cardLocation, "saving", false))
 *
 * endProfilerSession()
 */

type ProfilerSession = {
  // profile data per component
  components: ComponentProfileData[]
  // total length of profile session
  sessionDuration: number
  // time that profile session began
  sessionStart: number
}

type ComponentProfileData = {
  // number of commits rendered downstream of profiled component
  commitCount?: number
  // component name
  id: string
  // number of times the profiled component was rendered
  renderCount: number
  // total time for all commits
  totalCommitDuration?: number
}

type ProfileId = ComponentProfileData["id"]

const profilerEnabled = import.meta.env.PUBLIC_USE_PROFILER === "true"

const profilerSession: ProfilerSession = {
  sessionStart: 0,
  sessionDuration: 0,
  components: [],
}

/**
 * Adding the profilerSession to the window object so that it is accessible to
 * Cypress and other tools
 */
declare global {
  interface Window {
    profilerSession: ProfilerSession
  }
}
window.profilerSession = profilerSession

/**
 * See https://reactjs.org/docs/profiler.html for docs on what each callback param is
 */
export const logCommit: React.ProfilerOnRenderCallback = (
  id,
  _phase,
  actualDuration,
  _baseDuration,
  _startTime,
  _commitTime,
  _interactions,
) => {
  const componentProfileData = getComponentProfileData(id)
  if (!componentProfileData) return

  const prevCommitCount = componentProfileData.commitCount || 0
  const prevCommitDuration = componentProfileData.totalCommitDuration || 0

  componentProfileData.commitCount = prevCommitCount + 1
  componentProfileData.totalCommitDuration = prevCommitDuration + actualDuration
}

export const startProfilerSession = () => {
  if (!profilerEnabled) return

  profilerSession.sessionStart = Date.now()
  profilerSession.sessionDuration = 0
  profilerSession.components = profilerSession.components.map(({ id }) =>
    initialComponentProfileData(id),
  )
}

export const endProfilerSession = () => {
  if (!profilerEnabled) return
  if (!profilerSession.sessionStart) return

  profilerSession.sessionDuration = Date.now() - profilerSession.sessionStart
  logProfilerSession()
}

export const trackRenderCount = (id: ProfileId) => {
  if (!profilerEnabled) return

  const componentProfileData = findOrInitializeComponentProfileData(id)
  updateComponentProfileData(id, "renderCount", (componentProfileData.renderCount += 1))
}

// private --------------------------------------------------------------------------

const initialComponentProfileData = (id: ProfileId) => ({
  id,
  renderCount: 0,
})

const findOrInitializeComponentProfileData = (id: ProfileId) => {
  let componentProfileData = getComponentProfileData(id)
  if (!componentProfileData) {
    componentProfileData = initialComponentProfileData(id)
    profilerSession.components.push(componentProfileData)
  }

  return componentProfileData
}

const getComponentProfileData = (id: ProfileId) =>
  profilerSession.components.find((componentProfileData) => componentProfileData.id === id)

/* eslint-disable no-console */
const logProfilerSession = () => {
  console.log("**** Profile Session ****")
  console.log("")
  console.log("Start:", moment(profilerSession.sessionStart).format("YYYY-MM-DD HH:mm:ss"))
  console.log("Duration:", profilerSession.sessionDuration)
  console.log("Data:")
  console.table(profilerSession.components)
}

const updateComponentProfileData = <K extends keyof ComponentProfileData>(
  id: ProfileId,
  key: K,
  value: ComponentProfileData[K],
) => {
  const componentProfileData = getComponentProfileData(id)
  if (!componentProfileData) return

  componentProfileData[key] = value
}
