import React, { useEffect } from "react"
import ChevronBottomIcon from "shared/icons/arrows/chevron-bottom.svg?react"
import { NavOption } from "./types"
import styles from "./NavMenu.module.scss"

type AppSelectorProps = {
  isOpen: boolean
  onClick: () => void
  selected: NavOption
  setIsOpen: (isOpen: boolean) => void
}

export const AppSelector = ({
  selected,
  onClick,
  isOpen,
  setIsOpen,
  ...props
}: AppSelectorProps) => {
  const ref = React.useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        ref.current &&
        ref.current !== event.target &&
        !ref.current.contains(event.target as Node) &&
        isOpen
      ) {
        setIsOpen(false)
      }
    }

    window.addEventListener("click", handleOutsideClick)
    return () => {
      window.removeEventListener("click", handleOutsideClick)
    }
  }, [isOpen, ref, setIsOpen])

  return (
    <button className={styles.appSelector} onClick={onClick} ref={ref} {...props}>
      {selected?.icon}
      {selected?.label}
      <ChevronBottomIcon color="grey500" />
    </button>
  )
}
