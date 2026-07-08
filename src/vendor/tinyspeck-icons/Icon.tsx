import * as React from 'react'

import { hash } from './build/hash'
import { icons } from './build/icon-components'
import type { IconProps } from './types/icon'
import './build/styles.css'

const IconComponent = React.forwardRef<SVGSVGElement, IconProps>(
  (
    {
      name,
      inline,
      size = 'inherit',
      style,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledby,
      ...rest
    },
    forwardedRef
  ) => {
    const IconComponent = React.useMemo(() => {
      if (icons[name]) {
        return icons[name]
      }
      return null
    }, [name])

    const styleAttributes = React.useMemo(
      () => ({
        ...style,
        ...(size !== 'inherit' && { '--s': `${size}px` }),
      }),
      [style, size]
    )

    // Construct attribute used to apply base styles to icon
    const data = React.useMemo(
      () => ({
        [`data-${hash}`]: true,
        'data-qa': name,
      }),
      [name]
    )

    const iconClassNames = React.useMemo(() => {
      return inline ? 'is-inline' : ''
    }, [inline])

    const haveAltText = React.useMemo(() => {
      return !!(ariaLabel || ariaLabelledby)
    }, [ariaLabel, ariaLabelledby])

    if (!IconComponent) {
      console.error(`Icon ${name} not found`)

      return null
    }

    return (
      <IconComponent
        ref={forwardedRef}
        {...data}
        aria-hidden={haveAltText ? undefined : 'true'}
        role={haveAltText ? 'img' : undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        {...rest}
        className={iconClassNames}
        style={styleAttributes}
      />
    )
  }
)

IconComponent.displayName = 'SvgIconPrimitive'

export const Icon = React.memo(IconComponent)

Icon.displayName = 'SvgIcon'
