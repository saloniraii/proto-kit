import React from "react"
import classnames from "classnames"
import { useStyles } from "./ResizableBlock.styles"
import { useResizable } from "./useResizable"

type BaseProps = {
  children: React.ReactElement<any>
  className?: string
  disabled?: boolean
  id?: string
  initialSize?: number | string
  maxSize?: number | string
  minSize?: number | string
  /** The handle offset. Negative numbers will move the handle outside the element. */
  offset?: number
  resizerAlwaysVisible?: boolean
  style?: React.CSSProperties
}
type HorizontalProps = BaseProps & {
  /** Resize along the horizontal axis */
  direction: "horizontal"
  /** The handle placement, "right" is the default */
  position?: "left" | "right"
}
type VerticalProps = BaseProps & {
  /** Resize along the vertical axis */
  direction: "vertical"
  /** The handle placement, "bottom" is the default */
  position?: "top" | "bottom"
}

type ResizableBlockProps = HorizontalProps | VerticalProps

/**
 * Use to allow the user to resize an element with a handle.
 * When resized the value is stored in localStorage.
 */
export const ResizableBlock = ({
  children,
  className,
  direction,
  disabled,
  position,
  offset,
  id,
  initialSize,
  maxSize,
  minSize,
  resizerAlwaysVisible = false,
  style,
}: ResizableBlockProps) => {
  position = position || (direction === "vertical" ? "bottom" : "right")

  const [size, eventHandler, ref] = useResizable(id, direction, position)
  const classes = useStyles({ direction, position, offset, resizerAlwaysVisible })

  if (disabled) return children

  const child = React.Children.only(children)

  const defaultStyles = {
    transition: "height 0.2s ease-out",
  }

  const overwriteStyle =
    direction === "vertical"
      ? {
          height: size || initialSize,
          maxHeight: maxSize,
          minHeight: minSize,
        }
      : {
          width: size || initialSize,
          maxWidth: maxSize,
          minWidth: minSize,
        }

  return (
    <div className={classnames(className, classes.resizableBlock)} ref={ref} style={style}>
      {React.cloneElement(child, {
        style: {
          ...defaultStyles,
          ...child.props.style,
          ...overwriteStyle,
        },
      })}
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
      <div aria-hidden="true" className={classes.resizer} onMouseDown={eventHandler} />
    </div>
  )
}
