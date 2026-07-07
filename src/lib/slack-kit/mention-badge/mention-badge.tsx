import { memo } from 'react';
import classNames from 'classnames';
import styles from './_common.mention-badge.module.css';

// Plain const objects + derived unions instead of TS `enum`: enums emit a
// runtime IIFE that `erasableSyntaxOnly` (tsconfig.app.json) forbids. The
// value/type dual-namespace is preserved, so `STYLES.themed` (value) and
// `style?: STYLES` (type) both keep working exactly as before.
export const STYLES = {
  transparent: 'transparent',
  black: 'black',
  red: 'red',
  white: 'white',
  blue: 'blue',
  minGray: 'min_gray',
  themed: 'themed',
  inverseThemed: 'inverse_themed',
  dimmed: 'dimmed',
} as const;
export type STYLES = (typeof STYLES)[keyof typeof STYLES];

export const SHAPES = {
  pill: 'pill',
  circle: 'circle',
  pillCompact: 'pill-compact',
  dot: 'dot',
} as const;
export type SHAPES = (typeof SHAPES)[keyof typeof SHAPES];

const shapeClassMap: Record<SHAPES, string> = {
  [SHAPES.pill]: styles.pill,
  [SHAPES.circle]: styles.circle,
  [SHAPES.pillCompact]: styles.pillCompact,
  [SHAPES.dot]: styles.pill,
};

const styleClassMap: Record<STYLES, string> = {
  [STYLES.transparent]: styles.transparent,
  [STYLES.black]: styles.black,
  [STYLES.red]: styles.red,
  [STYLES.white]: styles.white,
  [STYLES.blue]: styles.blue,
  [STYLES.minGray]: styles.minGray,
  [STYLES.themed]: styles.themed,
  [STYLES.inverseThemed]: styles.inverseThemed,
  [STYLES.dimmed]: styles.dimmed,
};

export interface MentionBadgeProps {
  className?: string;
  count: number;
  maxCount?: number;
  style?: STYLES;
  shape?: SHAPES;
  position?: 'top-right' | 'inline';
}

export const MentionBadge = memo(function MentionBadge({
  className,
  count,
  maxCount = 9,
  style = STYLES.themed,
  shape = SHAPES.circle,
  position = 'inline',
}: MentionBadgeProps) {
  if (!count || count < 0) return null;

  const countText = count > maxCount ? `${maxCount}+` : String(count);

  return (
    <span
      aria-hidden="true"
      className={classNames(
        styles.root,
        shapeClassMap[shape],
        styleClassMap[style],
        {
          [styles.max]: count > maxCount,
          [styles.topRight]: position === 'top-right',
        },
        className,
      )}
      data-qa="mention_badge"
    >
      {countText}
    </span>
  );
});
