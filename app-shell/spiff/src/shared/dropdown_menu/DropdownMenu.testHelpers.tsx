/* eslint-disable-next-line import/no-extraneous-dependencies */
import userEvent from "@testing-library/user-event"
import { fireEvent, screen, waitFor } from "test/utils/render"

export const openDropdown = async (dropdownTrigger: HTMLElement) => {
  expect(dropdownTrigger).not.toBeNull()
  expect(dropdownTrigger).toHaveStyle("visibility: visible")

  fireEvent.keyDown(dropdownTrigger, { key: "ArrowDown" })

  await waitFor(() => expect(dropdownTrigger).toHaveAttribute("aria-expanded", "true"))
}

export const selectDropdownItem = (buttonText: string) => {
  // Select Element
  const element = screen.getByText(buttonText)
  expect(element).toBeInTheDocument()

  // Simulate Click
  userEvent.click(element)
}
