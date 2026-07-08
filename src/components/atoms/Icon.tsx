/*
 * Compatibility shim for admin/checkout components that were authored
 * against a hypothetical `atoms/Icon` module. The real primitive lives
 * in `src/vendor/tinyspeck-icons/Icon.tsx` — this file adapts its
 * signature (adds numeric `size`, adds a `color` prop) so callers
 * don't have to change.
 */
import type { CSSProperties } from 'react';
import { Icon as VendorIcon } from '../../vendor/tinyspeck-icons/Icon';
import type { IconName as VendorIconName } from '../../vendor/tinyspeck-icons/build/types';

export type IconName = VendorIconName;

interface IconProps {
  name: IconName;
  size?: number | string;
  color?: string;
  style?: CSSProperties;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  inline?: boolean;
}

export function Icon({ name, size, color, style, ...rest }: IconProps) {
  const mergedStyle: CSSProperties = {
    ...(color ? { color } : null),
    ...style,
  };
  // Vendor Icon types `size` as a string union, but the runtime just
  // interpolates it into `--s: ${size}px`, so numbers work fine.
  return (
    <VendorIcon
      name={name}
      size={size as never}
      style={mergedStyle}
      {...rest}
    />
  );
}
