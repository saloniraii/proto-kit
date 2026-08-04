/**
 * Type inference from generic React component
 * https://github.com/DefinitelyTyped/DefinitelyTyped/issues/37087
 */
import React from "react"
import { CSSVariables } from "./css-variables"

declare module "react" {
  function memo<T extends React.ComponentType<any>>(
    c: T,
    areEqual?: (
      prev: Readonly<React.ComponentProps<T>>,
      next: Readonly<React.ComponentProps<T>>,
    ) => boolean,
  ): T

  // Redeclare forwardRef
  // https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/forward_and_create_ref/#option-2---redeclare-forwardref
  function forwardRef<T, P = {}>(
    render: (props: P, ref: React.Ref<T>) => React.ReactElement | null,
  ): (props: P & React.RefAttributes<T>) => React.ReactElement | null

  /** Explicitly allow any CSS variable as a property in an element's style attribute */
  interface CSSProperties extends CSSVariables {}
}
