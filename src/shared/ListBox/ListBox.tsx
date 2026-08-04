import React, { ButtonHTMLAttributes, forwardRef, HTMLAttributes, useContext, useRef } from "react"
import { useFocusRing } from "@react-aria/focus"
import { useCombineRefs } from "shared/hooks"
import { AsProp } from "types"
import {
  createListBoxContext,
  ListBoxItem,
  ListBoxProvider,
  useActiveListBoxItem,
  useListBoxItem,
  useListBoxKeyDown,
  useListBoxList,
  useRovingFocus,
} from "./Primitives"

const SearchableListBoxContext = createListBoxContext("ListBoxContext")

interface RootProps extends HTMLAttributes<HTMLElement> {
  as?: AsProp
  filter?: (item: ListBoxItem) => boolean
  getInitial?: (item: ListBoxItem) => boolean
  roving?: boolean
  shuffleKey?: any
  wrap?: boolean
}

export const Root = ({
  as = "div",
  children,
  filter,
  getInitial,
  roving,
  shuffleKey,
  wrap,
  ...rest
}: RootProps) => {
  return (
    <ListBoxProvider
      context={SearchableListBoxContext}
      filter={filter}
      getInitial={getInitial}
      roving={roving}
      shuffleKey={shuffleKey}
      wrap={wrap}
    >
      <Content as={as} {...rest}>
        {children}
      </Content>
    </ListBoxProvider>
  )
}

// Private
interface ContainerProps extends HTMLAttributes<HTMLElement> {
  as?: AsProp
}

export type CustomHandleKeyDownEvent = React.KeyboardEvent<HTMLElement> & {
  detail: {
    element: HTMLElement & {
      disabled: boolean
    }
  }
}

const Content = ({ as: Container = "div", children, ...rest }: ContainerProps) => {
  const onKeyDown = useListBoxKeyDown(SearchableListBoxContext)
  const { element } = useActiveListBoxItem(SearchableListBoxContext)
  const { listRef } = useContext(SearchableListBoxContext)
  const { isFocusVisible, focusProps } = useFocusRing({ within: true })

  const handleKeyDown = (e: CustomHandleKeyDownEvent) => {
    if (e.key === "Enter" && element) {
      // Only fire this event if focus is within the Root but *not* within the List. Often
      // the list will contain other clickable items that are siblings to our ListBox Items,
      // and hitting Space or Enter on them should not fire the Item's click handler.
      if (!listRef.current?.contains(document.activeElement)) {
        e.preventDefault()
        return element.click()
      }
    }

    onKeyDown(e)

    if (rest.onKeyDown) {
      // Adding `detail` to this SyntheticEvent is NON-STANDARD. It is a HACK. I need a way
      // to pass custom data to the callback, but I'm also trying to stick to the default
      // interface as much as possible. This detail object can be extended if necessary.
      e.detail = { element }
      rest.onKeyDown(e)
    }
  }

  return (
    <Container
      data-focus-visible={isFocusVisible}
      data-list-box-container
      {...focusProps}
      {...rest}
      onKeyDown={handleKeyDown}
    >
      {children}
    </Container>
  )
}

interface ListProps extends HTMLAttributes<HTMLElement> {
  as?: AsProp
}

export const List = forwardRef(
  ({ as: Container = "ul", children, onFocus, ...props }: ListProps, ref) => {
    const { listRef, onFocus: onListFocus } = useListBoxList(SearchableListBoxContext)
    const combinedRef = useCombineRefs(listRef, ref)

    // compose event listeners
    const handleFocus = (e: React.FocusEvent<HTMLElement>) => {
      onListFocus(e)
      onFocus && onFocus(e)
    }

    return (
      <Container {...props} data-list-box-list onFocus={handleFocus} ref={combinedRef}>
        {children}
      </Container>
    )
  },
)

/**
 * TODO: ButtonHTMLAttributes is too specific, and should be AllHTMLAttributes
 * because any html element can be used as a container. However, AllHTMLAttributes
 * has an `as` property which conflicts with the property accepted by this component.
 */
interface ItemProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  as?: AsProp
  onClick?: (e: React.MouseEvent<Element, MouseEvent>) => any
}

export const Item = ({ as: Container = "button", children, ...props }: ItemProps) => {
  const ref = useRef<HTMLButtonElement>(null)
  const { isActive, tabIndex } = useListBoxItem(SearchableListBoxContext, ref?.current)
  useRovingFocus(SearchableListBoxContext, ref, isActive)

  return (
    <Container
      {...props}
      {...(isActive ? { "data-list-box-active": true } : {})}
      data-list-box-item
      ref={ref}
      tabIndex={tabIndex}
    >
      {children}
    </Container>
  )
}
