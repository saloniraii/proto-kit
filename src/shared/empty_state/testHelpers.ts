/* eslint-disable import/no-extraneous-dependencies */
import { screen } from "@testing-library/dom"

export const expectEmptyState = () => {
  // Select Element
  const element = screen.getByText("Nothin’ to see here")

  // Check for text
  expect(element).toBeInTheDocument()
}
