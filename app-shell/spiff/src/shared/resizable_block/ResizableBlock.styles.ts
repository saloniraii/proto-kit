import { createUseStyles } from "react-jss"

export const useStyles = createUseStyles({
  resizableBlock: {
    position: "relative",

    "&:hover $resizer": {
      opacity: 1,
    },
  },
  resizer: ({ direction, position, offset, resizerAlwaysVisible }: StyleArgs) => ({
    ...variants(offset)[position],
    display: "flex",
    opacity: resizerAlwaysVisible ? 1 : 0,
    padding: 4,
    position: "absolute",
    transition: resizerAlwaysVisible ? "none" : "opacity 0.2s",
    zIndex: 2, // This z-index is necessary when placing the handle above a formula card.

    "&:before": {
      backgroundColor: "rgba(0, 0, 0, 0.3)",
      borderRadius: 16,
      content: '""',
      display: "block",
      height: direction === "vertical" ? 3 : 32,
      margin: direction === "vertical" ? "0 auto" : "auto 0",
      width: direction === "vertical" ? 32 : 3,
    },
  }),
})

const variants = (offset = 0) => ({
  top: {
    top: offset,
    left: 0,
    width: "100%",
    cursor: "row-resize",
  },
  bottom: {
    bottom: offset,
    left: 0,
    width: "100%",
    cursor: "row-resize",
  },
  left: {
    top: 0,
    left: offset,
    height: "100%",
    cursor: "col-resize",
  },
  right: {
    top: 0,
    right: offset,
    height: "100%",
    cursor: "col-resize",
  },
})

type StyleArgs = {
  direction: "horizontal" | "vertical"
  offset?: number
  position: "top" | "bottom" | "left" | "right"
  resizerAlwaysVisible?: boolean
}
