import { createUseStyles } from "react-jss"
import { grey500 } from "styles/variables"

const variants = {
  size: {
    small: {
      "--font-size": "12px",
      "--font-weight": 600,
      "--size": "8px",
      "--spacing": "5px",
    },
    medium: {
      "--size": "9px",
      "--spacing": "7px",
    },
  },
}

export const useDotIndicatorStyles = createUseStyles({
  root: {
    alignItems: "center",
    display: "inline-flex",

    "&:is(button, a)": {
      textDecoration: "underline",
      textUnderlineOffset: "0px",

      "&:hover": { textUnderlineOffset: "1px" },
      "&:active": { transform: "translateY(1px)" },
    },

    // Size variant

    '&[data-dotindicator~="size:small"]': variants.size.small,
    '&[data-dotindicator~="size:medium"]': variants.size.medium,
  },

  indicator: {
    backgroundColor: `var(--bg, ${grey500})`,
    borderRadius: 9999,
    height: "var(--size)",
    width: "var(--size)",
  },

  children: {
    fontSize: "var(--font-size)",
    fontWeight: "var(--font-weight)",
    marginLeft: "var(--spacing)",
  },
})
