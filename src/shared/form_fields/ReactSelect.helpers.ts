import { StylesConfig } from "react-select"
import { ReactSelectProps } from "./ReactSelect"

type StyleAttributes = Pick<
  ReactSelectProps,
  "usePortal" | "autoSize" | "menuAlignment" | "portalStyles" | "customStyles"
>

// The ReactSelect component doesn't allow you to add a class to the menu portal
// container. Because of this, we have to style the menu through their API (for now).
export const getStyles = ({
  usePortal,
  autoSize,
  menuAlignment,
  portalStyles = {},
  customStyles = {},
}: StyleAttributes): StylesConfig<any, false> => {
  return {
    ...(usePortal && {
      menuPortal: (provided) => ({ ...provided, zIndex: 999, ...portalStyles }),
    }),
    ...(menuAlignment === "right" && {
      menu: (provided) => ({ ...provided, right: 0 }),
    }),
    ...(autoSize && {
      input: (provided) => ({ ...provided, position: "absolute" }),
      singleValue: (provided) => ({
        ...provided,
        maxWidth: "auto",
        overflow: "visible",
        position: "relative",
        transform: "none",
      }),
    }),
    ...customStyles,
  }
}
