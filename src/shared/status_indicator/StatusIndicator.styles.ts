import { createUseStyles } from "react-jss"
import { grey500 } from "styles/variables"

export const useStatusIndicatorStyles = createUseStyles({
  root: {
    alignItems: "center",
    display: "inline-flex",

    "&:is(button, a)": {
      textDecoration: "underline",
      textUnderlineOffset: "0px",

      "&:hover": { textUnderlineOffset: "1px" },
      "&:active": { transform: "translateY(1px)" },
    },
  },

  indicator: {
    backgroundColor: `var(--bg, ${grey500})`,
    borderRadius: 9999,
    height: 9,
    width: 9,
    marginRight: 7,
  },

  text: {},
})
