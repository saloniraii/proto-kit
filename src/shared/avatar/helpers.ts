import { CurrentUser } from "shared/queries.generated"
import { Team } from "types"
import { initializeString, stringToHash } from "utilities/stringUtilities"
import * as colors from "../../styles/variables"
import { AvatarProps, AvatarSize } from "./Avatar"
import { teamAvatars } from "./const"

export const hexToRGBA = (hex: string, opacity = 1) => {
  const r = `0x${hex[1]}${hex[2]}`
  const g = `0x${hex[3]}${hex[4]}`
  const b = `0x${hex[5]}${hex[6]}`

  return `rgba(${+r}, ${+g}, ${+b}, ${opacity})`
}

const TEAM_IMAGE_BANK = teamAvatars

export const COLOR_BANK = [
  colors.scuba600,
  colors.coral400,
  colors.bahamas500,
  colors.urchin400,
  colors.conch400,
  colors.sunrise400,
  colors.coral400,
]

export const TEAM_COLOR_BANK = [
  colors.bahamas500,
  colors.sunrise400,
  colors.coral400,
  colors.surf500,
]

export const userAvatarSettings = (
  user: Partial<Pick<CurrentUser, "id" | "name" | "avatarUrl">> | undefined,
) => {
  const userId = user?.id || "unknown"
  const initials = initializeString(user?.name || "")

  return {
    backgroundColor: hexToRGBA(COLOR_BANK[stringToHash(userId) % COLOR_BANK.length], 0.8),
    imageSource: user?.avatarUrl || undefined,
    initials: !user?.avatarUrl ? initials : "",
  }
}

export const teamAvatarSettings = (team: Pick<Team, "id" | "name">) => {
  const teamId = team?.id || "unknown"
  return {
    backgroundColor: TEAM_COLOR_BANK[stringToHash(teamId) % TEAM_COLOR_BANK.length],
    initials: initializeString(team?.name || "").slice(0, 2),
  }
}

export const teamToAvatarUrl = (team: Pick<Team, "id">) =>
  TEAM_IMAGE_BANK[stringToHash(team.id) % TEAM_IMAGE_BANK.length]

export const getFontSize = (size?: AvatarSize) => {
  switch (size) {
    case "xxxxsmall":
      return 5
    case "xxxsmall":
      return 10
    case "xxsmall":
      return 11
    case "xsmall":
      return 12
    case "small":
      return 13
    case "medium":
      return 20
    case "large":
      return 24
    case "xlarge":
      return 30
    case "xxlarge":
      return 36
    default:
      return 24
  }
}

export const sizeToPixels = (size?: AvatarSize) => {
  switch (size) {
    case "xxxxsmall":
      return 12
    case "xxxsmall":
      return 20
    case "xxsmall":
      return 24
    case "xsmall":
      return 32
    case "small":
      return 40
    case "medium":
      return 64
    case "large":
      return 80
    case "xlarge":
      return 96
    case "xxlarge":
      return 112
    default:
      return 80
  }
}

export const gradientOrange = "linear-gradient(180deg, #f99943 0%, #f94343 100%)"
export const gradientBlue = "linear-gradient(-30.92deg, #5CDEFB 9.42%, #B862EC 89.2%)"
export const nonGradientDarkGray = "linear-gradient(#4B5563, #4B5563)"
export const nonGradientWhite = "linear-gradient(#ffffff)"

export const getbackgroundImage = (borderColor: AvatarProps["borderColor"]) => {
  switch (borderColor) {
    case "blue":
      return gradientBlue
    case "orange":
      return gradientOrange
    case "darkGray":
      return nonGradientDarkGray
    case "white":
      return nonGradientWhite
    default:
      return undefined
  }
}

export const getAvatarStyles = (props: AvatarProps) => {
  const {
    backgroundColor,
    borderColor,
    borderWidth = 3, // Set to Avatar's default borderWidth (set with Avatar.defaultProps), but it doesn't matter if these numbers get out of sync
    hasBorder,
    hasSpacer,
    imageSource,
    size,
  } = props

  const sizeInPixels = sizeToPixels(size)
  const spacerDiscSize = hasSpacer ? sizeInPixels + 2 * borderWidth : sizeInPixels
  const borderDiscSize = hasBorder ? spacerDiscSize + 2 * borderWidth : spacerDiscSize
  const backgroundImage = getbackgroundImage(borderColor)

  const avatar = {
    backgroundImage,
    height: borderDiscSize,
    width: borderDiscSize,
    minWidth: borderDiscSize,
  }

  const borderSpacer = {
    background: hasSpacer ? "white" : "transparent",
    padding: hasSpacer ? borderWidth : 0,
    height: spacerDiscSize,
    width: spacerDiscSize,
    minWidth: spacerDiscSize,
  }

  const content = {
    backgroundColor,
    backgroundImage: `url(${imageSource})`,
    fontSize: getFontSize(size),
    height: sizeInPixels,
    width: sizeInPixels,
    minWidth: sizeInPixels,
  }

  return { avatar, borderSpacer, content }
}
