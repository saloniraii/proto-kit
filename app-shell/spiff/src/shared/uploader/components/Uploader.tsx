import React, { ReactNode, useCallback, useEffect } from "react"
import { useUpload } from "@zach.codes/use-upload/lib/react"
import { get } from "lodash"
import { useGetLatest } from "utilities/useGetLatest"
import { FilesHandler } from "../types"
import { createFormDataFromObj } from "./helpers"

type Response<TSuccess = {}> =
  | ({ success: true } & TSuccess)
  | { errors: Record<string, string[]>; success: false }

type UploaderProps<TSuccess = {}> = {
  children: (state: {
    complete: boolean
    /** Is a file currently uploading */
    loading: boolean
    /** Callback to fire when files have been selected */
    onFiles: FilesHandler
    /** The current upload progress */
    progress?: number | undefined
  }) => ReactNode
  /** Callback that fires when the upload is successful.  */
  onComplete: ({ response }: { response: Response<TSuccess> }) => void
  /** Callback that fires when there was an error while uploading the file */
  onError: (error: ProgressEvent<EventTarget>) => void
  /** Configuration for the upload request */
  request: {
    /** Additional fields to append to the request body */
    fields?: {}
    /** The name of the request body field that should hold the file */
    fileName: string
    headers?: {}
    method: "POST" | "PUT" | "GET"
    /** The endpoint to submit the file to */
    url: string
  }
}

/**
 * Component to handle file uploads to a Spiff endpoint.
 */
export const Uploader = <TSuccess extends object = {}>({
  children,
  onComplete,
  onError,
  request,
}: UploaderProps<TSuccess>) => {
  const getRequest = useGetLatest(request)

  const [upload, state] = useUpload(({ files }) => {
    const file = files[0]
    if (!file) return

    const { fields, fileName, ...request } = getRequest()

    // Construct form body with attached file and additional fields
    const body = createFormDataFromObj(fields)
    body.append(fileName, file)

    return {
      ...request,
      body,
    }
  })

  const getUpload = useGetLatest(upload)

  /**
   * Callback to fire when user selects a file
   */
  const handleFiles: FilesHandler = useCallback(
    (files) => {
      // @ts-ignore the `upload` function handles an array of blobs just fine, but it was intended
      // to use a native FileList directly from an input element. This ignore makes it more flexible.
      getUpload()({ files })
    },
    [getUpload],
  )

  const getState = useGetLatest(state)

  // onError
  const hasUploadError =
    state.error || get(state.xhr, "status", 0) >= 400 || "errors" in (state.data ?? {})
  const getOnError = useGetLatest(onError)
  useEffect(() => {
    if (hasUploadError) {
      getOnError()(getState().error!)
    }
  }, [getOnError, getState, hasUploadError])

  // onComplete
  const getOnComplete = useGetLatest(onComplete)
  const isDone = state.done
  useEffect(() => {
    const state = getState()
    if (isDone && state.data && !hasUploadError) {
      // Data is not configurable as a generic through the library, so configure this
      // to work with Spiff server response conventions
      const response = state.data as unknown as Response<TSuccess>
      getOnComplete()({ response, ...state })
    }
  }, [getOnComplete, getState, isDone, hasUploadError])

  return (
    <>
      {children({
        ...state,
        complete: !!state.done, // For backwards compatibility
        onFiles: handleFiles,
      })}
    </>
  )
}
