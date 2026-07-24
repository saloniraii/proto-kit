import React, {
  FocusEventHandler,
  KeyboardEvent,
  MouseEvent,
  useEffect,
  useRef,
  useState,
} from "react"
import { DropdownPortal } from "shared/dropdown_portal/DropdownPortal"
import XMarkIcon from "shared/icons/basic/x-mark.svg?react"

type Option = { label: string; value: any }

type SelectProps = {
  label: string
  name?: string
  onBlur?: FocusEventHandler<HTMLDivElement>
  onChange: (value: { name: string; value: any }) => void
  onClear?: () => void
  options?: Option[]
  portalClassName?: string
  showClear?: boolean
  value: any
}

export const Select = ({
  label,
  name = "",
  onBlur,
  onChange,
  onClear = () => {},
  options = [],
  portalClassName,
  showClear,
  value,
}: SelectProps) => {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedIndex, setSelectedIndex] = useState(
    () => options.findIndex((option) => option.value === value) || 0,
  )

  const timeoutId = useRef<NodeJS.Timeout>()

  useEffect(() => {
    if (import.meta.env.DEV) {
      console.warn("form_fields/Select.tsx is deprecated")
    }

    return () => clearTimeout(timeoutId.current)
  }, [])

  const handleClear = (e: MouseEvent<SVGElement>) => {
    e.preventDefault()

    onClear()
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    switch (e.key) {
      case "Enter":
        onChange({
          name,
          value: options[selectedIndex] ? options[selectedIndex].value : value,
        })
        break
      case "ArrowDown":
      case "Down": // IE/Edge specific
        setSelectedIndex(Math.min(selectedIndex + 1, options.length - 1))
        break
      case "ArrowUp":
      case "Up": // IE/Edge specific
        setSelectedIndex(Math.max(0, selectedIndex - 1))
        break
      default:
        handleTypeAhead(e.key)
    }
  }

  const handleMouseDown = (value: any) => {
    // Click events are fired after blur events
    // so using onClick won't work because the
    // component will be removed by the parent on blur.
    onChange({ name, value })
  }

  const handleHover = (selectedIndex: number) => {
    setSelectedIndex(selectedIndex)
  }

  const handleTypeAhead = (key: string) => {
    const newSearchTerm = /[a-zA-Z]/.test(key) && key.length === 1 ? searchTerm + key : searchTerm

    const selectedIndex = options.findIndex((option) =>
      option.label.toLowerCase().startsWith(newSearchTerm.toLowerCase()),
    )

    setSearchTerm(newSearchTerm)
    setSelectedIndex(selectedIndex)
    clearTimeout(timeoutId.current)
    timeoutId.current = setTimeout(() => setSearchTerm(""), 500)
  }

  // The input is hidden and handles key input for the typeahead functionality
  return (
    <DropdownPortal
      dropdownContent={
        <div className="portal-select-options">
          {options.map((option, index) => (
            <div
              key={option.value}
              className={`portal-select-option ${index === selectedIndex ? "selected" : ""}`}
              onMouseDown={() => handleMouseDown(option.value)}
              onMouseEnter={() => handleHover(index)}
              // onMouseLeave={() => handleHover(null)}
            >
              {option.label}
            </div>
          ))}
        </div>
      }
      portalClassName={portalClassName}
      showDropdown={options.length > 0}
    >
      <div className="select-container" onBlur={onBlur}>
        {showClear && label && (
          <XMarkIcon className="remove-icon" onMouseDown={handleClear} size="small" />
        )}
        <input
          autoFocus
          className="select-input"
          onKeyDown={handleKeyDown}
          readOnly
          value={label}
        />
      </div>
    </DropdownPortal>
  )
}
