/**
 * Typography Component
 *
 * Implements Slack's type ramp with all variants from the Desktop Slack Kit.
 * Each variant matches the exact specifications: size, line height, and available weights.
 *
 * Source: https://www.figma.com/design/Kstn5T5UMZoHG9KH7WAlGP/Desktop---Slack-Kit?node-id=7564-44609
 */

import React from 'react';
import classNames from 'classnames';
import styles from './typography.module.css';

export type TypographyVariant =
  | 'headline' // 28px / leading-small - Black
  | 'title' // 22px / leading-small - Black
  | 'subtitle' // 18px / leading-small - Black, Bold, Regular
  | 'large-body' // 18px / leading-base - Black, Bold, Regular
  | 'body' // 15px / leading-base - Black, Bold, Regular
  | 'caption' // 13px / leading-small - Bold, Regular
  | 'micro'; // 12px / leading-small - Bold, Regular

export type TypographyWeight = 'regular' | 'bold' | 'black';

export type TypographyElement =
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'h5'
  | 'h6'
  | 'p'
  | 'span'
  | 'div'
  | 'label';

export interface TypographyProps {
  variant?: TypographyVariant;
  weight?: TypographyWeight;
  as?: TypographyElement;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

const variantClassMap: Record<TypographyVariant, string> = {
  headline: styles.headline,
  title: styles.title,
  subtitle: styles.subtitle,
  'large-body': styles.largeBody,
  body: styles.body,
  caption: styles.caption,
  micro: styles.micro,
};

const weightClassMap: Record<TypographyWeight, string> = {
  regular: styles.regular,
  bold: styles.bold,
  black: styles.black,
};

export function Typography({
  variant = 'body',
  weight = 'regular',
  as = 'p',
  className,
  style,
  children,
}: TypographyProps) {
  const Component = as;
  return (
    <Component
      className={classNames(
        styles.root,
        variantClassMap[variant],
        weightClassMap[weight],
        className,
      )}
      style={style}
      data-typography-variant={variant}
      data-typography-weight={weight}
    >
      {children}
    </Component>
  );
}

type ConvenienceProps = Omit<TypographyProps, 'variant' | 'weight'> & {
  weight?: TypographyWeight;
};

export function Headline({ children, className, style }: Omit<TypographyProps, 'variant' | 'weight'>) {
  return (
    <Typography variant="headline" weight="black" as="h1" className={className} style={style}>
      {children}
    </Typography>
  );
}

export function Title({ children, className, style }: Omit<TypographyProps, 'variant' | 'weight'>) {
  return (
    <Typography variant="title" weight="black" as="h2" className={className} style={style}>
      {children}
    </Typography>
  );
}

export function Subtitle({ weight = 'black', children, className, style }: ConvenienceProps) {
  return (
    <Typography variant="subtitle" weight={weight} as="h3" className={className} style={style}>
      {children}
    </Typography>
  );
}

export function LargeBody({ weight = 'regular', children, className, style }: ConvenienceProps) {
  return (
    <Typography variant="large-body" weight={weight} as="p" className={className} style={style}>
      {children}
    </Typography>
  );
}

export function Body({ weight = 'regular', children, className, style }: ConvenienceProps) {
  return (
    <Typography variant="body" weight={weight} as="p" className={className} style={style}>
      {children}
    </Typography>
  );
}

export function Caption({ weight = 'regular', children, className, style }: ConvenienceProps) {
  return (
    <Typography variant="caption" weight={weight} as="span" className={className} style={style}>
      {children}
    </Typography>
  );
}

export function Micro({ weight = 'regular', children, className, style }: ConvenienceProps) {
  return (
    <Typography variant="micro" weight={weight} as="span" className={className} style={style}>
      {children}
    </Typography>
  );
}
