import React, {
  Context,
  createContext,
  createRef,
  Dispatch,
  KeyboardEvent,
  ReactNode,
  RefObject,
  SetStateAction,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import { clamp } from "lodash"
import scrollIntoView from "scroll-into-view-if-needed"
import { useEnsureElement } from "shared/hooks/useEnsureElement"

/**
 * This collection of hooks manages a list of items that can be selected with the keyboard.
 * Heavily inspired and borrows a lot from Reach UI's descendants package, which is alpha
 * and currently unstable. For more details check out their docs. They do a great job outlining
 * the tradeoffs of different approaches. https://github.com/reach/reach-ui/tree/develop/packages/descendants
 *
 * One of the main tradeoff this module seeks to avoid is forcing the programmer to provide
 * an array of options. An array means the hooks always know the full list of possible items,
 * but it doesn't adapt well to complex data structures.
 *
 * A registration-based approach means each item adds or removes itself from an array held
 * in context, so the consumer can live in component land and compose their descendants
 * any way they like
 *
 * Key concepts:
 *
 * Whichever component consumes these hooks creates its own Context with `createListBoxContext`.
 * This allows us to have multiple ListBoxes on a page and theoretically even nest them. This
 * context is then passed as a prop to a <ListBoxProvider /> which wraps all of the item
 * descendants.
 *
 * ListBox item descendants can be at any level in the Provider's DOM hierarchy. They must
 * call `useListBoxItem` and pass in the created Context. Items register themselves as stops
 * when they mount, and unregister when they unmount. This lets us dynamically alter the list
 * of items at any point, and the Provider will always know how many desecendants it has and
 * in what order.
 *
 * Keyboard interactions are provided by `useListBoxKeyDown`. This handler can be attached to
 * a parent element or to each item individually.
 *
 * There's also a `useRovingFocus` helper to move focus to an item.
 *
 * TabIndex management and any other props, classNames, etc., that you want to put on items
 * based on their selection state should be managed by the consumer components, not this library.
 */

/**
 * Create context for this particular ListBox. By passing a particular context around
 * we can support nested ListBoxes.
 * @param {string} name A unique identifier for this context
 * @param {object} initialState
 */

type ListBoxContextType = {
  activeIndex: number
  filter?: (item: ListBoxItem) => Boolean
  filteredItems: ListBoxItem[]
  items: ListBoxItem[]
  listRef: RefObject<HTMLElement>
  register: (element: HTMLElement, index?: number) => void
  roving: boolean
  setActiveElement: (element: HTMLElement) => void
  setActiveIndex: Dispatch<SetStateAction<number>>
  unregister: (element: HTMLElement) => void
  wrap: boolean
}

export type ListBoxItem = {
  element: HTMLElement & { disabled: boolean }
}

type ListBoxProviderProps = {
  children?: ReactNode
  context: Context<ListBoxContextType>
  filter?: (item: ListBoxItem) => Boolean
  getInitial?: (item: ListBoxItem) => Boolean
  roving?: boolean
  shuffleKey?: any
  wrap?: boolean
}

export const createListBoxContext = (name: string, initialState = {}) => {
  const context = createContext<ListBoxContextType>({
    activeIndex: 0,
    setActiveIndex: () => {},
    filteredItems: [],
    items: [],
    listRef: createRef<HTMLElement>(),
    register: (_element) => {},
    setActiveElement: (_element) => {},
    roving: true,
    unregister: () => {},
    wrap: false,
    ...initialState,
  })
  context.displayName = name
  return context
}

// -------------------------------------------------------------

export const ListBoxProvider = ({
  children,
  context: Ctx,
  filter,
  getInitial,
  roving = true,
  shuffleKey,
  wrap = false,
}: ListBoxProviderProps) => {
  const [activeIndex, setActiveIndex] = useState(0)
  const [items, setItems] = useState<ListBoxItem[]>([])
  const filteredItems = useMemo(() => (filter ? items.filter(filter) : items), [filter, items])
  const listRef = useRef<HTMLElement>(null)

  // Keep a key in state that allows us to force a re-render of leaf components
  const [forceUpdateKey, setForceUpdateKey] = useState({})
  const forceUpdate = useCallback(() => setForceUpdateKey(Object.create(null)), [])

  // ListBox Items register themselves with this function
  const register = useCallback((element) => {
    if (!element) return

    setItems((items) => {
      // If item is already registered do nothing
      if (items.find((item) => item.element === element)) return items

      // If the list is empty put this one in first
      if (items.length === 0) {
        return [{ element }]
      }

      // Else, find the correct spot in DOM order. This ensures that no matter when an item
      // registers, they will always be in the order we see in the DOM.
      // This has a lot of room for optimization. Could check beginning and end of list first,
      // then do a binary search. Currently it's O(n).
      // compareDocumentPosition is a really weird API, but it's a perfect fit for what we're
      // doing here.
      const index = items.findIndex((item) => {
        return Boolean(
          item.element.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_PRECEDING,
        )
      })

      if (index === -1) {
        // If we didn't find a good spot for it, stick this item at the end
        return items.concat({ element })
      }

      // Insert it at the correct index
      return [...items.slice(0, index), { element }, ...items.slice(index)]
    })
  }, [])

  // When a ListBox Item unmounts it will remove itself from state with this function
  const unregister = useCallback((element) => {
    setItems((items) => items.filter((item) => item.element !== element))
  }, [])

  // Sets the activeIndex by taking an element and finding it's location
  const setActiveElement = useCallback(
    (element: HTMLElement) => {
      const activeIndex = items.findIndex((item) => item.element === element)
      if (activeIndex !== -1) setActiveIndex(activeIndex)
    },
    [items],
  )

  // Initialize `activeIndex` if a getter function was provided, but only after items have been registered
  useOnce(
    () => {
      if (getInitial) {
        const initialIndex = items.findIndex(getInitial)
        if (initialIndex > -1) {
          setActiveIndex(initialIndex)
        }
      }
    },
    Boolean(items.length && getInitial),
  )

  const state = useMemo(() => {
    return {
      activeIndex,
      filter,
      filteredItems,
      items,
      forceUpdateKey,
      listRef,
      register,
      roving,
      setActiveElement,
      setActiveIndex,
      setItems,
      unregister,
      wrap,
    }
  }, [
    activeIndex,
    filter,
    filteredItems,
    items,
    forceUpdateKey,
    register,
    roving,
    setActiveElement,
    unregister,
    wrap,
  ])

  useMaintainStableSelection(state)
  useShuffleKeyReset(shuffleKey, setItems, setActiveIndex, forceUpdate)

  return <Ctx.Provider value={state}>{children}</Ctx.Provider>
}

/**
 * Since we allow items to dynamically register and unregister themselves and we keep the active selection
 * as a simple index, it's common for the number of items in the list to change suddenly and the activeIndex
 * to suddenly point to a different item than it was on the previous render.
 *
 * This function watches for changes in the items list and attempts to keep selection on the same item, render
 * after render.
 */
const useMaintainStableSelection = ({
  activeIndex,
  filteredItems,
  items,
  setActiveIndex,
}: ListBoxContextType) => {
  const prevFilteredItemsRef = useRef(filteredItems)
  const prevActiveIndexRef = useRef(activeIndex)
  const prevActiveItemRef = useRef(items[activeIndex])

  // Remember, activeIndex refers to the full items list. But a valid item must be part of filteredItems

  const didFilteredItemsChange = filteredItems !== prevFilteredItemsRef.current
  const didActiveIndexChange = activeIndex !== prevActiveIndexRef.current

  if (didFilteredItemsChange && !didActiveIndexChange) {
    const isPrevActiveItemStillValid = filteredItems.includes(prevActiveItemRef.current)
    const newIndexOfPrevActiveItem = items.indexOf(prevActiveItemRef.current)
    const isIndexSame = newIndexOfPrevActiveItem === activeIndex

    if (isPrevActiveItemStillValid) {
      if (isIndexSame) {
        // do nothing
      } else {
        // find the new index in the overall list
        setActiveIndex(newIndexOfPrevActiveItem)
      }
    } else {
      // item is no longer selectable, so we need to put the selection somewhere else.
      // Let's try and keep it visually close
      const prevFilteredIndex = prevFilteredItemsRef.current.indexOf(prevActiveItemRef.current)
      const newFilteredIndex = clamp(prevFilteredIndex - 1, 0, filteredItems.length - 1)
      const newFilteredActiveItem = filteredItems[newFilteredIndex]
      const newActiveIndex = items.indexOf(newFilteredActiveItem)
      setActiveIndex(newActiveIndex)
    }
  }

  // update refs for next render
  prevFilteredItemsRef.current = filteredItems
  prevActiveIndexRef.current = activeIndex
  prevActiveItemRef.current = items[activeIndex]
}

/**
 * If `shuffleKey` changes, assume the contents may have reordered, resort the
 * list and move active selection back to the top.
 */
const useShuffleKeyReset = (
  shuffleKey: any,
  setItems: Dispatch<SetStateAction<ListBoxItem[]>>,
  setActiveIndex: Dispatch<SetStateAction<number>>,
  forceUpdate: () => void,
) => {
  useEffect(() => {
    // Use setTimeout so this runs last!
    // Otherwise useMaintainStableSelection will override the shuffleKey.
    setTimeout(() => {
      setItems((items) => {
        return items.sort(({ element: a }, { element: b }) => {
          const position = a.compareDocumentPosition(b)
          return position & Node.DOCUMENT_POSITION_PRECEDING ? 1 : -1
        })
      })

      // TODO: maybe this needs to be a separate hook or
      // useMaintainStableSelection could be repurposed so it either maintains
      // the selection or resets it based on the shuffleKey prop or a new prop
      // If this is moved the setTimeout hack can be removed from this hook.
      setActiveIndex(0)

      // Fixes a case where the active index was already zero, so setting it to zero
      // again doesn't trigger a render of the item components. We will now always
      // re-render whenever shuffleKey changes.
      forceUpdate()
    }, 0)
  }, [forceUpdate, setActiveIndex, setItems, shuffleKey])
}

// ---------------------------------------------------

export const useListBoxList = (Ctx: Context<ListBoxContextType>) => {
  const { activeIndex, items, listRef, setActiveElement } = useContext(Ctx)
  const activeElement = items[activeIndex]?.element

  // Scroll the list if activeElement is not visible
  useLayoutEffect(() => {
    if (activeElement) {
      scrollIntoView(activeElement, {
        block: "nearest",
        scrollMode: "if-needed",
      })
    }
  }, [activeElement])

  // Set active element if a list box item is focused by the user or programattically
  const onFocus = (e: React.FocusEvent<HTMLElement>) => {
    if (e.target.dataset.listBoxItem) {
      setActiveElement(e.target)
    }
  }

  return { listRef, onFocus }
}

// ---------------------------------------------------

export const useListBoxItem = (Ctx: Context<ListBoxContextType>, element: HTMLElement | null) => {
  // queue a re-render if the ref doesn't have an element yet
  useEnsureElement(element)

  const { activeIndex, items, listRef, register, roving, unregister } = useContext(Ctx)

  // Registration
  useEffect(() => {
    if (element) {
      register(element)
    }
    return () => {
      if (element) unregister(element)
    }
  }, [element, register, unregister])

  const isActive = element === items[activeIndex]?.element

  let tabIndex
  if (roving) tabIndex = isActive ? 0 : -1

  // In case this hook is used outside of the proper context, don't mess up the tabindex
  if (!listRef.current) tabIndex = undefined

  return { isActive, tabIndex }
}

// ---------------------------------------------------

// Move focus to this item if it was previously on another item in this ListBox
// NOTE: this probably does not play nice with nested lists
export const useRovingFocus = (
  Ctx: Context<ListBoxContextType>,
  ref: RefObject<HTMLElement>,
  isActive: boolean,
) => {
  const { listRef } = useContext(Ctx)
  useLayoutEffect(() => {
    if (isActive && listRef?.current?.contains(document.activeElement)) {
      // useListBoxItem already scrolls for us in a more useful way. Go ahead and move focus,
      // but prevent autoscrolling at this level.
      ref.current?.focus({ preventScroll: true })
    }
  }, [isActive, ref, listRef])
}

// ---------------------------------------------------

export const useListBoxKeyDown = (Ctx: Context<ListBoxContextType>) => {
  const { filter, items, setActiveIndex, wrap } = useContext(Ctx)

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // TODO: handle other keys: ArrowLeft, ArrowRight, Home, End, PageUp, PageDown
      if (!["ArrowDown", "ArrowUp"].includes(e.key)) return

      // If we passed in a filter ensure we're skipping items that are disabled for some reason
      // NOTE: Do not use `filteredItems` from state here, filter on demand instead
      const validItems = filter ? items.filter(filter) : items

      // Skip if there are no items to navigate
      if (!validItems.length) return

      // Don't allow this keypress to bubble up
      e.preventDefault()

      if (e.key === "ArrowDown") {
        setActiveIndex((activeIndex) => {
          const activeItem = items[activeIndex]

          // What is the activeItem's index in the filtered list of valid items?
          const index = filter
            ? validItems.findIndex((item) => item.element === activeItem?.element)
            : activeIndex

          // Get the next item in the filtered list of valid items
          const nextIndex = getNext({ index, validItems, wrap })
          const newItem = validItems[nextIndex]

          // Finally return the new item's overall index in the full items list
          return items.findIndex((item) => item.element === newItem.element)
        })
      } else if (e.key === "ArrowUp") {
        setActiveIndex((activeIndex) => {
          const activeItem = items[activeIndex]

          // What is the activeItem's index in the filtered list of valid items?
          const index = filter
            ? validItems.findIndex((item) => item.element === activeItem?.element)
            : activeIndex

          // Get the previous item in the filtered list of valid items
          const prevIndex = getPrev({ index, validItems, wrap })
          const newItem = validItems[prevIndex]

          // Finally return the new item's overall index in the full items list
          return items.findIndex((item) => item.element === newItem.element)
        })
      }
    },
    [filter, items, setActiveIndex, wrap],
  )

  return handleKeyDown
}

const getNext = ({ index, validItems, wrap }: MoveSelectionArg) => {
  const bottom = validItems.length - 1
  if (!wrap) return clamp(index + 1, 0, bottom)
  return index === bottom ? 0 : index + 1
}

const getPrev = ({ index, validItems, wrap }: MoveSelectionArg) => {
  const bottom = validItems.length - 1
  if (!wrap) return clamp(index - 1, 0, bottom)
  return index === 0 ? bottom : index - 1
}

type MoveSelectionArg = {
  index: number
  validItems: ListBoxItem[]
  wrap: boolean
}

// -----------------------------------------------------

export const useActiveListBoxItem = (Ctx: Context<ListBoxContextType>) => {
  const { activeIndex, items } = useContext(Ctx)
  return items[activeIndex] || {}
}

// Helpers ----------------------------------------------

// Fire the callback he first time `condition` is true and never again
const useOnce = (callback: () => any, condition: boolean) => {
  const hasRunRef = useRef(false)
  useEffect(() => {
    if (condition && !hasRunRef.current) {
      callback()
      hasRunRef.current = true
    }
  }, [callback, condition])
}
