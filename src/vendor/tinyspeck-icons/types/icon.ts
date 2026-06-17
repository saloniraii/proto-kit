import type { IconName as IconAllName } from '../build/types'

export type Size = '16' | '18' | '20' | '24' | 'inherit'

export interface IconProps extends React.ComponentPropsWithoutRef<'svg'> {
  /** Useful when we need to use an icon within a sentence */
  inline?: boolean | undefined
  /**

  We forbid use of the `className` prop in order to avoid contamination of the source-of-truth. Please don't style icons directly (even in CSS). Use their parent selector to modify size, color, position, etc

  Check out our [migration guide](https://slack-github.com/slack/icons/blob/main/MIGRATION.md#styling) for tips on how to impact the styling of icons

  */
  className?: never
  size?: Size | undefined
  style?: React.CSSProperties | undefined
  title?: string | undefined
  name: IconAllName
}

export interface IconUseProps extends IconProps {
  /** Getter function that returns the target document for compatibility with child windows */
  getDocument?: (() => Document) | undefined
}
