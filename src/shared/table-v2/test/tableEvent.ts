/* eslint-disable import/no-extraneous-dependencies */
import { act, fireEvent, screen, waitForElementToBeRemoved, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { findCellElementByIndex } from "../core"
import { Index } from "../types"

const elementsFromPointMock = jest.fn().mockReturnValue([])

export const contextMenu = async (element: HTMLElement, option?: string, hotkey?: string) => {
  Object.defineProperty(global.document, "elementsFromPoint", {
    configurable: true,
    value: () => [element],
  })
  await fireEvent.contextMenu(element)
  if (option) await contextMenuOption(option, hotkey)
}

export const contextSubMenu = async (option: string, subOption?: string, hotkey?: string) => {
  const menu = screen.getByRole("menu")
  await userEvent.click(within(menu).getByText(option))
  await within(menu).findByRole("menu") // wait submenu to open
  if (subOption) await contextMenuOption(subOption, hotkey)
}

export const contextMenuOption = async (option: string, hotkey?: string) => {
  const name = hotkey ? `${option} ${hotkey}` : option
  const element = screen.getByRole("menuitem", { name })
  await userEvent.click(element)
}

export const confirmButton = async (buttonText = "Confirm") => {
  const confirmModal = screen.getByTestId("standard-modal")
  userEvent.click(within(confirmModal).getByRole("button", { name: buttonText }))
  await waitForElementToBeRemoved(confirmModal)
}

export const dragStart = async (element: HTMLElement) => {
  const draggable = element.closest("[draggable]")!
  fireEvent.keyDown(draggable, { code: "Space" })
  await screen.findByText(new RegExp("Picked up draggable item"))

  jest.runOnlyPendingTimers() // dnd-kit has an internal debounce
}

export const dragMove = async ({ clientLeft }: { clientLeft?: number }) => {
  Object.defineProperties(HTMLElement.prototype, { clientLeft: { value: clientLeft } })
  await act(async () => {
    await userEvent.keyboard("{arrowleft}")
  })
}

export const dragEnd = async () => {
  userEvent.keyboard("{space}")
  await screen.findByText(new RegExp("Draggable item (.*) was dropped"))
}

export const dragCancel = async () => {
  userEvent.keyboard("{escape}")
  await screen.findByText(new RegExp("Dragging was cancelled."))
}

export const resizeColumn = (element: HTMLElement, size: number) => {
  const resizeHandle = element.querySelector("[data-resize-handle]")!
  const deltaX = size - parseInt(element.style.width, 10)

  fireEvent.mouseDown(resizeHandle)
  fireEvent.mouseMove(resizeHandle, { clientX: deltaX })
  fireEvent.mouseUp(resizeHandle, { clientX: deltaX })

  return element
}

export const scroll = (targetProperties: { scrollLeft?: number; scrollTop?: number }) => {
  fireEvent.scroll(screen.getByRole("grid"), { target: targetProperties })
}

export const selectCell = (cellIndex: Index) => {
  const cell = findCellElementByIndex(cellIndex, screen.getByRole("grid"))
  if (!cell) throw new Error(`Unable to find a cell with index of: ${cellIndex}`)
  userEvent.click(cell)
  return cell
}

export const selectStart = (cellIndex: Index) => {
  Object.defineProperty(global.document, "elementsFromPoint", {
    configurable: true,
    value: elementsFromPointMock,
  })

  const cell = findCellElementByIndex(cellIndex, screen.getByRole("grid"))
  if (cell) {
    fireEvent.focus(cell)
    fireEvent.mouseDown(cell)
  }
  return cell
}

export const selectEnd = (cellIndex: Index) => {
  const cell = findCellElementByIndex(cellIndex, screen.getByRole("grid"))
  if (cell) {
    elementsFromPointMock.mockReturnValue([cell])
    fireEvent.mouseMove(document, { clientX: cell.clientLeft, clientY: cell.clientTop })
    jest.runOnlyPendingTimers() // mouse selection update has a debounce
  }

  fireEvent.mouseUp(document)
  return cell
}

export const toggleSelectAllRows = () => {
  const selectAllCheckbox = screen.getByRole("checkbox", { name: "Select All Rows" })
  act(() => userEvent.click(selectAllCheckbox))
  return (selectAllCheckbox as HTMLInputElement).checked
}

export const editStart = (cellIndex: Index) => {
  const cell = selectCell(cellIndex)
  if (cell) {
    userEvent.dblClick(cell)
  }
}

export const navigate = (key: string) => fireEvent.keyDown(screen.getByRole("grid"), { key })

export const hotkey = (key: string, modifier?: boolean) => {
  fireEvent.keyDown(screen.getByRole("grid"), { key, ctrlKey: modifier, metaKey: true })
}
