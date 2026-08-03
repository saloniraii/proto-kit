import React, { ComponentPropsWithoutRef, ReactNode, useState } from "react"
import classNames from "classnames"
import { FilesHandler } from "../types"
import styles from "./UploadField.module.scss"

type UploadFieldProps = {
  accept?: string
  children?: ReactNode
  containerProps?: any // TODO: Remove after flag is cleaned up, this is only here for compatibility
  multiple?: boolean
  onFiles: FilesHandler
  uploadProps?: any // TODO: Remove after flag is cleaned up, this is only here for compatibility
} & ComponentPropsWithoutRef<"div">

/**
 * Renders your custom UI inside a file drop zone with a hidden file input.
 *
 * Styling tips:
 * - Indicate when a file is hovering the field with the `[data-state="dragging"]` selector
 *
 * @example
 *
 * ```tsx
 * const MyUploader = () => {
 *   return (
 *     <Uploader>
 *       {(state) => (
 *         <UploadField className={styles.uploadField}>
 *           <p>Drop your file here to upload or</p>
 *           <Button type="button">click here to choose a file</Button>
 *         </UploadField>
 *       )}
 *     </Uploader>
 *   )
 * }
 * ```
 *
 * ```scss
 * .uploadField {
 *   &[data-state="dragging"] {
 *     outline: 3px dotted cyan;
 *   }
 * }
 * ```
 */
export const UploadField = ({
  accept,
  children,
  className,
  containerProps: _containerProps,
  id,
  onFiles,
  uploadProps: _uploadProps,
  multiple = false,
  ...rest
}: UploadFieldProps) => {
  const [input, setInput] = useState<HTMLInputElement | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const droppableRef = React.useRef(null)

  const handleFiles = (files: Blob[] | null) => files?.length && onFiles(files)

  const handleClick = (e: React.MouseEvent) => {
    if (e.target !== input) input?.click()
  }

  const handleDragEnter = () => setIsDragging(true)
  const handleDragLeave = () => setIsDragging(false)
  const handleDrop = (e: any) => {
    const { files } = e.dataTransfer
    handleFiles(files)
    setIsDragging(false)
  }

  const state = isDragging ? "dragging" : "idle"

  return (
    // Non-sighted users can interact directly with the file input, this is a convenience for sighted users only
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <div
      {...rest}
      className={classNames(className, styles.dropTarget)}
      data-state={state}
      onClick={handleClick}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      ref={droppableRef}
    >
      {children}
      <input
        accept={accept}
        className={styles.input}
        id={id}
        multiple={multiple}
        onChange={(e) => handleFiles(e.target.files ? Array.from(e.target.files) : [])}
        ref={setInput}
        tabIndex={-1}
        type="file"
      />
    </div>
  )
}
