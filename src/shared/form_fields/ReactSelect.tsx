import React, { CSSProperties, ReactNode, KeyboardEvent, ChangeEvent } from "react"
import classNames from "classnames"
import Select, { FormatOptionLabelMeta, Props as SelectProps, StylesConfig } from "react-select"
import { AsyncProps as AsyncSelectProps } from "react-select/async"
import CreatableSelect from "react-select/creatable"
import { AsyncAdditionalProps } from "react-select/dist/declarations/src/useAsync"
import { CreatableAdditionalProps } from "react-select/dist/declarations/src/useCreatable"
import { useTranslation } from "src/i18n"
import { Option } from "./ReactSelect.const.types"
import { getStyles } from "./ReactSelect.helpers"
import { ReactSelectOptionWithTooltip } from "./ReactSelectOptionWithTooltip"
import { VirtualizedMenuList } from "./ReactSelectVirtualizedMenuList"

export type ReactSelectProps = Omit<
  SelectProps<any, any, any>,
  "formatOptionLabel" | "getOptionLabel" | "isOptionDisabled" | "onChange"
> &
  AsyncAdditionalProps<any, any> &
  CreatableAdditionalProps<any, any> & {
    asDropdown?: boolean
    autoSize?: boolean
    className?: string
    customComponents?: SelectProps<any, any, any>["components"]
    /**
     * Pass a component to replace the base `Select` from react-select. This is used
     * by `ReactSelectAsync` to pass `AsyncSelect` or `AsyncCreatableSelect`.
     */
    customSelectComponent?:
      | React.ComponentType<SelectProps>
      | React.ComponentType<AsyncSelectProps<any, boolean, any>>
    customStyles?: StylesConfig<any, false>
    error?: string
    /**
     * Formats option labels in the menu and control as React components
     *
     * NOTE: This type is provided by the library, but we're temporarily overriding it
     * for a smoother upgrade. This needs to go away when the component is rebuilt.
     */
    formatOptionLabel?: (option: any, meta: FormatOptionLabelMeta<any>) => ReactNode
    /**
     * Resolves option data to a string to be displayed as the label by components
     *
     * Note: Failure to resolve to a string type can interfere with filtering and screen reader support.
     *
     * NOTE: This type is provided by the library, but we're temporarily overriding it
     * for a smoother upgrade. This needs to go away when the component is rebuilt.
     */
    getOptionLabel?: (option: any) => string
    hideDropdownArrow?: boolean
    isCreatable?: boolean
    /**
     * Override the built-in logic to detect whether an option is disabled.
     *
     * NOTE: This type is provided by the library, but we're temporarily overriding it
     * for a smoother upgrade. This needs to go away when the component is rebuilt.
     */
    isOptionDisabled?: (option: any) => boolean
    menuAlignment?: "left" | "right"
    menuPortalTarget?: HTMLElement | null
    mode?: ViewMode
    name?: string
    nullOption?: Option
    nullable?: boolean
    onChange: (event: ChangeEvent<HTMLSelectElement>, option: any) => void
    optionClassName?: string
    portalStyles?: CSSProperties
    rightAlign?: boolean
    shouldScrollIntoView?: boolean
    showClassName?: string
    useMediumMenu?: boolean
    usePortal?: boolean
    useSmallMenu?: boolean
    useTooltipPortal?: boolean
    value?: any
  } & (WithVirtualizedList | WithoutVirtualizedList)

type WithVirtualizedList = {
  maxHeight: number
  optionHeight: number
  useVirtualizedList: true
}

type WithoutVirtualizedList = {
  maxHeight?: undefined
  optionHeight?: undefined
  useVirtualizedList?: false
}

/**
 * Wrapper for Select from react-select.
 *
 * Add `multi-select` class for proper multi-select styling.
 */
export const ReactSelect = ({
  asDropdown,
  autoSize = false,
  className,
  customComponents = {},
  customStyles,
  error,
  hideDropdownArrow = false,
  menuAlignment = "left",
  menuPlacement = "auto",
  menuPortalTarget: customMenuPortalTarget,
  mode = "edit",
  name,
  nullable,
  onChange,
  optionClassName,
  options,
  portalStyles,
  rightAlign,
  shouldScrollIntoView = true,
  showClassName,
  useMediumMenu = false,
  usePortal = false,
  useTooltipPortal = true,
  useSmallMenu = false,
  useVirtualizedList = false,
  captureMenuScroll = false,
  value,
  ...rest
}: ReactSelectProps) => {
  const { t: tCommon } = useTranslation("common")
  const nullOption = rest.nullOption || { label: `(${tCommon("None")})`, value: null }

  const styles = getStyles({
    usePortal,
    autoSize,
    menuAlignment,
    portalStyles,
    customStyles,
  })

  const menuPortalTarget =
    customMenuPortalTarget || (usePortal ? document.getElementById("portal") : undefined)

  return (
    <div
      className={classNames("react-select-container focus-within:outline-rounded", className, {
        hideDropwdownArrow: hideDropdownArrow,
        asDropdown,
        error,
        rightAlign,
      })}
      data-cy="react-select-container"
      data-selected={!!value}
    >
      {mode == "edit" ? (
        <SelectComponent
          {...rest}
          captureMenuScroll={captureMenuScroll}
          className="react-select"
          classNamePrefix="react-select"
          components={{
            ...(useVirtualizedList && {
              MenuList: (props) => (
                <VirtualizedMenuList
                  {...props}
                  maxHeight={props.selectProps.maxHeight}
                  optionHeight={props.selectProps.optionHeight}
                />
              ),
            }),
            Option: ReactSelectOptionWithTooltip(
              useSmallMenu,
              useMediumMenu,
              useTooltipPortal,
              useVirtualizedList,
              optionClassName,
            ),
            ...customComponents,
          }}
          menuPlacement={menuPlacement}
          menuPortalTarget={menuPortalTarget as HTMLElement | undefined}
          onChange={(selection) => {
            const value = Array.isArray(selection)
              ? selection.map((option) => option.value)
              : selection?.value
            onChange({ target: { name, value } }, selection)
          }}
          onKeyDown={(event: KeyboardEvent<HTMLElement>) => {
            shouldScrollIntoView &&
              event.target.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" })
          }}
          options={value && nullable ? [nullOption, ...options] : options}
          styles={styles}
          value={value}
        />
      ) : (
        <p className={classNames("react-select-show", showClassName)} style={{}}>
          {Array.isArray(value) ? value.map((option) => option.label) : value?.label}
        </p>
      )}
    </div>
  )
}

const SelectComponent = ({
  isCreatable,
  customSelectComponent: CustomComponent,
  ...props
}: ReactSelectProps) => {
  if (CustomComponent) return <CustomComponent {...props} />

  if (isCreatable) return <CreatableSelect {...props} />

  return <Select {...props} />
}
