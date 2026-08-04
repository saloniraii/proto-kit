/**
 * Explicitly allow any CSS variable as a property in an element's style attribute
 */
export interface CSSVariables {
  [key: `--${string}`]: string | number
}
