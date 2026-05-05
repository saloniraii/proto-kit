/**
 * Typography Component
 *
 * Implements Slack's type ramp with all variants from the Desktop Slack Kit.
 * Each variant matches the exact specifications: size, line height, and available weights.
 *
 * Source: https://www.figma.com/design/Kstn5T5UMZoHG9KH7WAlGP/Desktop---Slack-Kit?node-id=7564-44609
 */

import React from 'react';

type TypographyVariant =
  | 'headline'    // 28px / 34px - Black
  | 'title'       // 22px / 30px - Black
  | 'subtitle'    // 18px / 24px - Black, Bold, Regular
  | 'large-body'  // 18px / 27px - Black, Bold, Regular
  | 'body'        // 15px / 22px - Black, Bold, Regular
  | 'caption'     // 13px / 18px - Bold, Regular
  | 'micro';      // 12px / 18px - Bold, Regular

type TypographyWeight = 'regular' | 'bold' | 'black';

type TypographyElement = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span' | 'div' | 'label';

interface TypographyProps {
  variant?: TypographyVariant;
  weight?: TypographyWeight;
  as?: TypographyElement;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

/**
 * Typography component that matches Slack's type ramp exactly.
 *
 * Usage:
 * ```tsx
 * <Typography variant="headline" weight="black">Workspace Title</Typography>
 * <Typography variant="body">Message text content</Typography>
 * <Typography variant="caption" weight="bold">Timestamp</Typography>
 * ```
 */
export function Typography({
  variant = 'body',
  weight = 'regular',
  as = 'p',
  className = '',
  style = {},
  children
}: TypographyProps) {
  const Component = as;

  const variantStyles = getVariantStyles(variant);
  const weightStyle = getWeightStyle(weight);

  const combinedStyle: React.CSSProperties = {
    fontFamily: 'var(--font-sans)',
    color: 'var(--content-primary)',
    margin: 0,
    padding: 0,
    ...variantStyles,
    ...weightStyle,
    ...style,
  };

  return (
    <Component
      className={className}
      style={combinedStyle}
      data-typography-variant={variant}
      data-typography-weight={weight}
    >
      {children}
    </Component>
  );
}

/**
 * Get the size and line-height styles for a given variant
 */
function getVariantStyles(variant: TypographyVariant): React.CSSProperties {
  const styles: Record<TypographyVariant, React.CSSProperties> = {
    headline: {
      fontSize: 'var(--text-headline)',
      lineHeight: 'var(--leading-headline)',
    },
    title: {
      fontSize: 'var(--text-title)',
      lineHeight: 'var(--leading-title)',
    },
    subtitle: {
      fontSize: 'var(--text-subtitle)',
      lineHeight: 'var(--leading-subtitle)',
    },
    'large-body': {
      fontSize: 'var(--text-large-body)',
      lineHeight: 'var(--leading-large-body)',
    },
    body: {
      fontSize: 'var(--text-base)',
      lineHeight: 'var(--leading-base)',
    },
    caption: {
      fontSize: 'var(--text-caption)',
      lineHeight: 'var(--leading-caption)',
    },
    micro: {
      fontSize: 'var(--text-micro)',
      lineHeight: 'var(--leading-micro)',
    },
  };

  return styles[variant];
}

/**
 * Get the font-weight style for a given weight
 */
function getWeightStyle(weight: TypographyWeight): React.CSSProperties {
  const styles: Record<TypographyWeight, React.CSSProperties> = {
    regular: {
      fontWeight: 'var(--weight-regular)',
    },
    bold: {
      fontWeight: 'var(--weight-bold)',
    },
    black: {
      fontWeight: 'var(--weight-black)',
    },
  };

  return styles[weight];
}

// Convenience components for common use cases

export function Headline({ children, className, style }: Omit<TypographyProps, 'variant' | 'weight'>) {
  return <Typography variant="headline" weight="black" as="h1" className={className} style={style}>{children}</Typography>;
}

export function Title({ children, className, style }: Omit<TypographyProps, 'variant' | 'weight'>) {
  return <Typography variant="title" weight="black" as="h2" className={className} style={style}>{children}</Typography>;
}

export function Subtitle({ weight = 'black', children, className, style }: Omit<TypographyProps, 'variant'>) {
  return <Typography variant="subtitle" weight={weight} as="h3" className={className} style={style}>{children}</Typography>;
}

export function LargeBody({ weight = 'regular', children, className, style }: Omit<TypographyProps, 'variant'>) {
  return <Typography variant="large-body" weight={weight} as="p" className={className} style={style}>{children}</Typography>;
}

export function Body({ weight = 'regular', children, className, style }: Omit<TypographyProps, 'variant'>) {
  return <Typography variant="body" weight={weight} as="p" className={className} style={style}>{children}</Typography>;
}

export function Caption({ weight = 'regular', children, className, style }: Omit<TypographyProps, 'variant'>) {
  return <Typography variant="caption" weight={weight} as="span" className={className} style={style}>{children}</Typography>;
}

export function Micro({ weight = 'regular', children, className, style }: Omit<TypographyProps, 'variant'>) {
  return <Typography variant="micro" weight={weight} as="span" className={className} style={style}>{children}</Typography>;
}
