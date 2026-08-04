import { Dispatch } from "redux"
import { DrawerName } from "enumerations/Drawers"
import { DRAWER_DIRECTION } from "shared/drawer_slider/const"
import { currentUserQuery } from "shared/queries"
import { showDrawer } from "src/redux/drawerSlider/drawerSliderActions"
import { hideModal, showModal } from "src/redux/modal/modalActions"
import { User } from "types"
import { client } from "utilities/apollo"
import EditUserAvatarModal from "./EditUserAvatarModal"

export const handleSuccessfulUpload = ({ dispatch }: { dispatch: Dispatch }) => {
  dispatch(hideModal())
  dispatch(
    showDrawer(DrawerName.TOP_NOTIFICATION, {
      containerClassName: "success",
      dismissible: true,
      drawerDirection: DRAWER_DIRECTION.TOP,
      drawerKey: "edit-user-avatar-modal",
      iconType: "success",
      message: "Image uploaded successfully!",
    }),
  )
}

export const handleFailedUpload = ({
  dispatch,
  imageSource,
  user,
}: {
  dispatch: Dispatch
  imageSource: string
  user: User
}) => {
  dispatch(hideModal())
  dispatch(
    showDrawer(DrawerName.TOP_NOTIFICATION, {
      action: () => drawerAction({ dispatch, imageSource, user }),
      actionMessage: "try again?",
      containerClassName: "error",
      dismissible: true,
      drawerDirection: DRAWER_DIRECTION.TOP,
      drawerKey: "edit-user-avatar-modal",
      iconType: "error",
      message: "There was an error updating your profile image,",
    }),
  )
}

export const drawerAction = ({
  dispatch,
  imageSource,
  user,
}: {
  dispatch: Dispatch
  imageSource: string
  user: User
}) => {
  dispatch(showModal(EditUserAvatarModal, { user, imageSource }))
}

export const handleOnComplete = ({
  dispatch,
  imageSource,
  user,
}: {
  dispatch: Dispatch
  imageSource: string
  user: User
}) => {
  client
    .query({
      fetchPolicy: "network-only",
      query: currentUserQuery,
    })
    .then(() => handleSuccessfulUpload({ dispatch }))
    .catch(() => handleFailedUpload({ dispatch, user, imageSource }))
}
