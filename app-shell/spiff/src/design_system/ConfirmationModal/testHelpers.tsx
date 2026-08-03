/* eslint-disable import/no-extraneous-dependencies */
import { screen } from "@testing-library/dom"
import userEvent from "@testing-library/user-event"

export const clickModalCancel = (text: string = "Cancel") => {
  // Select Button
  const button = screen.getAllByText(text)[0]
  expect(button).toBeInTheDocument()

  // Click Button
  userEvent.click(button)
}

export const clickModalConfirm = (text: string = "Confirm") => {
  // Select Button
  const button = screen.getAllByText(text)[0]
  expect(button).toBeInTheDocument()

  // Click Button
  userEvent.click(button)
}

export const closeModal = () => {
  // Select Button
  const button = screen.getByTestId("x-mark.svg")
  expect(button).toBeInTheDocument()

  // Click Button
  userEvent.click(button)
}
