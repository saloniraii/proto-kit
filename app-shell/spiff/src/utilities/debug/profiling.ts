import { useEffect, useMemo, useRef } from "react"
import { debounce, sum } from "lodash"

/**
 * Wraps a function to console.log its total and average compute time.
 * @param fn Function to measure
 * @param customName Unique identifier used in reporting
 * @param logger Optional custom logger
 * @returns a function that wraps the original one and adds performance instrumentation and reporting
 *
 * @example
 * ```ts
 *  const fn = () => someLengthOperation()
 *  const instrumentedFn = measure(fn, "lengthy")
 *  instrumentedFn()
 *  instrumentedFn()
 *  instrumentedFn()
 *  // logs stats collected from all runs
 * ```
 */
export const measureFn = <T extends any[], R>(
  fn: (...args: T) => R,
  customName: string,
  logger?: (entries: number[]) => void,
) => {
  const name = customName ?? fn.name
  const log = logger ?? createLogger(name)
  const entries: number[] = []

  const cachedFn = measuredFunctionsCache[name]

  if (cachedFn) return cachedFn

  const instrumentedFn = (...args: T): R => {
    if (import.meta.env.DEV && supportsPerformance()) performance.mark(start(name))

    const returnValue = fn(...args)

    if (import.meta.env.DEV) {
      supportsPerformance() && performance.mark(end(name))
      const entry = supportsPerformance()
        ? performance.measure(name, start(name), end(name))
        : { duration: 0 }
      entries.push(entry.duration)
      log(entries)
    }

    return returnValue
  }

  measuredFunctionsCache[name] = instrumentedFn

  return instrumentedFn
}

/**
 * Wraps a hook to console.log its total and average compute time.
 * @param useHook The hook we want to measure
 * @param name Unique identifier used in reporting
 * @param logger Optional custom logger
 * @returns a hook that wraps the original one and adds performance instrumentation and reporting
 *
 * @example
 * ```
 *  const HelloWorld = () => {
 *    measureHook(useSomeQuery, "HelloWorld:useSomeQuery")(queryArgs)
 *    return <div>Hello, World!</div>
 *  }
 * ```
 */
export const measureHook = <T extends any[], R>(
  useHook: (...args: T) => R,
  name: string,
  logger?: (entries: number[]) => void,
) => {
  const cachedFn = measuredFunctionsCache[name]

  if (cachedFn) return cachedFn

  const useInstrumentedHook = function useInstrumentedHook(...args: T): R {
    const entriesRef = useRef<number[]>([])
    const log = useMemo(() => logger ?? createLogger(name), [])
    import.meta.env.DEV && supportsPerformance() && performance.mark(start(name))

    const returnValue = useHook(...args)

    if (import.meta.env.DEV) {
      supportsPerformance() && performance.mark(end(name))
      const entry = supportsPerformance()
        ? performance.measure(name, start(name), end(name))
        : { duration: 0 }
      entriesRef.current.push(entry.duration)
      log(entriesRef.current)
    }

    return returnValue
  }

  measuredFunctionsCache[name] = useInstrumentedHook

  return useInstrumentedHook
}

/**
 * Hook that console.logs total and average rendering time for the component it's embedded within.
 * @param name Onique identifier used in reporting
 * @param logger Optional custom logger
 *
 * @example
 * ```
 *  const HelloWorld = () => {
 *    useMeasure("HelloWorld")
 *    return <div>Hello, World!</div>
 *  }
 * ```
 */
export const useMeasureComponent = (name: string, logger?: (entries: number[]) => void) => {
  const entriesRef = useRef<number[]>([])
  const log = useMemo(() => logger ?? createLogger(name), [logger, name])
  import.meta.env.DEV && supportsPerformance() && performance.mark(start(name))
  useEffect(() => {
    // Question: When does this actually run? Is it measuring just this component, this component
    // and all of its descendants, or the the entire tree?
    if (import.meta.env.DEV) {
      supportsPerformance() && performance.mark(end(name))
      const entry = supportsPerformance()
        ? performance.measure(name, start(name), end(name))
        : { duration: 0 }
      entriesRef.current.push(entry.duration)
      log(entriesRef.current)
    }
  })
}

// Utils ---------------------

// Acts sort of like a useRef for non-stateful, wrapped functions
const measuredFunctionsCache: Record<string, (...args: any) => any> = {}

const mean = (numbers: number[]) => {
  const sum = numbers.reduce((sum, n) => sum + n, 0)
  return sum / numbers.length
}

const median = (numbers: number[]) => {
  const sorted = Array.from(numbers).sort((a, b) => a - b)
  const halfway = Math.floor(sorted.length / 2)

  if (sorted.length % 2 === 0) {
    return (sorted[halfway - 1] + sorted[halfway]) / 2
  }

  return sorted[halfway]
}

/**
 * Creates a logger scoped to `name` that reports runtime stats.
 * @param name Uniique identifier used in reporting
 * @returns A debounced log function that will report runtime stats after all runs are complete
 * @example
 * ```
 *  const log = createLogger("foo")
 *  log(0)
 *  log(100)
 *  log(90)
 *  // logs max, min, mean, etc. for collected numbers
 * ```
 */
const createLogger = (name: string) =>
  debounce((entries: number[]) => {
    if (import.meta.env.DEV) {
      const total = sum(entries)
      // eslint-disable-next-line no-console
      console.groupCollapsed(`${name}, total: ${total}`)
      // eslint-disable-next-line no-console
      console.table({
        runs: entries.length,
        mean: mean(entries),
        median: median(entries),
        min: Math.min(...entries),
        max: Math.max(...entries),
        total,
      })
      // eslint-disable-next-line no-console
      console.log({ entries })
      // eslint-disable-next-line no-console
      console.groupEnd()
    }
  }, 1000)

const start = (name: string) => `start:${name}`
const end = (name: string) => `end:${name}`

let isPerformanceSupported: null | boolean = null
const supportsPerformance = () => {
  if (isPerformanceSupported !== null) return isPerformanceSupported

  isPerformanceSupported = Boolean(window.performance && window.performance.mark)
  return isPerformanceSupported
}
