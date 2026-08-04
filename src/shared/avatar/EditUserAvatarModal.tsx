import React from "react"
import { useDispatch } from "react-redux"
import { ImageCropper } from "shared/image_cropper/ImageCropper"
import { StandardModal } from "shared/modals/StandardModal"
import { Uploader } from "shared/uploader"
import { User } from "types"
import { handleFailedUpload, handleOnComplete } from "./EditUserAvatarModal.helpers"

type EditUserAvatarModalProps = {
  imageSource: string
  user: User
}

const EditUserAvatarModal = ({ imageSource, user }: EditUserAvatarModalProps) => {
  const dispatch = useDispatch()

  return (
    <StandardModal
      className="edit-user-avatar-modal"
      colorTheme="dark"
      style={{ content: { padding: 0 } }}
    >
      <Uploader
        onComplete={() => handleOnComplete({ dispatch, user, imageSource })}
        onError={() => handleFailedUpload({ dispatch, user, imageSource })}
        request={{
          fileName: "attachment",
          url: "/api/v1/user_avatar",
          method: "POST",
          fields: { user_id: user?.id },
        }}
      >
        {({ onFiles, progress, complete }) => (
          <ImageCropper
            complete={complete}
            imageSource={imageSource}
            onFiles={onFiles}
            progress={progress}
          />
        )}
      </Uploader>
    </StandardModal>
  )
}

// eslint-disable-next-line import/no-default-export -- This component is lazy loaded.
export default EditUserAvatarModal
