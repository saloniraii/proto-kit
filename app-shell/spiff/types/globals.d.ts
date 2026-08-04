// Globally defined types (no need to import)

declare type ID = string
declare type Maybe<T> = T | null | undefined
declare type None<T extends {}> = { [K in keyof T]?: never }
declare type Optional<T, K extends keyof T> = Pick<Partial<T>, K> & DistributiveOmit<T, K>
declare type ViewMode = "show" | "edit"

// https://www.typescriptlang.org/docs/handbook/release-notes/typescript-2-8.html#distributive-conditional-types
declare type DistributiveOmit<T, K extends keyof any> = T extends any ? Omit<T, K> : never

declare type RecursivePartial<T> = {
  [P in keyof T]?: T[P] extends (infer U)[]
    ? RecursivePartial<U>[]
    : T[P] extends object
    ? RecursivePartial<T[P]>
    : T[P]
}

// Make property(s) of an existing type optional
type PartialBy<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>

// Make property(s) of an existing type optional while preserving discriminated unions
type DiscriminatedPartialBy<T, K extends keyof T> = DistributiveOmit<T, K> & Partial<Pick<T, K>>

// Make property(s) of an existing type required
// stackoverflow.com/questions/69327990/how-can-i-make-one-property-non-optional-in-a-typescript-type
type RequiredBy<T, K extends keyof T> = T & { [P in K]-?: Exclude<T[P], null> }

// Get the type of the elements of an array
// e.g. Unpacked<string[]> -> string
// https://stackoverflow.com/a/52331580
type Unpacked<T> = T extends (infer U)[] ? U : T

/** Either a single item of type T or an array of type T[]. */
type SingleOrArray<T> = T | T[]

declare module "fuzzysearch" {
  export default function fuzzysearch(str: string, searchTerm: string): string
}
