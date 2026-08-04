export const getDirectionAndPosition = (position?: "top" | "bottom" | "left" | "right") => {
  switch (position) {
    case "top":
      return { direction: "vertical", position: "bottom" } as const
    case "bottom":
      return { direction: "vertical", position: "top" } as const
    case "left":
      return { direction: "horizontal", position: "right" } as const
    case "right":
      return { direction: "horizontal", position: "left" } as const
    default:
      return { direction: "vertical", position: "top" } as const
  }
}
