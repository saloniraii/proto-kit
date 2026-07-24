/** Does this element contain a checkbox */
export const getIsCheckboxCellElement = (target: EventTarget | null) =>
  target instanceof HTMLElement && target.querySelector<HTMLInputElement>("input[type=checkbox]")

/** Should this keypress toggle a CheckBoxCell */
export const getIsToggleKeyPress = (key: string) => ["Enter", " "].includes(key) && !isKeyHeld

/** Toggle the CheckBoxCell once. Do not repeat if the key is held down */
export const toggleCheckboxCell = (event: React.KeyboardEvent) => {
  pressKey()
  const input =
    event.target instanceof HTMLElement &&
    event.target.querySelector<HTMLInputElement>("input[type=checkbox]")
  if (input) {
    event.preventDefault()
    input.click()
  }
}

/** Track when a toggle checkbox keypress is released */
export const useTrackCheckboxCellTogglePress = () => {
  document.addEventListener("keyup", releaseKey)
  return () => {
    document.removeEventListener("keyup", releaseKey)
  }
}

let isKeyHeld = false
const pressKey = () => (isKeyHeld = true)
const releaseKey = () => (isKeyHeld = false)
