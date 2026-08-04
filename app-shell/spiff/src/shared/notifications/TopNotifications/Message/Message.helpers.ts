import { NotificationType } from "../types"

export const getIconColor = (iconType: NotificationType = "info") =>
  ({
    error: "coral600" as const,
    info: "scuba500" as const,
    success: "bahamas600" as const,
  })[iconType]
