import { TFunction } from "react-i18next"
import { DropdownItemProps } from "shared/dropdown_menu/DropdownItem"
import BoxIcon from "shared/icons/basic/box.svg?react"
import CircleMinusIcon from "shared/icons/basic/circle-minus.svg?react"
import CircleXIcon from "shared/icons/basic/circle-x.svg?react"
import CloneIcon from "shared/icons/basic/clone.svg?react"
import DownloadIcon from "shared/icons/basic/download.svg?react"
import PencilCreateIcon from "shared/icons/basic/pencil-create.svg?react"
import TrashIcon from "shared/icons/basic/trash.svg?react"
import FolderIcon from "shared/icons/file/folder.svg?react"
import RelationshipIcon from "shared/icons/various/relationship.svg?react"

export const getIconAndLabel = ({
  icon,
  label,
  t,
  tCommon,
  type,
}: DropdownItemProps & {
  t: TFunction<"shared", "dropdown_menu">
  tCommon: TFunction<"common">
}) => {
  switch (type) {
    case "archive": {
      return {
        icon: icon || BoxIcon,
        label: label || t("Archive"),
      }
    }
    case "clone":
      return {
        icon: icon || CloneIcon,
        label: label || t("Clone"),
      }
    case "close":
      return {
        icon: icon || CircleXIcon,
        label: label || t("Close"),
      }
    case "delete":
      return {
        icon: icon || TrashIcon,
        label: label || tCommon("Delete Permanently"),
      }
    case "download":
      return {
        icon: icon || DownloadIcon,
        label: label || t("Download"),
      }
    case "edit":
      return {
        icon: icon || PencilCreateIcon,
        label: label || tCommon("Edit"),
      }
    case "file":
      return {
        icon: icon || FolderIcon,
        label: label || tCommon("Edit"),
      }
    case "relationships":
      return {
        icon: icon || RelationshipIcon,
        label: label || t("Relationships"),
      }
    case "remove":
      return {
        icon: icon || CircleMinusIcon,
        label: label || tCommon("Delete Permanently"),
      }
    default:
      return {
        icon,
        label,
      }
  }
}
