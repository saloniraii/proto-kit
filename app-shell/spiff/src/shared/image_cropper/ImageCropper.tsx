import React, { ChangeEvent, useEffect, useRef, useState } from "react"
import AvatarEditor from "react-avatar-editor"
import { BeatLoader } from "react-spinners"
import { Button } from "design_system/Button"
import ArrowsHvIcon from "shared/icons/arrows/arrows-hv.svg?react"
import { useTranslation } from "src/i18n"
import { imgURLToBlob } from "utilities/imgURLToBlob"
import styles from "./ImageCropper.module.scss"

type ImageCropperProps = {
  complete: boolean
  imageSource: string
  onFiles: (files: Blob[]) => void
  progress?: number
}

export const ImageCropper = ({ complete, imageSource, onFiles, progress }: ImageCropperProps) => {
  const editorRef = useRef<AvatarEditor>(null)

  const { t } = useTranslation("shared", { keyPrefix: "image_cropper" })
  const { t: tCommon } = useTranslation("common")

  const [scale, setScale] = useState(1)
  const [image, setImage] = useState<File | string>(imageSource)

  useEffect(() => {
    if (image !== imageSource && imageSource != null) {
      setImage(imageSource)
    }
  }, [image, imageSource])

  const handleChangePhoto = () => {
    document.getElementById("photo-picker-input")?.click()
  }

  const handleNewImage = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files?.length) {
      setImage(event.target.files[0])
    }
  }

  const handleScale = (event: ChangeEvent<HTMLInputElement>) => {
    const scale = parseFloat(event.target.value)
    setScale(scale)
  }

  const handleSubmitPhoto = () => {
    const dataUrl = editorRef.current?.getImageScaledToCanvas().toDataURL()
    if (dataUrl) {
      const blob = imgURLToBlob(dataUrl)
      onFiles([blob])
    }
  }

  const isLoading = progress && !complete

  return (
    <div className={styles.cropperScaleContainer}>
      <div className={styles.purpleSquare} />
      <div className={styles.coralSquare}>
        <div className={styles.bahamaCircle} />
      </div>
      {isLoading && (
        <div className={styles.loadingContainer}>
          <div className={styles.cropperOverlay}>
            <BeatLoader color="#FFFFFF" loading={isLoading} />
          </div>
        </div>
      )}
      <div className={styles.editorContainer}>
        <AvatarEditor
          border={20}
          borderRadius={250}
          color={[84, 92, 255, 0.7]}
          crossOrigin="anonymous"
          height={250}
          image={image}
          ref={editorRef}
          scale={scale}
          width={250}
        />
      </div>
      <div className={styles.sliderDragContainer}>
        <div className={styles.avatarZoomScale}>
          <span>-</span>
          <input
            className={styles.scaleSlider}
            defaultValue="1"
            max="2"
            min="1"
            name="scale"
            onChange={handleScale}
            step="0.01"
            type="range"
          />
          <span>+</span>
        </div>
        <span className={styles.dragContainer}>
          <ArrowsHvIcon className={styles.icon} color="grey050" size="medium" />{" "}
          {t("Drag to reposition")}
        </span>
      </div>
      <div className={styles.uploadChangeProfileContainer}>
        <Button
          className={styles.changePhotoButton}
          onClick={handleChangePhoto}
          size="large"
          theme="spiffDark"
        >
          {t("Change Photo")}
        </Button>
        <Button
          className={styles.submitCropButton}
          onClick={handleSubmitPhoto}
          size="large"
          theme="spiffDark"
        >
          {tCommon("Save")}
        </Button>
        <input
          accept="image/png, image/jpeg, image/jpg, image/gif"
          className={styles.photoPickerInput}
          id="photo-picker-input"
          onChange={handleNewImage}
          type="file"
        />
      </div>
    </div>
  )
}
