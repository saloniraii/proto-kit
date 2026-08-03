import { createUseStyles } from "react-jss"
import colors from "styles/sass_abstracts/colors.module.scss"

export const useSearchInputStyles = createUseStyles(
  {
    root: {
      borderRadius: 9999,
      display: "inline-block",
      overflow: "hidden",
      position: "relative",
      width: "fit-content",

      "--collapsed-width": "48px",
      "--collapsed-icon-bg": colors.grey200,

      "--expanded-width": "300px",
      "--expanded-icon-bg": colors.scuba500,

      "--offset": "4px",

      // Expanded state

      "&[data-expanded=false]": {
        "& $input": {
          paddingLeft: 0,
          paddingRight: 0,
          opacity: 0,
          width: "var(--collapsed-width)",
        },

        "& $clear": {
          display: "none",
        },
      },

      "&[data-expanded=true]": {
        "& $input": {
          paddingLeft: "calc(var(--collapsed-width) / 2)",
          paddingRight: "var(--collapsed-width)",
          opacity: 1,
          width: "var(--expanded-width)",
        },

        "& $clear": {
          display: "block",
        },

        "&:focus-within": {
          "& $icon": {
            backgroundColor: "var(--expanded-icon-bg)",
          },
        },
      },

      // Empty input
      "& $input:placeholder-shown ~ $clear": {
        cursor: "text",
        opacity: 0,
      },
    },

    input: {
      border: `1px solid ${colors.grey100}`,
      borderRadius: 9999,
      fontSize: 16,
      height: "var(--collapsed-width)",
      maxWidth: "100%",
      transition: "0.35s all ease-out",
      width: "var(--collapsed-width)",
    },

    icon: {
      backgroundColor: "var(--collapsed-icon-bg)",
      borderRadius: 9999,
      cursor: "pointer",
      height: "calc(var(--collapsed-width) - 2 * var(--offset))",
      position: "absolute",
      right: "var(--offset)",
      top: "var(--offset)",
      width: "calc(var(--collapsed-width) - 2 * var(--offset))",

      "& svg": {
        color: colors.white,
        left: "50%",
        position: "absolute",
        top: "50%",
        transform: "translate(-50%, -50%)",
        height: "calc(var(--collapsed-width) / 2 - var(--offset) * 1.5)",
        width: "calc(var(--collapsed-width) / 2 - var(--offset) * 1.5)",
      },
    },

    clear: {
      cursor: "pointer",
      opacity: 1,
      position: "absolute",
      right: "calc(var(--collapsed-width) + var(--offset) * 2)",
      top: "50%",
      transition: "opacity 50ms linear",
      transform: "translateY(-50%)",

      "& svg": {
        left: "50%",
        position: "absolute",
        top: "50%",
        transform: "translate(-50%, -50%)",
        width: "calc(var(--collapsed-width) / 4)",
      },
    },

    // Size variant

    small: {
      "--offset": "2px",
      "--collapsed-width": "32px",

      "& $input": {
        fontSize: 13,
      },
    },

    medium: {
      "--offset": "2px",
      "--collapsed-width": "36px",

      "& $input": {
        fontSize: 13,
      },
    },

    large: {},

    // Theme variant

    light: {},

    dark: {
      "--collapsed-icon-bg": colors.grey950,
      "--expanded-icon-bg": colors.grey950,

      "& $input": {
        backgroundColor: "#4c4c56",
        border: "none",
        color: colors.grey200,
        fontWeight: 500,

        "&::placeholder": {
          color: "#8b96a6",
        },
      },

      "& $icon": {
        "& svg": { color: colors.grey200 },
        "&:hover svg": { color: colors.grey050 },
      },
    },

    naked: {
      "--collapsed-icon-bg": "transparent",
      "--expanded-icon-bg": "transparent",

      "&, &[data-expanded=true]:focus-within": {
        "& $icon svg": {
          color: colors.grey500,
        },
      },

      "$dark, $dark[data-expanded=true]:focus-within": {
        "& $icon": {
          "& svg": { color: colors.grey050 },
          "&:hover svg": { color: colors.grey050 },
        },
      },
    },

    withClear: {
      "&[data-expanded=true] $input": {
        paddingRight: "calc(var(--collapsed-width) * 1.5)",
      },
    },

    hideIcon: {
      "& $input": {
        width: "100%",
      },

      "& $icon": {
        width: 0,
        "& svg": {
          display: "none",
        },
      },
    },

    withLeftIcon: {
      "&[data-expanded=true] $input": {
        paddingRight: "var(--collapsed-width)",
        paddingLeft: "var(--collapsed-width)",
      },

      "& $icon": {
        left: "var(--offset)",
        right: "auto",
      },

      "&$withClear": {
        "&[data-expanded=true] $input": {
          paddingRight: "var(--collapsed-width)",
        },
      },

      "& $clear": {
        right: "calc(var(--collapsed-width) / 2)",
      },
    },

    square: {
      borderRadius: 4,

      "& $input": {
        borderRadius: 4,
      },

      "&[data-expanded=false] $input": {
        borderRadius: "50%",
      },
    },
  },
  {
    name: "SearchInput",
  },
)
