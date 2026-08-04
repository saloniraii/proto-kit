import { inWebWorker } from "./inWebWorker"

/**
 * Wraps a function so that it can be overridden from a Web Worker.
 *
 * Use overrideForWebWorker to override the function.
 */
export const makeOverridableInWebWorker = <Fn extends (...args: any[]) => any>(
  fnName: string,
  fn: Fn,
): Fn => {
  if (inWebWorker()) {
    const callback = (...args: any[]) => {
      // @ts-expect-error
      const overriddenFn = globalThis[fnName]
      if (overriddenFn) {
        return overriddenFn(...args)
      }
      throw new Error(`Web Worker function ${fnName} not found`)
    }
    return callback as Fn
  }
  return fn
}

/**
 * Overrides a function that was wrapped with makeOverridableInWebWorker.
 */
export const overrideForWebWorker = (fnName: string, fn: Function) => {
  // @ts-expect-error
  globalThis[fnName] = fn
}
