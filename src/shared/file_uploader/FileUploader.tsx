import React, { useState, useRef } from "react"
import classNames from "classnames"
import { omitBy, isUndefined } from "lodash"
import { Button } from "design_system/Button"
import OrangeLoader from "images/OrangeLoader.svg?react"
import { useCurrentUser } from "shared/hooks"
import FileXlsIcon from "shared/icons/file/file-xls.svg?react"
import { Uploader, UploadField } from "shared/uploader"
import { useTranslation } from "src/i18n"
import { updateProgressBar } from "utilities/progressBarTimer"

export type UploaderFileType = "xlsx" | "csv" | "image"

// this library does not have type so setting as 'any' until it can be upgraded

interface BaseProps {
  acceptedFileTypes: string
  className?: string
  fileIcon?: JSX.Element
  instructions: string
  onSuccess: (response: any, fileType?: UploaderFileType) => void
  requestUrl: string
  returnFullResponse?: boolean
  title?: string | JSX.Element
  uploadFields?: Record<string, any>
}

interface IdResponse extends BaseProps {
  onSuccess: (response: string, fileType?: UploaderFileType) => void
  returnFullResponse?: false
}

interface FullResponse extends BaseProps {
  onSuccess: (response: any, fileType?: UploaderFileType) => void
  returnFullResponse?: true
}

type FileUploaderProps = IdResponse | FullResponse

export const FileUploader = ({
  acceptedFileTypes = ".xlsx",
  className,
  fileIcon = <FileXlsIcon color="grey500" size="x-large" />,
  instructions,
  onSuccess = () => {},
  returnFullResponse = false,
  requestUrl,
  title,
  uploadFields,
}: FileUploaderProps) => {
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState()
  const [uploading, setUploading] = useState(false)
  // the component does not re-render after the onFile for us to be able to use useState
  const fileType = useRef<UploaderFileType>()
  const { t } = useTranslation("shared", { keyPrefix: "FileUploader" })

  const { currentUser } = useCurrentUser()

  const setResult = (response: any) => {
    const { error, upload_id: uploadId, success = true } = response
    if (success) {
      onSuccess(returnFullResponse ? response : uploadId, fileType.current)
    } else {
      setError(error)
      setDragging(false)
      setUploading(false)
    }
  }

  return (
    <div className={classNames(className, "file-uploader")} data-cy="file-uploader">
      {title && <div className="file-uploader-title">{title ?? t("Upload your file")}</div>}
      <Uploader
        onComplete={({ response }) => setResult(response)}
        onError={() => setResult({ error: t("Something went wrong."), success: false })}
        request={{
          fileName: "attachment",
          url: requestUrl,
          method: "POST",
          fields: { ...omitBy(uploadFields, isUndefined), company_id: currentUser?.company.id },
        }}
      >
        {({ onFiles, progress }) => {
          return (
            <div>
              <UploadField
                accept={acceptedFileTypes}
                className="file-uploader-drop-area focus-within:outline-rounded"
                containerProps={{
                  className: `file-uploader-drop-area focus-within:outline-rounded ${
                    dragging ? "dragging" : ""
                  }`,
                  onDragEnter: () => setDragging(true),
                  onDragLeave: () => setDragging(false),
                }}
                onFiles={(files) => {
                  setDragging(false)
                  setUploading(true)
                  onFiles(files)
                  const firstType = files[0].type
                  if (
                    firstType ===
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                  ) {
                    fileType.current = "xlsx"
                  } else if (firstType === "text/csv") {
                    fileType.current = "csv"
                  } else if (firstType.includes("image")) {
                    fileType.current = "image"
                  }
                }}
                uploadProps={{ accept: acceptedFileTypes }}
              >
                <div className="file-uploader-icons">{uploading ? <OrangeLoader /> : fileIcon}</div>
                <div className="file-uploader-drop-area-text">
                  {uploading
                    ? t("Uploading...")
                    : instructions ?? t("Click to browse or drag and drop your file")}
                </div>
                {error ? <div className="file-uploader-drop-area-text error">{error}</div> : null}
                {!uploading && (
                  <Button className="browse" size="large">
                    {t("Browse your computer")}
                  </Button>
                )}
              </UploadField>
              {progress ? updateProgressBar(progress) : null}
            </div>
          )
        }}
      </Uploader>
    </div>
  )
}
