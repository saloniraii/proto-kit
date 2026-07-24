/**
 * Returns true when called from a web worker.
 */
export const inWebWorker = () =>
  // @ts-expect-error
  // eslint-disable-next-line no-restricted-globals
  typeof WorkerGlobalScope !== "undefined" && self instanceof WorkerGlobalScope
