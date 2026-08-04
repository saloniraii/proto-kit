import { MutableRefObject, Ref, RefCallback } from "react"

/**
 * Combine multiple refs into a single function that sets the value of each
 * child ref.
 *
 * @description Often a component will use `forwardRef` to expose an underlying
 * DOM element to the outside world, but the component will _also_ need its own
 * ref to that element for imperative code. React doesn't provide a way to pass
 * multiple refs to a single React Element, so this hook will compose all the
 * little refs into one BIG ref!
 *
 * @example
 *
 * const Input = React.forwardRef((props, forwardedRef) => {
 *   const innerRef = useRef<HTMLInputElement>()
 *   const combinedRefs = useCombineRefs<HTMLInputElement>(forwardedRef, innerRef)
 *
 *   const handleKeyDown = e => e.key === "Escape" && innerRef.current.value = ""
 *
 *   return (
 *     <Input {...props} onKeyDown={handleKeyDown} ref={combinedRefs} />
 *   )
 * })
 */
export const useCombineRefs = <T>(...refs: Ref<T>[]): RefCallback<T> => {
  return combineRefs(...refs)
}

export const combineRefs = <T>(...refs: Ref<T>[]): RefCallback<T> => {
  return function setRefs(node: T) {
    refs.forEach((ref) => {
      if (!ref) return
      if (typeof ref === "function") ref(node)
      if (typeof ref === "object") (ref as MutableRefObject<T>).current = node
    })
  }
}
