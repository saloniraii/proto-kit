import React, { ChangeEvent, useCallback, useRef } from "react"
import { QueryTuple, OperationVariables, LazyQueryHookOptions } from "@apollo/client"
import AsyncSelect from "react-select/async"
import AsyncCreatableSelect from "react-select/async-creatable"
import { ReactSelectProps, ReactSelect } from "shared/form_fields/ReactSelect"

/*
 * This is a wrapper for the ReactSelect that adds the needed fields
 * to use the built-in async functionality from `react-select`.
 * asyncCallback: a callback function that returns an array of items for options.
 * asyncQuery: the query document to be called to fetch items. This should have a $searchTerm
 * param and a byFuzzyName or byFuzzySearch property.
 * onChange is not used in this component but required for ReactSelect
 */

type LazyQueryHook = (opts?: LazyQueryHookOptions) => QueryTuple<any, OperationVariables>

type ReactSelectAsyncProps<TQueryHook extends LazyQueryHook> = ReactSelectProps & {
  asyncCallback: (result: ReturnType<TQueryHook>[1]["data"]) => any[]
  // TODO: Tie this to the hook generic
  asyncQueryVariables?: Record<string, any>
  lazyQueryHook: TQueryHook
  onChange: (event: ChangeEvent<HTMLSelectElement>, option: any) => void
}

export const ReactSelectAsync = <T extends LazyQueryHook>({
  asyncCallback,
  asyncQueryVariables = {},
  isCreatable,
  lazyQueryHook,
  ...otherProps
}: ReactSelectAsyncProps<T>) => {
  const load = useLazyQueryAsPromise(lazyQueryHook)

  const customSelectComponent = isCreatable ? AsyncCreatableSelect : AsyncSelect
  const loadOptions = async (searchTerm: string) => {
    const data = await load({ variables: { searchTerm, ...asyncQueryVariables } })
    return asyncCallback(data)
  }

  return (
    <ReactSelect
      {...otherProps}
      customSelectComponent={customSelectComponent}
      loadOptions={loadOptions}
    />
  )
}

// --

/**
 * Wraps a lazy query in a promise
 *
 * @example
 * ```tsx
 * const load = useLazyQueryAsPromise(useSomeGeneratedLazyQuery)
 * const data = await load()
 * ```
 *
 * @todo Apollo client 3.5 returns a promise from a lazy query by default. We can remove this hook
 * when we upgrade!
 */
const useLazyQueryAsPromise = (useLazyQuery: LazyQueryHook) => {
  // Makes the promise's resolver and rejecter available outside of the promise's scope
  const resolveRef = useRef<(value: unknown) => void>()
  const rejectRef = useRef<(reason: any) => void>()

  // Link query callbacks to the promise
  const [fetchData] = useLazyQuery({
    onCompleted: (data) => {
      resolveRef.current?.(data)
    },
    onError: (error) => {
      rejectRef.current?.(error)
    },
  })

  // Return a lazy query fetcher that itself returns a promise that resolves when the query is complete
  const fetchDataPromise = useCallback(
    (opts?: LazyQueryHookOptions) => {
      return new Promise((resolve, reject) => {
        resolveRef.current = resolve
        rejectRef.current = reject

        fetchData(opts)
      })
    },
    [fetchData],
  )

  return fetchDataPromise
}
