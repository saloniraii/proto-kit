import React from "react"
import { useDispatch } from "react-redux"
import { FileUploader, UploaderFileType } from "shared/file_uploader/FileUploader"
import { StandardModal } from "shared/modals/StandardModal"
import { hideModal } from "src/redux/modal/modalActions"

type FileUploaderModalProps = React.ComponentProps<typeof FileUploader>

export const FileUploaderModal = ({ onSuccess = () => {}, ...rest }: FileUploaderModalProps) => {
  const dispatch = useDispatch()

  return (
    <StandardModal>
      <FileUploader
        {...rest}
        onSuccess={(response: string, fileType?: UploaderFileType | undefined) => {
          onSuccess(response, fileType)
          dispatch(hideModal())
        }}
      />
    </StandardModal>
  )
}
