/* eslint-disable import/no-extraneous-dependencies */
import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

export const clickCheckbox = () => {
  // Select Checkbox
  const checkBox = screen.getByRole("checkbox")
  expect(checkBox).toBeInTheDocument()

  // Simulate Click
  userEvent.click(checkBox)
}
