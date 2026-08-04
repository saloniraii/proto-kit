import React, { HTMLAttributes, ReactElement, Ref, forwardRef } from "react"
import classnames from "classnames"
import { ToggleSliderProps, ToggleSlider } from "shared/form_fields/ToggleSlider"
import { PaginationNavProps, PaginationNav } from "shared/pagination/PaginationNav"
import { Button } from "./Button"
import { EditButton } from "./EditButton"
import { ExportButton } from "./ExportButton"
import { IconButton } from "./IconButton"
import { Search } from "./Search"
import { Title } from "./Title"
import { UserFilter } from "./UserFilter"
import { FacetsPopover } from "./components/facets_popover"
import styles from "./Toolbar.module.scss"

export type ToolbarTheme = "primary" | "secondary"

type Child = Maybe<ReactElement<any> | string | false>

export type ToolbarProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  children?: Child | Child[]
  theme?: ToolbarTheme
}

const ToolbarWithRef = (
  { children, className, theme = "primary", ...props }: ToolbarProps,
  ref: Ref<HTMLDivElement>,
) => (
  <div
    className={classnames(styles.toolbar, styles[theme], className)}
    data-cy="toolbar"
    ref={ref}
    {...props}
  >
    {React.Children.map(children, (child) =>
      child && typeof child !== "string"
        ? React.cloneElement(child, { theme: child.props.theme || theme })
        : child,
    )}
  </div>
)

export const Toolbar = Object.assign(forwardRef(ToolbarWithRef), {
  Button,
  EditButton,
  ExportButton,
  FacetsPopover,
  IconButton,
  Pagination: (props: PaginationNavProps) => (
    <PaginationNav alwaysShow className={styles.paginationNav} short {...props} />
  ),
  Search,
  Separator: ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
    <div className={classnames(styles.separator, className)} {...props} />
  ),
  Title,
  Toggle: ({ autoSize, sliderTextClassName, width = 90, ...props }: ToggleSliderProps) => (
    <ToggleSlider
      checkedIcon={null}
      height={32}
      isSquared
      sliderTextClassName={classnames(styles.toggleSliderText, sliderTextClassName)}
      {...(autoSize ? { autoSize: true } : { width })}
      {...props}
    />
  ),
  UserFilter,
})
