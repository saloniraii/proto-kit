import "react-i18next"

declare module "react-i18next" {
  interface CustomTypeOptions {
    defaultNS: "common"
    /**
     * FIXME:
     * Use loose typing instead of: `resources: typeof english`.
     * Strict typing was causing TypeScript to generate millions of template literal type combinations,
     * crashing tsc.
     */
    resources: { [key: string]: any }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  export type TFunction<N extends string = "common", TKPrefix = undefined> = ((
    key: string | string[],
    options?: any,
  ) => string) &
    ((key: string | string[], defaultValue?: string, options?: any) => string)
}
