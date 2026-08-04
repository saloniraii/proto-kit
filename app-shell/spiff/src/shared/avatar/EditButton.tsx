import React from "react"
import { useDispatch } from "react-redux"
import EditUserAvatarModal from "shared/avatar/EditUserAvatarModal"
import PencilCreateIcon from "shared/icons/basic/pencil-create.svg?react"
import { showModal } from "src/redux/modal/modalActions"
import classes from "./Avatar.module.scss"

type EditButtonProps = {
  imageSource?: string
  resource?: Object | null
}

export const EditButton = ({ imageSource, resource }: EditButtonProps) => {
  const dispatch = useDispatch()

  const onClick = () => {
    dispatch(showModal(EditUserAvatarModal, { user: resource, imageSource }))
  }

  return (
    <button className={classes.editBanner} onClick={onClick} type="button">
      <PencilCreateIcon color="grey050" size="small" />
    </button>
  )
}
