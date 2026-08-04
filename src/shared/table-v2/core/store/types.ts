export type Selector<S, T> = (state: S) => T

export type EqualityFn<T> = (a: T, b: T) => boolean
